'use client'
import { useEffect, useRef } from 'react'
import { SLOTS } from '@/lib/site'

/** Plan of the demo room in metres, seen from above. It lines up with the first frame of the film. */
function Plan() {
  const D = (d: number) => ({ pathLength: 1, style: { '--d': d } as React.CSSProperties })
  return (
    <g strokeWidth=".022">
      <path {...D(0)} strokeWidth=".05" d="M-2.9-4.6H2.9V1.85H-2.9Z" />
      <path {...D(120)} d="M-2.7-4.4H2.7V1.65H-2.7Z" />
      <path {...D(420)} strokeWidth=".05" d="M-2.8-.9V-3.3" />
      <path {...D(560)} d="M-1.85-3.72H1.85V-.97H-1.85Z" />
      <path {...D(680)} d="M-1.22-3.95H1.22V-2.95H-1.22ZM-.97-3.7V-2.95M.97-3.7V-2.95M-.97-3.7H.97M0-3.7V-2.95" />
      <path {...D(780)} d="M.57-2.12A.57.57 0 1 1-.57-2.12A.57.57 0 1 1 .57-2.12" />
      <path {...D(840)} d="M1.5-2.4 2.3-2.55 2.42-1.75 1.62-1.6Z" />
      <path {...D(880)} d="M2.42-3.85A.22.22 0 1 1 1.98-3.85A.22.22 0 1 1 2.42-3.85" />
      <path {...D(980)} d="M-2.7.95H2.7M-2.7.83V1.07M2.7.83V1.07" />
      <path {...D(1080)} d="M2.3-4.4V1.65M2.18-4.4H2.42M2.18 1.65H2.42" opacity=".55" />
    </g>
  )
}

export function Hero() {
  const video = useRef<HTMLVideoElement>(null)
  const plan = useRef<HTMLDivElement>(null)
  const band = useRef<HTMLDivElement>(null)
  const room = useRef<HTMLDivElement>(null)
  const w = useRef<HTMLSpanElement>(null)
  const block = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fit = () => {
      room.current?.style.setProperty('--band', `${band.current!.offsetHeight}px`)
      room.current?.style.setProperty('--block', `${block.current!.offsetHeight}px`)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(band.current!); ro.observe(block.current!)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const root = document.documentElement
    const v = video.current!
    if (!root.dataset.intro) return
    ;(window as unknown as { __rv: number }).__rv = 1
    const began = performance.now()
    let raf = 0, playing = false, timers: number[] = []
    const finish = () => {
      if (!root.dataset.intro) return
      delete root.dataset.intro
      try { sessionStorage.setItem('rv_intro', '1') } catch {}
    }
    const start = () => {
      if (playing || !root.dataset.intro) return
      playing = true
      timers.push(window.setTimeout(() => v.play().catch(finish), Math.max(0, 1950 - (performance.now() - began))))
    }
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / 1500), e = 1 - (1 - t) ** 3
      if (w.current) w.current.textContent = `${(5.4 * e).toFixed(2)} × ${(6.05 * e).toFixed(2)} m`
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    const shown = () => { if (plan.current) plan.current.style.opacity = '0' }
    v.addEventListener('canplaythrough', start)
    v.addEventListener('playing', shown)
    v.addEventListener('ended', finish)
    v.addEventListener('error', finish)
    v.src = window.innerHeight > window.innerWidth ? '/room/film-p.mp4' : '/room/film-l.mp4'
    v.load()
    timers.push(window.setTimeout(() => { if (!playing) finish() }, 6500), window.setTimeout(finish, 14000))
    return () => {
      cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []
      v.removeEventListener('canplaythrough', start); v.removeEventListener('playing', shown); v.removeEventListener('ended', finish); v.removeEventListener('error', finish)
    }
  }, [])

  return (
    <section id="top" className="hero" aria-label="Revera Designs">
      <div ref={band} className="hero-band px-5 pb-4 md:px-8 md:pb-5">
        <h1 className="wide pt-2 md:whitespace-nowrap">Measure first, <br className="md:hidden" />colour later.</h1>
        <div className="dim mt-4 flex items-center gap-3 text-[14px] md:mt-5" aria-hidden="true">
          <i className="h-3 w-full border-l border-ink bg-[linear-gradient(var(--color-ink),var(--color-ink))] bg-[length:100%_1px] bg-center bg-no-repeat" />
          <span className="shrink-0">5.40 m, wall to wall</span>
          <i className="h-3 w-full border-r border-ink bg-[linear-gradient(var(--color-ink),var(--color-ink))] bg-[length:100%_1px] bg-center bg-no-repeat" />
        </div>
      </div>

      <div ref={room} className="hero-room">
        <picture>
          <source media="(max-aspect-ratio: 1/1)" srcSet="/room/hero-p.webp" />
          <img src="/room/hero-l.webp" alt="3D demo living room: deep green panelled walls, a cream sofa, a large abstract painting and a wide pendant lamp" fetchPriority="high" />
        </picture>
        <video ref={video} muted playsInline preload="none" aria-hidden="true" tabIndex={-1} />
        <div ref={plan} className="plan" aria-hidden="true">
          <svg className="l" viewBox="-6.098 -4.805 12.196 6.86" preserveAspectRatio="xMidYMid slice"><Plan /></svg>
          <svg className="p" viewBox="-3.125 -6.93 6.25 11.11" preserveAspectRatio="xMidYMid slice"><Plan /></svg>
          <span ref={w} className="tnum wide absolute bottom-7 left-5 text-[26px] md:left-8 md:text-[34px]">0.00 × 0.00 m</span>
        </div>
        <button data-skip className="skip absolute bottom-5 right-5 z-10 min-h-11 items-center bg-ink px-5 text-[15px] font-semibold text-white md:right-8">Skip intro</button>
      </div>

      <div ref={block} className="hero-block w-full px-5 py-5 md:w-[440px] md:px-8 md:py-7">
        <p className="max-w-[40ch]">Revera is Niki Kapoor Taneja’s architecture and interior studio in Delhi. Every room here gets its sizes, then its light, then its paint.</p>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          <a href="#call" className="btn max-md:w-full">Book a Design on Call</a>
          <a href="#sizes" className="link py-2 max-md:hidden">See how it works</a>
        </div>
        {SLOTS && <p className="mt-3 text-[15px] text-soft">{SLOTS}</p>}
      </div>
    </section>
  )
}
