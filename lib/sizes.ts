import type { Check } from './store'

const FT = 0.3048
export function show(m: number, unit: 'ft' | 'm', step = 1) {
  if (unit === 'm') return `${m.toFixed(2)} m`
  const inches = Math.round(m / FT * 12 / step) * step
  const f = Math.floor(inches / 12), i = inches % 12
  return f === 0 ? `${i} in` : i ? `${f} ft ${i} in` : `${f} ft`
}
/** Widely used rules of thumb. They give a starting size; the designer decides the final one. */
export function sizesFor({ width, length, height, sofa }: Check) {
  const rugW = Math.min(sofa + 0.9, width - 0.5)
  const rugL = Math.min(rugW * 0.74, length - 0.9)
  return {
    rugW, rugL,
    art: (sofa * 2) / 3,
    curtain: height - 0.02,
    lamp: ((width + length) / FT) * 0.0254, // room width + length in feet, read as inches
    table: sofa * 0.55,
    sofaMax: (width * 2) / 3,
    sofaTooLong: sofa > (width * 2) / 3 + 0.02,
  }
}
