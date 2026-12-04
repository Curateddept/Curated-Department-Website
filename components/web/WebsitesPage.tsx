'use client'

import { useState } from 'react'
import LogoUpload, { doneLogos, type LogoFile } from '@/components/shop/LogoUpload'
import { SHOP } from '@/lib/shop/catalog'
import { track } from '@/lib/track'
import { BOOKING_URL, COMPARE, MANAGEMENT, PACKAGES, WORK, money, type WebPackage } from '@/lib/web/packages'

const wrap = 'max-w-[1400px] mx-auto px-6 md:px-12 lg:px-20'
const label = 'font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-cream/55'
const h2 = 'font-display font-black uppercase leading-[0.9] tracking-tight text-cream'
const btnLight =
  'btn-wipe [--wipe:#0a0908] inline-flex items-center justify-center gap-3 bg-cream text-[#0a0908] hover:text-cream font-sans font-semibold text-[11px] tracking-[0.16em] uppercase px-7 py-4 transition-colors duration-300'
const btnGhost =
  'btn-wipe [--wipe:#F4F4F2] inline-flex items-center justify-center gap-3 border border-cream/40 hover:border-cream text-cream hover:text-[#0a0908] font-sans font-semibold text-[11px] tracking-[0.16em] uppercase px-7 py-4 transition-colors duration-300'
const field = 'w-full bg-transparent border border-white/20 focus:border-cream outline-none px-4 py-3 font-sans text-[15px] text-cream placeholder:text-cream/30'

const booking = BOOKING_URL || '/contact'
const bookingProps = BOOKING_URL ? { target: '_blank', rel: 'noopener noreferrer' } : {}
const PHOTO: Record<string, string> = {
  'website-starter-package': '/websites/photos/storefront.jpg',
  'website-growth-package': '/websites/photos/instagram.jpg',
  'website-full-build-package': '/websites/photos/boxes.jpg',
}

function Check({ on = true }: { on?: boolean }) {
  return on ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-label="Included" className="inline-block text-cream"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="square" /></svg>
  ) : (
    <span className="text-cream/20" aria-label="Not included">—</span>
  )
}

/** A screenshot in a browser frame with the phone view tucked in the corner. */
function SiteShot({ img, url, eager = false }: { img: string; url: string; eager?: boolean }) {
  return (
    <div className="relative">
      <div className="rounded-lg overflow-hidden border border-white/15 bg-[#141312] shadow-2xl">
        <div className="flex items-center gap-1.5 px-3 h-7 bg-[#1c1b19] border-b border-white/10">
          <span className="h-2 w-2 rounded-full bg-white/20" /><span className="h-2 w-2 rounded-full bg-white/20" /><span className="h-2 w-2 rounded-full bg-white/20" />
          <span className="ml-3 font-sans text-[10px] text-cream/40 truncate">{url.replace(/^https?:\/\/(www\.)?/, '')}</span>
        </div>
        <div className="aspect-[16/10] overflow-hidden">
          <img src={`/websites/work/${img}.jpg`} alt="" loading={eager ? 'eager' : 'lazy'} className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]" />
        </div>
      </div>
      <div className="absolute -bottom-5 -right-2 md:-right-4 w-[22%] min-w-[64px] rounded-[14px] overflow-hidden border-[3px] border-[#1c1b19] bg-black shadow-2xl">
        <img src={`/websites/work/${img}-m.jpg`} alt="" loading={eager ? 'eager' : 'lazy'} className="w-full aspect-[390/780] object-cover object-top" />
      </div>
    </div>
  )
}

