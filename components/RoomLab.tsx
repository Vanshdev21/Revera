'use client'
import { useEffect, useRef, useState } from 'react'
import { RoomGL, type Levels } from '@/lib/roomgl'
import { PAINTS } from '@/lib/site'
import { setPaint, useStore } from '@/lib/store'

const LAYERS = [
  { name: 'Daylight', max: 1.9, text: 'Decides where the sofa goes and which wall gets the art.' },
  { name: 'Cove strip', max: 1.25, text: 'Hidden in the ceiling edge. A soft glow with no lamp in sight.' },
  { name: 'COB spots', max: 1.6, text: 'Aimed at the walls and the painting, never at your eyes.' },
  { name: 'Pendant', max: 1.4, text: 'Low over the table, where people actually sit.' },
]
const MOODS: { name: string; v: Levels }[] = [
  { name: 'Afternoon', v: [0.8, 0.35, 0, 0] },
  { name: 'Guests over', v: [0.12, 0.85, 0.8, 0.8] },
  { name: 'Film night', v: [0.02, 0.45, 0.12, 0] },
]
const START: Levels = [0.5, 0.8, 0.85, 0.75]

export function RoomLab() {
  const holder = useRef<HTMLDivElement>(null)
  const light = useRef<HTMLDivElement>(null)
  const colour = useRef<HTMLDivElement>(null)
  const gl = useRef<RoomGL | null>(null)
  const [levels, setLevels] = useState<Levels>([0.8, 0, 0, 0])
  const [failed, setFailed] = useState(false)
  const { paint } = useStore()
  const first = useRef(paint)

  useEffect(() => {
    const box = holder.current!
    let room: RoomGL | null = null, played = false, timers: number[] = []
    const boot = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting) return
      boot.disconnect()
      const c = document.createElement('canvas'); c.className = 'absolute inset-0 size-full'; c.setAttribute('aria-hidden', 'true')
      box.appendChild(c)
      try {
        room = new RoomGL(c, '/room/light'); gl.current = room
        room.paint(first.current.hex, false)
        room.ready.catch(() => setFailed(true))
        ro.observe(c)
      } catch { c.remove(); setFailed(true) }
    }, { rootMargin: '1200px' })
    const ro = new ResizeObserver(() => room?.kick())
    // the layers come on one after another the first time they are seen
    const lit = new IntersectionObserver((e) => {
      if (!e[0].isIntersecting || played) return
      played = true; lit.disconnect()
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
      ;[1, 2, 3].forEach((i) => timers.push(window.setTimeout(() => setLevels((l) => l.map((v, k) => (k === i ? START[k] : k === 0 ? START[0] : v)) as Levels), calm ? 0 : 300 + i * 650)))
    }, { threshold: 0.45 })
    const painted = new IntersectionObserver((e) => { if (room) { room.wipeTo = e[0].isIntersecting || e[0].boundingClientRect.top < 0 ? 1 : 0; room.kick() } }, { threshold: 0.4 })
    boot.observe(box); lit.observe(light.current!); painted.observe(colour.current!)
    return () => { boot.disconnect(); lit.disconnect(); painted.disconnect(); ro.disconnect(); timers.forEach(clearTimeout); timers = []; room?.dispose(); room?.gl.canvas instanceof HTMLCanvasElement && room.gl.canvas.remove(); gl.current = null }
  }, [])

  useEffect(() => { const r = gl.current; if (r) { r.target = levels.map((v, i) => v * LAYERS[i].max) as Levels; r.kick() } }, [levels])

  const pick = (p: { name: string; hex: string }) => { setPaint(p); gl.current?.paint(p.hex) }
  const custom = !PAINTS.some((p) => p.hex === paint.hex)

  return (
    <div className="relative bg-sheet md:grid md:grid-cols-[minmax(0,1fr)_minmax(340px,28vw)]">
      <div className="sticky top-(--nav) z-10 h-[44svh] md:h-[calc(100svh-var(--nav))]">
        <div ref={holder} className="absolute inset-0 overflow-hidden bg-plaster" role="img" aria-label="The demo room, lit and painted by the controls beside it">
          {failed && <img src="/room/hero-l.webp" alt="" className="absolute inset-0 size-full object-cover" />}
        </div>
      </div>

      <div>
        <section id="light" ref={light} className="flex min-h-[calc(56svh-var(--nav))] scroll-mt-[44svh] flex-col justify-center gap-6 px-5 py-9 md:min-h-[100svh] md:scroll-mt-0 md:px-8">
          <h2 className="wide text-[25px] md:text-[clamp(30px,2.7vw,42px)]">Then the light, one layer at a time</h2>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {MOODS.map((m) => <button key={m.name} onClick={() => setLevels(m.v)} className="link min-h-11 cursor-pointer font-semibold">{m.name}</button>)}
          </div>
          <ul className="border-t border-line">
            {LAYERS.map((l, i) => (
              <li key={l.name} className="border-b border-line py-3">
                <label className="flex items-baseline justify-between font-[640]" htmlFor={`l${i}`}>{l.name}<span className="text-[15px] font-normal text-soft">{Math.round(levels[i] * 100)}%</span></label>
                <input id={`l${i}`} type="range" min={0} max={100} value={Math.round(levels[i] * 100)} className="range" style={{ '--v': `${levels[i] * 100}%` } as React.CSSProperties}
                  onChange={(e) => { const v = +e.target.value / 100; setLevels((s) => s.map((x, k) => (k === i ? v : x)) as Levels) }} />
                <p className="text-[15px] text-soft">{l.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="colour" ref={colour} className="flex min-h-[calc(56svh-var(--nav))] scroll-mt-[44svh] flex-col justify-center gap-6 px-5 py-9 md:min-h-[100svh] md:scroll-mt-0 md:px-8">
          <h2 className="wide text-[25px] md:text-[clamp(30px,2.7vw,42px)]">Colour comes last. Pick yours.</h2>
          <p>The sizes are right and the lights are on, so the paint has something to work with. The rest of this page will wear it too.</p>
          <div className="grid grid-cols-3 gap-2" role="group" aria-label="Wall colour">
            {PAINTS.map((p) => (
              <button key={p.hex} onClick={() => pick(p)} aria-pressed={paint.hex === p.hex} className="group cursor-pointer text-left text-[15px]">
                <span className="block h-20 transition-[height,margin] duration-300 md:h-24 group-aria-pressed:mt-3 group-aria-pressed:h-17 md:group-aria-pressed:h-21" style={{ background: p.hex }} />
                <span className="mt-1.5 block group-aria-pressed:font-bold">{p.name}</span>
              </button>
            ))}
          </div>
          <label className="flex min-h-13 cursor-pointer items-center justify-between border-y border-line py-2">
            <span className={custom ? 'font-bold' : ''}>Any colour you like{custom && `: ${paint.hex}`}</span>
            <input type="color" value={paint.hex} onChange={(e) => { setPaint({ name: 'Your colour', hex: e.target.value }); gl.current?.paint(e.target.value, false) }} className="h-10 w-16 cursor-pointer bg-transparent" />
          </label>
          <p className="text-[15px] text-soft">A screen can’t match real paint. Always test a patch on the wall.</p>
        </section>
      </div>
    </div>
  )
}
