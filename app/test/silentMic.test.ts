import { expect, it } from 'vitest'
import { createSilentMicWatch } from '../src/main/silentMic'

// #169: a mic can be there, allowed and unmuted, and still record only silence (off Bluetooth earbuds,
// a dead input). A live mic has a noise floor, so only a dead one reads exactly 0 for a whole window.
it('says so once after a full window of silence from a live mic, and not before', () => {
  const watch = createSilentMicWatch(30_000)
  expect(watch(0, true, 0)).toBe(false)
  expect(watch(0, true, 29_999)).toBe(false)
  expect(watch(0, true, 30_000)).toBe(true)
  expect(watch(0, true, 60_000)).toBe(false)
})

it('a live mic never trips it: any reading above zero restarts the window', () => {
  const watch = createSilentMicWatch(30_000)
  expect(watch(0, true, 0)).toBe(false)
  expect(watch(0, true, 25_000)).toBe(false)
  expect(watch(0.02, true, 29_000)).toBe(false) // -54 dBFS, the noise floor of someone just listening
  expect(watch(0, true, 58_999)).toBe(false) // the window restarts at the first silent reading after
  expect(watch(0, true, 88_998)).toBe(false)
  expect(watch(0, true, 88_999)).toBe(true)
})

it('a paused recording or a mic that is off reads zero legitimately and does not count', () => {
  const watch = createSilentMicWatch(30_000)
  expect(watch(0, true, 0)).toBe(false)
  expect(watch(0, false, 20_000)).toBe(false) // paused or muted
  expect(watch(0, true, 49_999)).toBe(false) // the window restarts at the first silent reading after the pause
  expect(watch(0, true, 79_998)).toBe(false)
  expect(watch(0, true, 79_999)).toBe(true)
})
