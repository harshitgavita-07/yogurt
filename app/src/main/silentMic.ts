/**
 * A mic that is there, allowed and unmuted can still record nothing at all: Bluetooth earbuds that are
 * off, a dead USB mic, an input whose gain is zero (#169). Its samples are all zeros, while a live mic
 * always has a noise floor — measured on a 17-minute call of mostly listening, the peak never fell
 * below -59 dBFS in any 10-second window, and no window was all zeros. Levels are 0..1 over -60..0 dB,
 * so only a dead mic reads exactly 0 throughout. After a full window at zero, say so once. Someone
 * just listening quietly never reads 0 that long, so the watch stays silent for them.
 *
 * `live` is false while paused or the mic is off: both read 0 legitimately and restart the window.
 */
export function createSilentMicWatch(windowMs = 30_000) {
  let since: number | undefined
  let fired = false
  /** true the one time a full window passes with the live mic at exactly zero */
  return (me: number, live: boolean, now: number): boolean => {
    if (fired) return false
    if (!live || me > 0) { since = undefined; return false }
    since ??= now
    if (now - since < windowMs) return false
    fired = true
    return true
  }
}