function PackageCard({ p, onPick }: { p: WebPackage; onPick: (h: string) => void }) {
  return (
    <div className={`relative flex flex-col border ${p.featured ? 'border-cream bg-[#141312]' : 'border-white/15 bg-[#0f0e0d]'}`}>
      {p.featured && <span className="absolute -top-3 left-6 z-10 bg-cream text-[#0a0908] font-sans text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1">Start here</span>}
      <div className="relative aspect-[16/8] overflow-hidden">
        <img src={PHOTO[p.handle]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover grayscale-[35%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0908] via-[#0a0908]/40 to-transparent" />
        <p className="absolute bottom-4 left-6 font-sans text-[11px] font-semibold uppercase tracking-[0.22em] text-cream/80">{p.tagline}</p>
      </div>
      <div className="p-6 md:p-8 flex flex-col flex-1">
        <h3 className="font-display font-black uppercase text-3xl text-cream">{p.name}</h3>
        <p className="mt-3 flex items-baseline gap-2">
          <span className="font-display font-black text-6xl leading-none text-cream">{money(p.price)}</span>
          <span className="font-sans text-sm text-cream/50">+ tax</span>
        </p>
        <p className="font-sans text-[13px] text-cream/70 mt-4 leading-relaxed">
          {p.pages} · live in {p.days} business days · {p.revisions} · {p.products.toLowerCase()}
        </p>
        <p className="font-sans text-[15px] text-cream/60 mt-4 leading-relaxed">{p.pitch}</p>
        <ul className="mt-6 space-y-3 flex-1">
          {p.features.map((f) => (
            <li key={f} className="flex gap-3 font-sans text-[14px] text-cream/80"><span className="mt-0.5"><Check /></span>{f}</li>
          ))}
        </ul>
        <button type="button" onClick={() => onPick(p.handle)} className={`${p.featured ? btnLight : btnGhost} w-full mt-8`}>
          Get started — {money(p.price)} →
        </button>
      </div>
    </div>
  )
}

function Intake({ pkg, setPkg, payable }: { pkg: string; setPkg: (h: string) => void; payable: Record<string, boolean> }) {
  const [f, setF] = useState<Record<string, string>>({ siteType: 'Online store (Shopify)' })
  const [logos, setLogos] = useState<LogoFile[]>([])
  const [management, setManagement] = useState(false)
  const [busy, setBusy] = useState<'' | 'pay' | 'call'>('')
  const [error, setError] = useState('')
  const [done, setDone] = useState<{ id: string } | null>(null)
  const chosen = PACKAGES.find((p) => p.handle === pkg)!
  const canPay = payable[pkg]
  const uploading = logos.some((l) => l.status === 'uploading')
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }))

  async function submit(mode: 'pay' | 'call') {
    setError('')
    if (!f.name || !f.business || !f.email || !f.phone) return setError('Add your name, business, email and phone so we can reach you.')
    if (uploading) return setError('Hang on — your logo is still uploading.')
    setBusy(mode)
    const params = { content_ids: [pkg], content_name: `${chosen.name} website`, value: chosen.price }
    try {
      const res = await fetch('/api/website-start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...f, package: pkg, management, mode, logos: doneLogos(logos), website: f.hp ?? '' }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Something went wrong.')
      track('Lead', params)
      if (json.checkoutUrl) {
        track('InitiateCheckout', params)
        window.location.href = json.checkoutUrl
        return
      }
      setDone({ id: json.id })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    }
    setBusy('')
  }

  if (done) {
    return (
      <div className="border border-cream/40 p-8 md:p-12 text-center">
        <p className={label}>Request {done.id}</p>
        <h3 className="font-display font-black uppercase text-4xl md:text-5xl text-cream mt-4">You&apos;re in, {f.name.split(' ')[0]}.</h3>
        <p className="font-sans text-cream/65 mt-4 max-w-xl mx-auto leading-relaxed">
          We&apos;ve got your {chosen.name} intake. We&apos;ll call you within one business day to walk through it and lock in your launch date. Want to pick the time yourself?
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <a href={booking} {...bookingProps} className={btnLight}>Book your call →</a>
          <a href={SHOP.phoneHref} className={btnGhost}>Call {SHOP.phone}</a>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 lg:gap-14">
      <div className="space-y-10">
        {/* Package */}
        <fieldset>
          <legend className={`${label} mb-4`}>1 · Your package</legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PACKAGES.map((p) => (
              <button key={p.handle} type="button" onClick={() => setPkg(p.handle)} aria-pressed={pkg === p.handle}
                className={`text-left p-4 border transition-colors ${pkg === p.handle ? 'border-cream bg-cream text-[#0a0908]' : 'border-white/20 text-cream hover:border-cream/60'}`}>
                <span className="block font-display font-black uppercase text-xl">{p.name}</span>
                <span className="block font-sans text-sm opacity-70 mt-1">{money(p.price)} + tax · {p.days} days</span>
              </button>
            ))}
          </div>
          <label className="mt-4 flex items-start gap-3 cursor-pointer font-sans text-[14px] text-cream/75">
            <input type="checkbox" checked={management} onChange={(e) => setManagement(e.target.checked)} className="mt-1 accent-[#F4F4F2]" />
            <span>I&apos;m interested in monthly website management ({money(MANAGEMENT.price)}/month after launch). <span className="text-cream/45">No charge today — we&apos;ll talk it through.</span></span>
          </label>
        </fieldset>

        {/* About you */}
        <fieldset>
          <legend className={`${label} mb-4`}>2 · About you</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input className={field} placeholder="Your name *" autoComplete="name" value={f.name ?? ''} onChange={set('name')} />
            <input className={field} placeholder="Business / brand name *" autoComplete="organization" value={f.business ?? ''} onChange={set('business')} />
            <input className={field} placeholder="Email *" type="email" autoComplete="email" value={f.email ?? ''} onChange={set('email')} />
            <input className={field} placeholder="Phone *" type="tel" autoComplete="tel" value={f.phone ?? ''} onChange={set('phone')} />
            <input className={field} placeholder="Instagram / TikTok handle" value={f.instagram ?? ''} onChange={set('instagram')} />
            <input className={field} placeholder="Current website (if any)" value={f.currentSite ?? ''} onChange={set('currentSite')} />
          </div>
          <input tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={f.hp ?? ''} onChange={set('hp')} />
        </fieldset>

        {/* The site */}
        <fieldset>
          <legend className={`${label} mb-4`}>3 · Your website</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select className={`${field} bg-[#0a0908]`} value={f.siteType} onChange={set('siteType')} aria-label="Type of site">
              <option>Online store (Shopify)</option>
              <option>Info site (services, bookings, portfolio)</option>
              <option>Both — info site with a store</option>
              <option>Not sure yet</option>
            </select>
            <input className={field} placeholder="How many products? (stores)" value={f.products ?? ''} onChange={set('products')} />
            <input className={field} placeholder="Domain you own or want" value={f.domain ?? ''} onChange={set('domain')} />
            <input className={field} placeholder="Launch date or deadline" value={f.launch ?? ''} onChange={set('launch')} />
          </div>
          <textarea className={`${field} mt-3 min-h-[110px]`} placeholder="Tell us about the business — what you sell or do, who your customers are, what makes you different." value={f.about ?? ''} onChange={set('about')} />
          <textarea className={`${field} mt-3 min-h-[80px]`} placeholder="Pages you want (e.g. Home, Shop, About, Services, Contact)" value={f.pages ?? ''} onChange={set('pages')} />
          <textarea className={`${field} mt-3 min-h-[80px]`} placeholder="Brand colors, vibe, and a few websites you like" value={f.style ?? ''} onChange={set('style')} />
        </fieldset>

        {/* Logo */}
        <fieldset>
          <legend className={`${label} mb-4`}>4 · Your logo + brand files</legend>
          <LogoUpload files={logos} onChange={setLogos} />
          <p className="font-sans text-xs text-cream/45 mt-2">No logo yet? Skip it — we&apos;ll sort it out on the call.</p>
          <textarea className={`${field} mt-3 min-h-[70px]`} placeholder="Anything else we should know?" value={f.notes ?? ''} onChange={set('notes')} />
        </fieldset>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-28 self-start border border-white/15 bg-[#0f0e0d] p-6 md:p-8">
        <p className={label}>Your package</p>
        <p className="font-display font-black uppercase text-3xl text-cream mt-3">{chosen.name}</p>
        <p className="flex items-baseline gap-2 mt-2"><span className="font-display font-black text-5xl text-cream">{money(chosen.price)}</span><span className="font-sans text-sm text-cream/50">+ tax</span></p>
        <ul className="mt-5 space-y-2 font-sans text-[13px] text-cream/70">
          <li>{chosen.pages}</li>
          <li>Live in {chosen.days} business days</li>
          <li>{chosen.revisions}</li>
          <li>Hosting $5/month · you own the site</li>
          {management && <li className="text-cream">+ Management {money(MANAGEMENT.price)}/mo (discuss on call)</li>}
        </ul>
        {error && <p className="font-sans text-sm text-cream bg-white/10 px-3 py-2 mt-5">{error}</p>}
        {canPay && (
          <button type="button" onClick={() => submit('pay')} disabled={!!busy} className={`${btnLight} w-full mt-6 disabled:opacity-50`}>
            {busy === 'pay' ? 'Opening checkout…' : `Pay ${money(chosen.price)} & lock it in →`}
          </button>
        )}
        <button type="button" onClick={() => submit('call')} disabled={!!busy} className={`${canPay ? btnGhost : btnLight} w-full mt-3 disabled:opacity-50`}>
          {busy === 'call' ? 'Sending…' : canPay ? 'Send intake — call me first' : 'Send intake & lock my spot →'}
        </button>
        <p className="font-sans text-xs text-cream/45 mt-4 leading-relaxed">
          {canPay ? 'Not ready to pay? Send the intake and we’ll call you to lock it in — no charge until you say go.' : 'No payment today. We’ll call within one business day to confirm and send your invoice.'}
        </p>
        <a href={booking} {...bookingProps} className="block font-sans text-sm text-cream underline underline-offset-4 mt-5 hover:text-cream/70">Confused? Book a quick call first →</a>
      </aside>
    </div>
  )
}

