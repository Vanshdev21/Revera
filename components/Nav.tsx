const items = [['#sizes', 'Sizes'], ['#light', 'Light'], ['#colour', 'Colour'], ['#projects', 'Projects'], ['#measure', 'Measure your room']]

export function Nav() {
  return (
    <header className="nav fixed inset-x-0 top-0 z-50 flex h-(--nav) items-center justify-between gap-6 bg-plaster px-5 md:px-8">
      <a href="#top" className="text-[21px] font-[680] tracking-tight [font-stretch:122%]">Revera</a>
      <nav aria-label="Sections" className="hidden gap-7 text-[15px] lg:flex">
        {items.map(([h, t]) => <a key={h} href={h} className="py-2 hover:underline hover:underline-offset-4">{t}</a>)}
      </nav>
      <a href="#call" className="flex min-h-11 items-center bg-paint px-4 text-[15px] font-semibold text-onpaint md:px-5">Book a call</a>
    </header>
  )
}
