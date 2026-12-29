'use client'
import { useState } from 'react'
import { LINKS, PROJECTS } from '@/lib/site'

export function Work() {
  const [i, setI] = useState(0)
  const [play, setPlay] = useState(false)
  const p = PROJECTS[i]
  return (
    <section id="projects" className="bg-paint px-5 py-20 text-onpaint md:px-8 md:py-28">
      <h2 className="wide max-w-[16ch] text-[34px] md:text-[clamp(44px,5.6vw,88px)]">Raw house, finished villa. Watch it happen.</h2>
      <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)] lg:gap-12">
        <div>
          <div className="relative aspect-video overflow-hidden bg-black">
            {play ? (
              <iframe key={p.id} className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${p.id}?autoplay=1&rel=0`} title={`${p.name}, video by Niki Kapoor Taneja`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
            ) : (
              <button onClick={() => setPlay(true)} className="group absolute inset-0 size-full cursor-pointer" aria-label={`Play the video: ${p.name}`}>
                <img key={p.id} src={`/work/${p.id}.webp`} alt="" loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
              </button>
            )}
          </div>
          {!play && <button onClick={() => setPlay(true)} className="btn btn-paint w-full justify-between! text-left"><span>Play {p.name.replace(/^V/, 'v').replace(/^P/, 'p')}</span><span className="font-normal">{p.length}</span></button>}
          <p className="mt-3 text-[15px]">Filmed on site for <a className="link" href={LINKS.youtube} target="_blank" rel="noreferrer">Niki’s YouTube channel</a>, in Hindi.</p>
        </div>
        <ol className="self-start border-t border-current/35">
          {PROJECTS.map((x, k) => (
            <li key={x.id} className="border-b border-current/35">
              <button onClick={() => { setI(k); setPlay(false) }} aria-pressed={k === i} className="grid w-full cursor-pointer grid-cols-[1fr_auto] gap-x-4 py-3.5 text-left transition-[padding] duration-300 hover:pl-2 aria-pressed:pl-4">
                <span className={`text-[20px] leading-tight [transition:font-stretch_.4s] ${k === i ? 'font-[700] [font-stretch:118%]' : 'font-[560]'}`}>{x.name}</span>
                <span className="text-[15px]">{x.date}</span>
                <span className="text-[15px]">{x.kind}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