export default function WebsitesPage({ payable }: { payable: Record<string, boolean> }) {
  const [pkg, setPkg] = useState(PACKAGES[0].handle)
  const pick = (h: string) => {
    setPkg(h)
    const p = PACKAGES.find((x) => x.handle === h)!
    track('AddToCart', { content_ids: [h], content_name: `${p.name} website`, value: p.price })
    document.getElementById('start')?.scrollIntoView({ behavior: 'smooth' })
  }
  const starter = PACKAGES[0]
  // Hero collage, front to back.
  const [w1, w2, w3] = ['nofear', 'jamup', 'brenthel-tts'].map((img) => WORK.find((w) => w.img === img)!)

  return (
    <main className="bg-[#0a0908] pt-16 overflow-hidden">
      {/* Hero */}
      <section className="relative border-b border-white/10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(244,244,242,0.08),transparent_60%)]" />
        <div className={`${wrap} relative grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-14 items-center py-16 md:py-24`}>
          <div>
            <p className={label}>Website design · Shopify specialists</p>
            <h1 className="font-display font-black uppercase leading-[0.86] tracking-tighter text-cream mt-5" style={{ fontSize: 'clamp(52px, 7.4vw, 118px)' }}>
              Your website.<br /><span className="text-outline">Live in 7 days.</span>
            </h1>
            <p className="font-sans text-lg md:text-xl text-cream/65 mt-6 max-w-xl leading-relaxed">
              Turn your Instagram following into a real business. Shopify stores and info sites for brands, local businesses and creators — built fast, built right, and yours to keep.
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-9">
              <button type="button" onClick={() => pick(starter.handle)} className={btnLight}>Start for {money(starter.price)} →</button>
              <a href="#packages" className={btnGhost}>See all packages</a>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-3 mt-10 font-sans text-[13px] text-cream/60">
              <span><b className="text-cream">{WORK.length}+</b> sites launched</span>
              <span><b className="text-cream">1–2 weeks</b> from kickoff to live</span>
              <span><b className="text-cream">You own</b> the site</span>
            </div>
          </div>
          <div className="relative h-[340px] sm:h-[440px] lg:h-[520px]">
            <div className="absolute right-0 top-0 w-[82%] rotate-[2deg] opacity-60"><SiteShot img={w3.img} url={w3.url} eager /></div>
            <div className="absolute left-0 top-[18%] w-[82%] -rotate-[2deg] opacity-80"><SiteShot img={w2.img} url={w2.url} eager /></div>
            <div className="absolute right-[4%] bottom-0 w-[84%]"><SiteShot img={w1.img} url={w1.url} eager /></div>
          </div>
        </div>
        {/* Client strip */}
        <div className="border-t border-white/10 py-5 overflow-hidden">
          <div className="flex gap-12 whitespace-nowrap animate-[marquee_40s_linear_infinite] w-max">
            {[...WORK, ...WORK, ...WORK].map((w, i) => (
              <span key={i} className="font-display font-black uppercase text-xl text-cream/35">{w.name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="py-20 md:py-28">
        <div className={`${wrap} grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center`}>
          <div className="relative aspect-[4/3] overflow-hidden">
            <img src="/websites/photos/phone.jpg" alt="Scrolling Instagram on a phone" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          </div>
          <div>
            <p className={label}>Why a website</p>
            <h2 className={`${h2} mt-4`} style={{ fontSize: 'clamp(36px, 4.6vw, 70px)' }}>Social gets attention. <span className="text-outline">Your site closes.</span></h2>
            <p className="font-sans text-lg text-cream/65 mt-6 leading-relaxed">
              Followers can&apos;t check out from a DM. A real website gives every post, ad and link-in-bio somewhere to land — where people can buy, book or call you.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-10">
              {[
                ['Shopify experts', 'We build and run Shopify stores every day — products, payments, shipping and apps done right.'],
                ['Stores + info sites', 'Sell online, take bookings, or just look legit. Same team, same speed.'],
                ['Yours to keep', 'No lock-in. You own the site, the domain and the content.'],
              ].map(([t, b]) => (
                <div key={t} className="border-t border-cream/30 pt-4">
                  <h3 className="font-display font-black uppercase text-lg text-cream">{t}</h3>
                  <p className="font-sans text-sm text-cream/55 mt-2 leading-relaxed">{b}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Packages */}
      <section id="packages" className="py-20 md:py-28 border-t border-white/10 bg-[#0d0c0b] scroll-mt-20">
        <div className={wrap}>
          <div className="max-w-3xl">
            <p className={label}>Packages</p>
            <h2 className={`${h2} mt-4`} style={{ fontSize: 'clamp(40px, 5.6vw, 88px)' }}>Pick a package. <span className="text-outline">Launch fast.</span></h2>
            <p className="font-sans text-lg text-cream/60 mt-5 leading-relaxed">Clear prices, clear timelines. Start with the essentials and add pages, products and features as you grow.</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-14">
            {PACKAGES.map((p) => <PackageCard key={p.handle} p={p} onPick={pick} />)}
          </div>

          {/* Compare */}
          <div className="mt-16 overflow-x-auto">
            <table className="w-full min-w-[620px] font-sans text-[14px]">
              <thead>
                <tr className="border-b border-white/15">
                  <th className="text-left py-4 pr-4 font-semibold text-cream/50 uppercase text-[11px] tracking-[0.2em]">Compare</th>
                  {PACKAGES.map((p) => (
                    <th key={p.handle} className="py-4 px-4 text-center">
                      <span className="block font-display font-black uppercase text-lg text-cream">{p.name}</span>
                      <span className="block text-cream/50 font-normal">{money(p.price)}</span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.map((r) => (
                  <tr key={r.label} className="border-b border-white/[0.07]">
                    <td className="py-3.5 pr-4 text-cream/70">{r.label}</td>
                    {r.values.map((v, i) => <td key={i} className="py-3.5 px-4 text-center text-cream">{typeof v === 'boolean' ? <Check on={v} /> : v}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Management */}
      <section className="py-20 md:py-28 border-t border-white/10">
        <div className={`${wrap} grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center`}>
          <div>
            <p className={label}>After launch</p>
            <h2 className={`${h2} mt-4`} style={{ fontSize: 'clamp(36px, 4.6vw, 70px)' }}>We&apos;ll run it <span className="text-outline">for you.</span></h2>
            <p className="flex items-baseline gap-2 mt-6"><span className="font-display font-black text-6xl text-cream">{money(MANAGEMENT.price)}</span><span className="font-sans text-cream/55">/ month</span></p>
            <p className="font-sans text-lg text-cream/60 mt-4 leading-relaxed max-w-xl">Website management for owners who&apos;d rather run the business. Add it at kickoff or any time after launch — cancel whenever.</p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 mt-8">
              {MANAGEMENT.features.map((x) => <li key={x} className="flex gap-3 font-sans text-[14px] text-cream/80"><span className="mt-0.5"><Check /></span>{x}</li>)}
            </ul>
            <a href={booking} {...bookingProps} className={`${btnGhost} mt-10`}>Ask about management →</a>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden">
            <img src="/websites/photos/code.jpg" alt="Laptop with code on a desk" loading="lazy" className="absolute inset-0 h-full w-full object-cover grayscale" />
          </div>
        </div>
      </section>

      {/* Work */}
      <section id="work" className="py-20 md:py-28 border-t border-white/10 bg-[#0d0c0b] scroll-mt-20">
        <div className={wrap}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className={label}>Sites we&apos;ve built</p>
              <h2 className={`${h2} mt-4`} style={{ fontSize: 'clamp(40px, 5.6vw, 88px)' }}>The <span className="text-outline">proof.</span></h2>
            </div>
            <p className="font-sans text-cream/55 max-w-md">Brands, race teams, athletes, dealers and local businesses. Tap any site to see it live.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-16 mt-14">
            {WORK.slice(0, 4).map((w) => (
              <a key={w.url} href={w.url} target="_blank" rel="noopener noreferrer" className="group block">
                <SiteShot img={w.img} url={w.url} />
                <div className="flex items-end justify-between gap-4 mt-8">
                  <div>
                    <h3 className="font-display font-black uppercase text-2xl text-cream">{w.name}</h3>
                    <p className="font-sans text-sm text-cream/50 mt-1">{w.kind}</p>
                  </div>
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/60 group-hover:text-cream whitespace-nowrap">Visit site ↗</span>
                </div>
              </a>
            ))}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14 mt-16">
            {WORK.slice(4).map((w) => (
              <a key={w.url} href={w.url} target="_blank" rel="noopener noreferrer" className="group block">
                <SiteShot img={w.img} url={w.url} />
                <div className="flex items-end justify-between gap-4 mt-7">
                  <div>
                    <h3 className="font-display font-black uppercase text-xl text-cream">{w.name}</h3>
                    <p className="font-sans text-[13px] text-cream/50 mt-1">{w.kind}</p>
                  </div>
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-cream/60 group-hover:text-cream">↗</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="py-20 md:py-28 border-t border-white/10">
        <div className={wrap}>
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-20 items-start">
            <div className="lg:sticky lg:top-28">
              <p className={label}>How it works</p>
              <h2 className={`${h2} mt-4`} style={{ fontSize: 'clamp(36px, 4.6vw, 70px)' }}>Confirmation to <span className="text-outline">live in 1–2 weeks.</span></h2>
              <div className="relative aspect-[3/2] overflow-hidden mt-10">
                <img src="/websites/photos/team.jpg" alt="Design team working in a studio" loading="lazy" className="absolute inset-0 h-full w-full object-cover grayscale-[40%]" />
              </div>
            </div>
            <ol>
              {[
                ['Pick your package', 'Choose Starter, Growth or Full Build. Pay now to lock your spot, or send the intake and we’ll call first.'],
                ['Fill out the intake', 'Your logo, your story, the pages you want and a few sites you like. Five minutes, tops.'],
                ['Kickoff call', 'We walk through your intake, confirm the plan and set your launch date.'],
                ['We design + build', 'You see the first version within days — on desktop and on your phone.'],
                ['Revisions', 'Send your changes in rounds. We tighten it up until it’s right.'],
                ['Launch', 'We connect your domain, test every page and checkout, and hand you the keys.'],
              ].map(([t, b], i) => (
                <li key={t} className="flex gap-6 border-t border-white/10 py-7">
                  <span className="font-display font-black text-4xl text-outline leading-none w-14 flex-shrink-0">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display font-black uppercase text-xl text-cream">{t}</h3>
                    <p className="font-sans text-cream/60 mt-2 leading-relaxed">{b}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Intake */}
      <section id="start" className="py-20 md:py-28 border-t border-white/10 bg-[#0d0c0b] scroll-mt-20">
        <div className={wrap}>
          <div className="max-w-3xl mb-12">
            <p className={label}>Get started</p>
            <h2 className={`${h2} mt-4`} style={{ fontSize: 'clamp(40px, 5.6vw, 88px)' }}>Let&apos;s build <span className="text-outline">your site.</span></h2>
            <p className="font-sans text-lg text-cream/60 mt-5 leading-relaxed">Tell us about your business and send your logo. Pay now to lock in your spot, or send it over and we&apos;ll call you first.</p>
          </div>
          <Intake pkg={pkg} setPkg={setPkg} payable={payable} />
        </div>
      </section>

      {/* FAQ */}
      <Faq />

      {/* CTA */}
      <section className="relative border-t border-white/10 overflow-hidden">
        <img src="/websites/photos/desk.jpg" alt="" className="absolute inset-0 h-full w-full object-cover grayscale opacity-25" />
        <div className={`${wrap} relative py-20 md:py-28 text-center`}>
          <h2 className={h2} style={{ fontSize: 'clamp(40px, 6vw, 96px)' }}>Ready when <span className="text-outline">you are.</span></h2>
          <p className="font-sans text-lg text-cream/65 mt-5">Starter websites from {money(starter.price)} + tax. Live in {starter.days} business days.</p>
          <div className="flex flex-wrap justify-center gap-3 mt-9">
            <button type="button" onClick={() => pick(starter.handle)} className={btnLight}>Start my website →</button>
            <a href={booking} {...bookingProps} className={btnGhost}>Book a call</a>
          </div>
        </div>
      </section>
    </main>
  )
}

const FAQS = [
  { q: 'How fast is it, really?', a: 'Starter sites go live in 7 business days, Growth in 10 and Full Build in 15. The clock starts once we have your intake, logo and content after the kickoff call.' },
  { q: 'Do I have to pay today?', a: 'No. Pay now to lock in your spot, or send the intake for free and we’ll call you within one business day to walk through it before anything is charged.' },
  { q: 'Do I own the website?', a: 'Yes. The site, the domain and everything on it are yours. No contracts and no lock-in.' },
  { q: 'What does $5/month hosting cover?', a: 'For info sites we host it for $5/month — fast, secure and backed up. Online stores run on Shopify, so Shopify’s own plan (billed by Shopify) covers hosting instead.' },
  { q: 'Why Shopify?', a: 'It’s the most reliable way for a growing brand to sell online — secure checkout, inventory, shipping and apps in one place. We build on it every day, and you can run it yourself after launch.' },
  { q: 'What do I need to send you?', a: 'Your logo, any photos you have, and the basics about your business. Short on photos or copy? We’ll help shape it from your intake answers and our call.' },
  { q: 'What counts as a revision round?', a: 'One combined list of changes. Send everything you want adjusted together, we make the updates, and that’s a round. Starter includes 2, Growth 3, Full Build 4.' },
  { q: 'Can I upgrade later?', a: 'Any time. Start with Starter and move up to Growth or Full Build — you just pay the difference — or add monthly management after launch.' },
  { q: 'What about my domain?', a: 'Already have one? We connect it. Don’t? We’ll help you pick and buy one (usually $12–20 a year, paid to the registrar).' },
]

function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="py-20 md:py-28 border-t border-white/10">
      <div className={`${wrap} grid grid-cols-1 lg:grid-cols-[1fr_1.5fr] gap-12`}>
        <div>
          <p className={label}>Questions</p>
          <h2 className={`${h2} mt-4`} style={{ fontSize: 'clamp(36px, 4.6vw, 70px)' }}>Good <span className="text-outline">questions.</span></h2>
          <p className="font-sans text-cream/55 mt-5">Still unsure? Call or text {SHOP.phone}.</p>
        </div>
        <div>
          {FAQS.map((f, i) => (
            <div key={f.q} className="border-t border-white/10">
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="w-full flex items-center justify-between gap-6 py-5 text-left">
                <span className="font-display font-black uppercase text-lg text-cream">{f.q}</span>
                <span className={`text-cream/60 text-2xl transition-transform ${open === i ? 'rotate-45' : ''}`}>+</span>
              </button>
              {open === i && <p className="font-sans text-cream/65 leading-relaxed pb-6 -mt-1 max-w-2xl">{f.a}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
