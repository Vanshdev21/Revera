'use client'
import { useRef } from 'react'
import { motion, useMotionTemplate, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react'
import { LINKS } from '@/lib/site'

/** Niki's own words. The type is squeezed out of proportion until you scroll it right. */
export function Statement() {
  const ref = useRef<HTMLElement>(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'start 0.12'] })
  const p = useSpring(scrollYProgress, { stiffness: 140, damping: 26 })
  const a = useTransform(p, [0, 1], [75, 125])
  const b = useTransform(p, [0, 1], [125, 125])
  const sx = useTransform(p, [0, 1], [0.62, 1])
  const fa = useMotionTemplate`${a}%`, fb = useMotionTemplate`${b}%`
  return (
    <section ref={ref} className="overflow-hidden bg-sheet px-5 py-20 md:px-8 md:py-32">
      <h2 className="font-[720] leading-[.86] tracking-[-.035em]" aria-label="Size matters!!">
        <motion.span aria-hidden="true" className="block origin-left text-[25vw] md:text-[21vw]" style={calm ? { fontStretch: '125%' } : { fontStretch: fa, scaleX: sx }}>Size</motion.span>
        <motion.span aria-hidden="true" className="block origin-left whitespace-nowrap text-[18.6vw] md:text-[19.4vw]" style={calm ? { fontStretch: '125%' } : { fontStretch: fb }}>matters!!</motion.span>
      </h2>
      <blockquote className="mt-10 grid gap-6 md:mt-16 md:grid-cols-12 md:gap-8">
        <p className="text-[22px] leading-[1.35] md:col-span-7 md:col-start-5 md:text-[30px]">“No matter if it’s your bedroom, living room or office, make sure you always take care of proportions more than the colour, pattern or style of a decor element.”</p>
        <footer className="text-[15px] text-soft md:col-span-7 md:col-start-5">Niki Kapoor Taneja, <a className="link" href={LINKS.threads} target="_blank" rel="noreferrer">on Threads</a>, 15 September 2026</footer>
      </blockquote>
    </section>
  )
}
