'use client'
import { motion } from 'motion/react'
import { setCheck, useStore, type Check } from '@/lib/store'
import { show, sizesFor } from '@/lib/sizes'

const FT = 0.3048
const INPUTS: { key: 'width' | 'length' | 'height' | 'sofa'; label: string; min: number; max: number }[] = [
  { key: 'width', label: 'Sofa wall, corner to corner', min: 8, max: 26 },
  { key: 'length', label: 'Room depth', min: 8, max: 32 },
  { key: 'height', label: 'Floor to ceiling', min: 8, max: 14 },
  { key: 'sofa', label: 'Sofa length', min: 4, max: 12 },
]
const spring = { type: 'spring', stiffness: 170, damping: 24 } as const

function Drawing({ c }: { c: Check }) {
  const s = sizesFor(c), pad = 0.75
  const { width: w, length: l } = c
  const sofaW = Math.min(c.sofa, w - 0.1), rugTop = 0.55
  const st = Math.max(w, l) / 330
  const R = (p: { x: number; y: number; width: number; height: number; fill?: string; sw?: number }) => (
    <motion.rect initial={false} animate={{ x: p.x, y: p.y, width: p.width, height: p.height }} transition={spring} fill={p.fill ?? 'none'} stroke="var(--color-ink)" strokeWidth={(p.sw ?? 1) * st} />
  )
  const fs = Math.max(w, l) / 25
  return (
    <motion.svg className="h-auto max-h-[70svh] w-full" initial={false} animate={{ viewBox: `${-pad} ${-pad} ${w + 2 * pad} ${l + 2 * pad}` }} transition={spring} viewBox={`${-pad} ${-pad} ${w + 2 * pad} ${l + 2 * pad}`} role="img" aria-label={`Plan of your room to scale: ${show(w, c.unit)} by ${show(l, c.unit)}`}>
      <R x={-0.12} y={-0.12} width={w + 0.24} height={l + 0.24} sw={2.4} />
      <R x={0} y={0} width={w} height={l} fill="var(--color-sheet)" />
      <R x={(w - s.rugW) / 2} y={rugTop} width={s.rugW} height={s.rugL} fill="color-mix(in srgb, var(--paint) 24%, var(--color-sheet))" />
      <R x={(w - s.art) / 2} y={0} width={s.art} height={0.07} fill="var(--color-ink)" />
      <R x={(w - sofaW) / 2} y={0.12} width={sofaW} height={0.92} fill="#fff" sw={1.5} />
      <R x={(w - sofaW) / 2 + 0.2} y={0.36} width={Math.max(0.1, sofaW - 0.4)} height={0.68} fill="#fff" />
      <R x={(w - s.table) / 2} y={1.45} width={s.table} height={0.6} fill="#fff" sw={1.5} />
      <motion.circle initial={false} animate={{ cx: w / 2, cy: 1.75, r: s.lamp / 2 }} transition={spring} fill="none" stroke="var(--color-ink)" strokeWidth={st} strokeDasharray={`${st * 5} ${st * 4}`} />
      <g fill="var(--color-ink)" fontSize={fs} fontWeight="620" textAnchor="middle">
        <text x={w / 2} y={-0.3}>{show(w, c.unit)}</text>
        <text transform={`translate(${-0.3} ${l / 2}) rotate(-90)`}>{show(l, c.unit)}</text>
        <text x={w / 2} y={rugTop + s.rugL - fs * 0.6} fontSize={fs * 0.86} fontWeight="450">Rug {show(s.rugW, c.unit, 6)} × {show(s.rugL, c.unit, 6)}</text>
      </g>
    </motion.svg>
  )
}

export function RoomCheck() {
  const { check: c } = useStore()
  const s = sizesFor(c)
  const u = c.unit
  const rows: [string, string, string][] = [
    ['Rug', `${show(s.rugW, u, 6)} × ${show(s.rugL, u, 6)}`, 'Front legs of the sofa stand on it'],
    ['Painting', `${show(s.art, u)} wide`, 'Two thirds of the sofa'],
    ['Curtains', `${show(s.curtain, u)} long`, 'Ceiling to floor'],
    ['Lamp', `${show(s.lamp, u)} across`, 'Grows with the room'],
    ['Coffee table', `${show(s.table, u)} long`, 'A little over half the sofa'],
  ]
  return (
    <section id="measure" className="bg-plaster px-5 py-20 md:px-8 md:py-28">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="wide max-w-[14ch] text-[34px] md:text-[clamp(44px,5.6vw,88px)]">Now measure your own room</h2>
        <div role="group" aria-label="Units" className="flex">
          {(['ft', 'm'] as const).map((k) => <button key={k} onClick={() => setCheck({ unit: k })} aria-pressed={u === k} className="min-h-11 min-w-18 cursor-pointer border-[1.5px] border-ink px-4 font-semibold aria-pressed:bg-ink aria-pressed:text-white">{k === 'ft' ? 'Feet' : 'Metres'}</button>)}
        </div>
      </div>
      <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,1.1fr)] lg:gap-12">
        <div className="self-start">
          {INPUTS.map((f) => {
            const v = c[f.key], pct = ((v / FT - f.min) / (f.max - f.min)) * 100
            return (
              <div key={f.key} className="border-t border-line py-4 last:border-b">
                <label htmlFor={`i-${f.key}`} className="flex items-baseline justify-between gap-4"><span>{f.label}</span><output htmlFor={`i-${f.key}`} className="shrink-0 text-[22px] font-[660]">{show(v, u)}</output></label>
                <input id={`i-${f.key}`} type="range" className="range mt-1" min={f.min * 12} max={f.max * 12} step={u === 'ft' ? 3 : 1} value={Math.round((v / FT) * 12)} aria-valuetext={show(v, u)} style={{ '--v': `${pct}%` } as React.CSSProperties} onChange={(e) => setCheck({ [f.key]: (+e.target.value / 12) * FT })} />
              </div>
            )
          })}
          <p role="status" className="mt-4 text-[15px]">{s.sofaTooLong ? <strong>That sofa fills more than two thirds of the wall. Up to {show(s.sofaMax, u)} will sit better.</strong> : <>Your sofa fits this wall. It could go up to {show(s.sofaMax, u)}.</>}</p>
        </div>
        <Drawing c={c} />
        <div className="self-start lg:col-start-3">
          <dl className="border-t border-line">
            {rows.map(([n, v, why]) => (
              <div key={n} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-line py-3">
                <dt>{n}</dt><dd className="text-right text-[19px] font-[660]">{v}</dd><dd className="col-span-2 text-[15px] text-soft">{why}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-[15px] text-soft">Common rules of thumb to start from. Niki sets the final sizes with you on the call.</p>
          <a href="#call" className="btn mt-5 w-full">Take these sizes to a call</a>
        </div>
      </div>
    </section>
  )
}
