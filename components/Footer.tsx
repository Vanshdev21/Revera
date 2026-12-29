import { EMAIL, LINKS } from '@/lib/site'

export function Footer() {
  return (
    <footer className="overflow-hidden bg-ink px-5 pt-14 text-white md:px-8 md:pt-20">
      <div className="grid gap-10 md:grid-cols-[1fr_auto_auto] md:gap-20">
        <p className="max-w-[22ch] text-[24px] leading-tight md:text-[30px]">“We transform buildings, as well as humans.”<span className="mt-3 block text-[15px] text-white/75">From Niki’s Instagram bio</span></p>
        <ul className="space-y-1">
          <li><a className="inline-block py-1.5 hover:underline" href={LINKS.revera} target="_blank" rel="noreferrer">Instagram, Revera Designs</a></li>
          <li><a className="inline-block py-1.5 hover:underline" href={LINKS.niki} target="_blank" rel="noreferrer">Instagram, Niki</a></li>
          <li><a className="inline-block py-1.5 hover:underline" href={LINKS.youtube} target="_blank" rel="noreferrer">YouTube</a></li>
          <li><a className="inline-block py-1.5 hover:underline" href={LINKS.threads} target="_blank" rel="noreferrer">Threads</a></li>
        </ul>
        <ul className="space-y-1">
          <li><a className="inline-block py-1.5 hover:underline" href="#call">Book a Design on Call</a></li>
          <li><a className="inline-block break-all py-1.5 hover:underline" href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
          <li className="py-1.5 text-white/75">Delhi, India</li>
        </ul>
      </div>
      <p className="mt-14 max-w-[70ch] text-[14px] text-white/75">Demo site. The living room is a 3D model made for this page with CC0 furniture from Poly Haven. It is not a Revera project. The project videos are Niki’s own.</p>
      <p aria-hidden="true" className="-mb-[.075em] mt-8 select-none text-[24.6vw] md:text-[26.4vw] font-[720] leading-[.8] tracking-[-.045em] [font-stretch:125%]">Revera</p>
    </footer>
  )
}
