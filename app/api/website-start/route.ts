import { NextResponse } from 'next/server'
import { promises as fs } from 'fs'
import path from 'path'
import { randomBytes } from 'crypto'
import { put } from '@vercel/blob'
import { SHOP } from '@/lib/shop/catalog'
import { MAX_LOGOS_PER_ITEM, fileSize, safeFileName } from '@/lib/shop/logos'
import { LOCAL_DIR, blobEnabled, isDev, isStoredLogoUrl, loadLogo } from '@/lib/server/logoStore'
import { emailConfigured, sendResend, str } from '@/lib/server/orderEmail'
import { createCart } from '@/lib/server/shopify'
import { MANAGEMENT, getPackage, money } from '@/lib/web/packages'
import { shopifyVariant } from '@/lib/web/shopify'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

// Intake questions, in the order they appear in the email.
const FIELDS: [key: string, label: string, max?: number][] = [
  ['name', 'Name'],
  ['business', 'Business / brand'],
  ['email', 'Email'],
  ['phone', 'Phone'],
  ['siteType', 'Type of site'],
  ['instagram', 'Instagram / socials'],
  ['currentSite', 'Current website'],
  ['about', 'About the business', 3000],
  ['pages', 'Pages they want', 1500],
  ['products', 'How many products'],
  ['style', 'Colors, style + sites they like', 2000],
  ['launch', 'Launch date / deadline'],
  ['domain', 'Domain'],
  ['notes', 'Anything else', 2000],
]

/**
 * Website package intake. Always keeps a copy (Vercel Blob in production), emails it when Resend is set up,
 * and — for "pay now" — hands the customer to Shopify checkout for the package.
 */
