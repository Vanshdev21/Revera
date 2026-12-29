/** The demo room, in metres. The 3D model was built to these numbers, so the lines on top of it are true. */
export const ROOM = { width: 5.4, length: 6.05, height: 2.9, sofa: 2.44 }
export const FRAMES = 57
const STEP = 14
const CAM = { y: -1.52, z: 1.36, k: 24.5 / 36, shift: 0.012 }
const W = ROOM.width / 2

type P = [number, number]
/** World point (metres) to a 0..1 position in the 16:9 picture. */
const project = (x: number, y: number, z: number): P => {
  const d = y - CAM.y
  return [0.5 + (x / d) * CAM.k, 0.5 - (((z - CAM.z) / d) * CAM.k - CAM.shift) * (16 / 9)]
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c) }

export type Measure = { a: P; b: P; metres: number }
/** Where each measured thing sits at a given frame of the sequence. */
export function measureAt(step: number, frame: number): Measure {
  const t = smooth((frame - step * STEP) / STEP)
  if (step === 0) {
    const w = mix(1.5, 3.7, t), y = mix(2.12, 2.35, t)
    return { a: project(-w / 2, y, 0.02), b: project(w / 2, y, 0.02), metres: w }
  }
  if (step === 1) {
    const w = mix(0.62, 1.6, t), z = mix(1.98, 1.62, t) - (w * 1.1) / 1.6 / 2 - 0.06
    return { a: project(-w / 2, 4.34, z), b: project(w / 2, 4.34, z), metres: w }
  }
  if (step === 2) {
    const top = mix(2.25, 2.66, t), bottom = mix(0.75, 0.015, t), y = mix(3.47, 3.94, t)
    return { a: project(-W + 0.14, y, top), b: project(-W + 0.14, y, bottom), metres: top - bottom }
  }
  const d = mix(0.24, 0.92, t), z = mix(2.3, 1.98, t) - 0.04
  return { a: project(-d / 2, 2.12, z), b: project(d / 2, 2.12, z), metres: d }
}
/** Which part of the picture to keep in a narrow frame: it pans to the window for the curtains, then back. */
export const focusAt = (frame: number) => mix(mix(0.42, 0.04, smooth((frame - 26) / 7)), 0.42, smooth((frame - 42) / 6))
export const frameAt = (progress: number) => {
  // each change plays over the first 62% of its share of the scroll, then rests so it can be read
  const s = Math.max(0, Math.min(3.9999, ((progress - 0.05) / 0.9) * 4))
  const i = Math.floor(s)
  return { step: i, frame: (i + Math.min(1, (s - i) / 0.62)) * STEP }
}
