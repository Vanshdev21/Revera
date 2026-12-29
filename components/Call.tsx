'use client'
import { useState } from 'react'
import { EMAIL, LINKS, SLOTS } from '@/lib/site'
import { useStore } from '@/lib/store'
import { show, sizesFor } from '@/lib/sizes'

export function Call() {
  const { check, paint, touched } = useStore()
  const [f, setF] = useState({ name: '', city: '', space: 'Living room', note: '' })
  const [attach, setAttach] = useState(true)
  const [err, setErr] = useState(false)
  const [state, setState] = useState<'idle' | 'opened' | 'copied' | 'nocopy'>('idle')
  const u = check.unit, s = sizesFor(check)

  const brief = [
    'Hi Niki,', '',
    `I would like to book a Design on Call for my ${f.space.toLowerCase()}.`, '',
    `Name: ${f.name.trim()}`, f.city.trim() && `City: ${f.city.trim()}`,
    attach && `Room: ${show(check.width, u)} wide, ${show(check.length, u)} deep, ${show(check.height, u)} high`,
    attach && `Sofa: ${show(check.sofa, u)}`,
    attach && `Colour I liked: ${paint.name} (${paint.hex})`,
    f.note.trim() && `\n${f.note.trim()}`, '', 'Please tell me the fee and the next free slot.',
  ].filter((x) => x !== false && x !== undefined).filter((x, i, a) => !(x === '' && a[i - 1] === '')).join('\n')

  const ready = () => { if (f.name.trim()) { setErr(false); return true } setErr(true); document.getElementById('c-name')?.focus(); return false }
  const send = (e: React.FormEvent) => {
    e.preventDefault()
    if (!ready()) return
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Design on Call: ${f.space}, ${f.name.trim()}`)}&body=${encodeURIComponent(brief)}`
    setState('opened')
  }
  const copy = async () => { if (!ready()) return; try { await navigator.clipboard.writeText(brief); setState('copied') } catch { setState('nocopy') } }
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => { setF({ ...f, [k]: e.target.value }); if (k === 'name') setErr(false) }

  return (
    <section id="call" className="bg-paint px-5 py-20 text-onpaint md:px-8 md:py-28">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="wide text-[34px] md:text-[clamp(44px,5.2vw,82px)]">Send the sizes. Get on a call with Niki.</h2>
          <p className="mt-6 max-w-[44ch] text-[19px]">Design on Call is a paid consultation with Niki, so you don’t have to live in Delhi. Send the room first and the call can start with its problems.</p>
          <dl className="mt-8 max-w-[520px] border-t border-current/35">
            {SLOTS && <div className="grid grid-cols-[5.4rem_1fr] gap-3 md:grid-cols-[7rem_1fr] border-b border-current/35 py-3"><dt>Slots</dt><dd className="font-semibold">{SLOTS}</dd></div>}
            <div className="grid grid-cols-[5.4rem_1fr] gap-3 md:grid-cols-[7rem_1fr] border-b border-current/35 py-3"><dt>Fee</dt><dd><mark className="bg-onpaint px-1.5 text-paint">[Niki to confirm]</mark></dd></div>
            <div className="grid grid-cols-[5.4rem_1fr] gap-3 md:grid-cols-[7rem_1fr] border-b border-current/35 py-3"><dt>Email</dt><dd><a className="link font-semibold max-md:text-[15px] max-[375px]:break-all" href={`mailto:${EMAIL}`}>{EMAIL}</a></dd></div>
            <div className="grid grid-cols-[5.4rem_1fr] gap-3 md:grid-cols-[7rem_1fr] border-b border-current/35 py-3"><dt>Instagram</dt><dd><a className="link font-semibold" href={LINKS.dm} target="_blank" rel="noreferrer">Message @niki_kapoor_taneja</a></dd></div>
          </dl>
        </div>

        <form onSubmit={send} noValidate className="grid content-start gap-5">
          <div>
            <label htmlFor="c-name" className="mb-1.5 block font-semibold">Your name</label>
            <input id="c-name" className="field" autoComplete="name" value={f.name} onChange={set('name')} aria-invalid={err} aria-describedby={err ? 'c-err' : undefined} />
            {err && <p id="c-err" role="alert" className="mt-1.5 font-semibold">Add your name so Niki knows who is writing.</p>}
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div><label htmlFor="c-city" className="mb-1.5 block font-semibold">City</label><input id="c-city" className="field" autoComplete="address-level2" value={f.city} onChange={set('city')} /></div>
            <div><label htmlFor="c-space" className="mb-1.5 block font-semibold">Space</label>
              <select id="c-space" className="field [&>option]:text-ink" value={f.space} onChange={set('space')}>{['Living room', 'Bedroom', 'Whole home', 'Terrace', 'Gym', 'Office', 'Furniture'].map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <div><label htmlFor="c-note" className="mb-1.5 block font-semibold">What feels wrong in the room? <span className="font-normal">(optional)</span></label><textarea id="c-note" rows={3} className="field" value={f.note} onChange={set('note')} /></div>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={attach} onChange={(e) => setAttach(e.target.checked)} className="mt-1 size-5 shrink-0 accent-current" />
            <span>Include my room: {show(check.width, u)} × {show(check.length, u)}, rug {show(s.rugW, u, 6)}, {paint.name.toLowerCase()} walls{!touched && <>. <a className="link" href="#measure">Set your sizes first</a></>}</span>
          </label>
          <div className="flex flex-wrap gap-3">
            <button className="btn btn-paint max-sm:w-full">Email the brief</button>
            <button type="button" onClick={copy} className="btn btn-line max-sm:w-full">Copy it for Instagram</button>
          </div>
          <p role="status" className="min-h-6">
            {state === 'opened' && 'Your email app should have opened with the brief written. If it didn’t, copy the brief and send it on Instagram.'}
            {state === 'copied' && <>Copied. Now <a className="link font-semibold" href={LINKS.dm} target="_blank" rel="noreferrer">open the chat with Niki</a> and paste it.</>}
            {state === 'nocopy' && 'Your browser blocked copying. Use the email button instead.'}
          </p>
        </form>
      </div>
    </section>
  )
}
