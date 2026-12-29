'use client'
import { useEffect, useRef, useState } from 'react'
import { useScroll } from 'motion/react'
import { FRAMES, focusAt, frameAt, measureAt } from '@/lib/room'

const STEPS = [
  { name: 'Rug', from: 1.5, to: 3.7, text: 'Wide enough for the sofa’s front legs and the chair to stand on it, so the seats read as one group.' },
  { name: 'Painting', from: 0.62, to: 1.6, text: 'Two thirds of the sofa’s width, and hung lower, so it belongs to the sofa under it.' },
  { name: 'Curtains', from: 1.5, to: 2.65, text: 'Hung from the ceiling and cut to the floor. The window looks taller and the wall does too.' },
  { name: 'Lamp', from: 0.24, to: 0.92, text: 'Wide enough for the table, and low enough to light it.' },
]

export function Sizes() {
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const line = useRef<SVGPathElement>(null)
  const tag = useRef<HTMLDivElement>(null)
  const num = useRef<HTMLSpanElement>(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] })

  useEffect(() => {
    const c = canvas.current!, ctx = c.getContext('2d')!
    const small = window.innerWidth < 768
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    const imgs: HTMLImageElement[] = []
    const ok: boolean[] = []
    let cur = 0, raf = 0, started = false, alive = true, last = 0

    const nearest = (i: number) => { for (let d = 0; d < FRAMES; d++) { if (ok[i - d]) return imgs[i - d]; if (ok[i + d]) return imgs[i + d] } return null }
    const draw = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = c.clientWidth, H = c.clientHeight
      if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr) }
      const s = Math.max(W / 16, H / 9), iw = 16 * s, ih = 9 * s, ox = (W - iw) * focusAt(cur), oy = (H - ih) * 0.6
      const i = Math.floor(cur), f = cur - i
      const a = nearest(i), b = ok[i + 1] ? imgs[i + 1] : null
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.imageSmoothingQuality = 'high'
      if (a) { ctx.globalAlpha = 1; ctx.drawImage(a, ox, oy, iw, ih); if (b && f > 0.02) { ctx.globalAlpha = f; ctx.drawImage(b, ox, oy, iw, ih) } }
      const active = frameAt(scrollYProgress.get()).step
      const m = measureAt(active, Math.min(cur, (active + 1) * 14))
      const px = (p: [number, number]) => [ox + p[0] * iw, oy + p[1] * ih]
      const [x1, y1] = px(m.a), [x2, y2] = px(m.b)
      const vert = active === 2, t = 9
      line.current!.setAttribute('d', vert ? `M${x1} ${y1}L${x2} ${y2}M${x1 - t} ${y1}h${2 * t}M${x2 - t} ${y2}h${2 * t}` : `M${x1} ${y1}L${x2} ${y2}M${x1} ${y1 - t}v${2 * t}M${x2} ${y2 - t}v${2 * t}`)
      const tw = tag.current!.offsetWidth, th = tag.current!.offsetHeight
      const tx = vert ? Math.max(8, x1 + 14) : (x1 + x2) / 2 - tw / 2, ty = vert ? (y1 + y2) / 2 - th / 2 : (y1 + y2) / 2 - th / 2
      tag.current!.style.transform = `translate(${Math.max(8, Math.min(W - tw - 8, tx))}px,${Math.max(8, Math.min(H - th - 8, ty))}px)`
      tag.current!.textContent = `${m.metres.toFixed(2)} m`
      if (num.current) { num.current.textContent = m.metres.toFixed(2); const r = STEPS[active], k = (m.metres - r.from) / (r.to - r.from); num.current.style.fontStretch = `${75 + 50 * Math.max(0, Math.min(1, k))}%` }
    }
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      const want = frameAt(scrollYProgress.get()).frame, d = want - cur
      cur = calm || Math.abs(d) < 0.01 ? want : cur + d * (1 - Math.exp(-dt * 11))
      draw()
      if (cur !== want) raf = requestAnimationFrame(tick)
      else raf = 0
    }
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
    const load = async () => {
      if (started) return
      started = true
      // coarse frames first, so the scene already works while the rest arrives
      const order = [...new Set([0, 14, 28, 42, 56, ...Array.from({ length: 29 }, (_, i) => i * 2), ...Array.from({ length: FRAMES }, (_, i) => i)])]
      const next = async () => {
        for (let i = order.shift(); i !== undefined && alive; i = order.shift()) {
          const im = new Image(); im.src = `/${small ? 'seq-s' : 'seq'}/${String(i).padStart(3, '0')}.webp`; imgs[i] = im
          try { await im.decode(); ok[i] = true; if (Math.abs(i - cur) < 15) kick() } catch {}
        }
      }
      for (let k = 0; k < 6; k++) void next()
    }
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { load(); io.disconnect() } }, { rootMargin: '1400px' })
    io.observe(section.current!)
    const off = scrollYProgress.on('change', (p) => { setStep(frameAt(p).step); kick() })
    const ro = new ResizeObserver(kick); ro.observe(c)
    return () => { alive = false; io.disconnect(); ro.disconnect(); off(); cancelAnimationFrame(raf) }
  }, [scrollYProgress])

  const go = (i: number) => {
    const r = section.current!.getBoundingClientRect(), range = r.height - innerHeight
    scrollTo({ top: scrollY + r.top + range * (0.05 + (0.9 * (i + 0.7)) / 4) })
  }

  return (
    <section id="sizes" ref={section} className="relative h-[460svh] bg-plaster">
      <div className="sticky top-0 grid h-svh grid-rows-[46svh_1fr] [@media(max-height:700px)]:max-md:grid-rows-[34svh_1fr] pt-(--nav) md:grid-cols-[minmax(0,1fr)_minmax(340px,28vw)] md:grid-rows-1">
        <div className="relative overflow-hidden">
          <canvas ref={canvas} className="absolute inset-0 size-full" role="img" aria-label="The same room as the rug, painting, curtains and lamp change to the right size" />
          <svg className="pointer-events-none absolute inset-0 size-full" aria-hidden="true"><path ref={line} stroke="#14191b" strokeWidth="2" fill="none" /></svg>
          <div ref={tag} className="tnum absolute left-0 top-0 bg-ink px-2.5 py-1 text-[15px] font-semibold text-white" aria-hidden="true" />
        </div>
        <div className="flex min-h-0 flex-col justify-between gap-4 px-5 py-5 md:px-8 md:py-8">
          <div className="flex items-end justify-between gap-4 md:contents">
          <h2 className="wide text-[23px] md:text-[clamp(30px,2.7vw,42px)]">Same room. Four sizes changed.</h2>
          <p className="tnum shrink-0 font-[640] leading-none tracking-[-.04em] text-[46px] md:text-[clamp(72px,8.4vw,132px)]" aria-hidden="true"><span ref={num}>1.50</span><span className="ml-1 text-[.3em] tracking-normal">m</span></p>
          </div>
          <ol className="border-t border-line">
            {STEPS.map((s, i) => (
              <li key={s.name} className="border-b border-line">
                <button onClick={() => go(i)} aria-current={step === i ? 'step' : undefined} className="flex min-h-11 w-full cursor-pointer items-center justify-between text-left max-md:min-h-9">
                  <span className={step === i ? 'font-[680]' : 'text-soft'}>{s.name}</span>
                  <span className="text-[15px] text-soft">{s.from.toFixed(2)} to {s.to.toFixed(2)} m</span>
                </button>
                <div className="grid transition-[grid-template-rows] duration-500" style={{ gridTemplateRows: step === i ? '1fr' : '0fr' }}>
                  <p className="overflow-hidden text-[15px] md:text-[16px]"><span className="block pb-3">{s.text}</span></p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