export async function POST(request: Request) {
  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Bad request' }, { status: 400 })
  }
  if (str(body?.website)) return NextResponse.json({ error: 'Bad request' }, { status: 400 }) // honeypot

  const pkg = getPackage(str(body?.package))
  if (!pkg) return NextResponse.json({ error: 'Pick a package.' }, { status: 400 })
  const f: Record<string, string> = {}
  for (const [k, , max] of FIELDS) f[k] = str(body?.[k], max ?? 300)
  if (!f.name || !f.business) return NextResponse.json({ error: 'Add your name and business name.' }, { status: 400 })
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return NextResponse.json({ error: 'Add a valid email.' }, { status: 400 })
  if (!f.phone) return NextResponse.json({ error: 'Add a phone number so we can reach you.' }, { status: 400 })
  const management = body?.management === true
  const pay = body?.mode === 'pay'

  const logos = (Array.isArray(body?.logos) ? body.logos : [])
    .slice(0, MAX_LOGOS_PER_ITEM)
    .map((l: any) => ({ name: str(l?.name, 120) || 'logo', url: str(l?.url, 1000), size: Math.max(0, Number(l?.size) || 0) }))
    .filter((l: { url: string }) => isStoredLogoUrl(l.url))

  const id = `WEB-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${randomBytes(2).toString('hex').toUpperCase()}`
  const variant = pay ? shopifyVariant(pkg.handle) : null
  const origin = new URL(request.url).origin

  let checkoutUrl: string | null = null
  if (variant) {
    try {
      checkoutUrl = await createCart(f.email, [{
        variantId: variant.id,
        quantity: 1,
        attributes: {
          Business: f.business,
          Phone: f.phone,
          'Site type': f.siteType,
          Instagram: f.instagram,
          ...(management ? { Management: `Interested — ${money(MANAGEMENT.price)}/month` } : {}),
          ...Object.fromEntries(logos.map((l: { url: string }, n: number) => [`Logo ${n + 1}`, l.url.startsWith('/') ? `${origin}${l.url}` : l.url])),
        },
      }], { 'Website intake': id })
    } catch (err) {
      console.error(err)
    }
  }

  const status = checkoutUrl
    ? 'Sent to Shopify checkout. Look for the matching Shopify order (note "Website intake") — if none arrives, they didn’t finish paying, so call them.'
    : pay
      ? 'They chose to pay now, but online checkout isn’t available yet — call to confirm and send the invoice.'
      : 'They want a call before paying. Call to walk through it and lock it in.'
  const record = { id, createdAt: new Date().toISOString(), package: pkg.name, price: pkg.price, management, mode: pay ? 'pay' : 'call', checkout: Boolean(checkoutUrl), ...f, logos }

  // 1. Keep a copy no matter what, so a lead is never lost to an email hiccup.
  let saved = false
  try {
    const name = `intakes/${id}-${safeFileName(f.business)}.json`
    if (blobEnabled) {
      await put(name, JSON.stringify(record, null, 2), { access: 'public', addRandomSuffix: true, contentType: 'application/json' })
      saved = true
    } else if (isDev) {
      await fs.mkdir(path.join(LOCAL_DIR, 'intakes'), { recursive: true })
      await fs.writeFile(path.join(LOCAL_DIR, name), JSON.stringify(record, null, 2))
      saved = true
    }
  } catch (err) {
    console.error(err)
  }

  // 2. Email it with the logo files attached.
  let emailed = false
  const to = process.env.ORDER_TO_EMAIL || SHOP.email
  const subject = `${pay ? (checkoutUrl ? 'Website checkout started' : 'Website order — invoice') : 'Website lead — call'} ${id} — ${f.business} — ${pkg.name} ${money(pkg.price)}`
  const rows = FIELDS.filter(([k]) => f[k]).map(([k, label]) => `<tr><td style="padding:6px 12px 6px 0;color:#666;vertical-align:top;white-space:nowrap">${label}</td><td style="padding:6px 0;white-space:pre-wrap">${esc(f[k])}</td></tr>`).join('')
  const html = `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;color:#111;max-width:640px">
    <h1 style="font-size:20px;margin:0 0 4px">${esc(pkg.name)} website — ${money(pkg.price)} + tax</h1>
    <p style="margin:0 0 12px;color:#666">${id}</p>
    <p style="background:#f4f4f2;padding:12px 14px"><b>${esc(status)}</b>${management ? `<br>Also interested in website management (${money(MANAGEMENT.price)}/month).` : ''}</p>
    <table style="border-collapse:collapse;font-size:14px">${rows}</table>
    <p style="font-size:14px">${logos.length ? `Logos: ${logos.map((l: { name: string; url: string; size: number }) => `<a href="${esc(l.url)}">${esc(l.name)}</a> (${fileSize(l.size)})`).join(', ')}` : 'No logo uploaded — ask for it on the call.'}</p>
    <p style="font-size:13px;color:#666">Reply to this email to reach ${esc(f.name)}.</p>
  </div>`
  try {
    if (emailConfigured()) {
      const attachments: { filename: string; content: string }[] = []
      for (const l of logos) {
        const data = await loadLogo(l.url)
        if (data) attachments.push({ filename: `${id}_${safeFileName(l.name)}`, content: data.toString('base64') })
      }
      const from = process.env.ORDER_FROM_EMAIL || 'Curated Department <onboarding@resend.dev>'
      await sendResend({ from, to: [to], reply_to: f.email, subject, html, attachments })
      emailed = true
    } else if (isDev) {
      await fs.mkdir(path.join(LOCAL_DIR, 'outbox'), { recursive: true })
      await fs.writeFile(path.join(LOCAL_DIR, 'outbox', `${id}.html`), `<h3>To: ${esc(to)}<br>Subject: ${esc(subject)}</h3>${html}`)
      emailed = true
    }
  } catch (err) {
    console.error(err)
  }

  if (!checkoutUrl && !saved && !emailed) {
    return NextResponse.json({ error: `We couldn’t send that. Please call or text ${SHOP.phone}.` }, { status: 502 })
  }
  return NextResponse.json({ ok: true, id, checkoutUrl, paid: Boolean(checkoutUrl) })
}
