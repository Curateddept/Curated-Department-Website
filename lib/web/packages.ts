// Website design packages sold on /websites.
// Edit prices, features and timelines here. Checkout uses the Shopify product with the same handle
// (product type "Website Packages"); until that product exists the page takes the intake without payment.

/** Paste the booking link (Calendly, Google Calendar, etc.) here. Empty = "Book a call" goes to the contact page. */
export const BOOKING_URL = ''

export type WebPackage = {
  handle: string
  name: string
  tagline: string
  price: number
  days: number
  pages: string
  revisions: string
  products: string
  featured?: boolean
  pitch: string
  features: string[]
}

export const PACKAGES: WebPackage[] = [
  {
    handle: 'website-starter-package',
    name: 'Starter',
    tagline: 'The starter kit',
    price: 599,
    days: 7,
    pages: 'Up to 5 pages',
    revisions: '2 rounds of revisions',
    products: 'Up to 10 products',
    featured: true,
    pitch: 'The framework to grow on. Take your brand from social media to a real website — the perfect start for any business or brand you’re launching.',
    features: [
      'Mobile-first custom design',
      'Shopify store or info site — your call',
      'Instagram, TikTok and socials linked in',
      'Contact form straight to your inbox',
      'Domain connected + basic Google SEO',
      'Hosting $5/month · you own the site',
    ],
  },
  {
    handle: 'website-growth-package',
    name: 'Growth',
    tagline: 'Website + Instagram',
    price: 899,
    days: 10,
    pages: 'Up to 10 pages',
    revisions: '3 rounds of revisions',
    products: 'Up to 50 products',
    pitch: 'Everything in Starter, plus we brand your Instagram to match — so your site and your feed look like one business on day one.',
    features: [
      'Everything in Starter',
      'Instagram branding: profile photo, bio, highlight covers',
      '6 branded launch post templates',
      'Collections, filters and product search',
      'Email signup + welcome email',
      'Meta Pixel, Google Analytics + Google Business Profile',
    ],
  },
  {
    handle: 'website-full-build-package',
    name: 'Full Build',
    tagline: 'The full version',
    price: 1599,
    days: 15,
    pages: 'Up to 20 pages',
    revisions: '4 rounds of revisions',
    products: 'Up to 150 products',
    pitch: 'The full, in-depth build for brands ready to sell seriously online — a bigger catalog, custom sections and the automations that bring customers back.',
    features: [
      'Everything in Growth',
      'Fully custom sections — no cookie-cutter template',
      'Payments, shipping and tax set up',
      'Abandoned-cart + welcome email automations',
      'Booking, quote or custom forms + blog',
      '30 days of post-launch support + a training call',
    ],
  },
]

export const MANAGEMENT = {
  price: 350,
  features: [
    'Hosting included',
    'Up to 4 hours of edits and updates a month',
    'New products, sales banners and seasonal promos',
    'Speed, security and app checks',
    'Monthly traffic and sales report',
    'Priority support — text or call',
  ],
}

/** Rows for the side-by-side comparison table. */
export const COMPARE: { label: string; values: (string | boolean)[] }[] = [
  { label: 'Live in', values: PACKAGES.map((p) => `${p.days} business days`) },
  { label: 'Pages', values: PACKAGES.map((p) => p.pages.replace('Up to ', '')) },
  { label: 'Products (online stores)', values: PACKAGES.map((p) => p.products.replace('Up to ', '')) },
  { label: 'Revision rounds', values: PACKAGES.map((p) => p.revisions.split(' ')[0]) },
  { label: 'Mobile-first custom design', values: [true, true, true] },
  { label: 'Shopify or info site', values: [true, true, true] },
  { label: 'Socials linked + contact form', values: [true, true, true] },
  { label: 'You own the site', values: [true, true, true] },
  { label: 'Instagram branding', values: [false, true, true] },
  { label: 'Email signup + welcome email', values: [false, true, true] },
  { label: 'Meta Pixel + Analytics', values: [false, true, true] },
  { label: 'Payments, shipping + tax setup', values: [false, false, true] },
  { label: 'Email automations', values: [false, false, true] },
  { label: '30 days post-launch support', values: [false, false, true] },
]

export const WORK = [
  { name: 'HATTRK', kind: 'Shopify · Apparel brand', url: 'https://hattrk.com', img: 'hattrk' },
  { name: 'NO FEAR Motocross', kind: 'Shopify · Moto gear', url: 'https://www.nofearmotocross.com', img: 'nofear' },
  { name: 'Brenthel Trophy Truck School', kind: 'Bookings · Shopify checkout', url: 'https://brenthel-tts-test.netlify.app', img: 'brenthel-tts' },
  { name: 'Jam Up Motorsports', kind: 'Shopify · Powersports dealer', url: 'https://jamup-motorsports.netlify.app', img: 'jamup' },
  { name: 'Blem1nk', kind: 'E-com · Skincare brand', url: 'https://blemink-website.netlify.app', img: 'blemink' },
  { name: 'JC32', kind: 'Shopify · Athlete merch', url: 'https://jc32.com', img: 'jc32' },
  { name: 'That Ain’t Bad', kind: 'Shopify · Outdoor apparel', url: 'https://thataintbad.net', img: 'thataintbad' },
  { name: '2ONE Industries', kind: 'E-com · Custom MX gear', url: 'https://2one-industries.netlify.app', img: '2one' },
  { name: 'GL27 Racing', kind: 'Info site · Race team', url: 'https://gl27.com', img: 'gl27' },
  { name: 'Brenthel Industries', kind: 'Info site · Race fabrication', url: 'https://brenthelindustries.com', img: 'brenthel-industries' },
  { name: 'Desert Dental Anesthesia', kind: 'Info site · Patient forms', url: 'https://desert-dental.netlify.app', img: 'desert-dental' },
  { name: 'Benchmark Collective', kind: 'Info site · Production partner', url: 'https://benchmark-collective.netlify.app', img: 'benchmark' },
  { name: 'Edris Omar', kind: 'Info site · DJ bookings', url: 'https://edris-omar-site.netlify.app', img: 'edris-omar' },
]

export const getPackage = (handle: string) => PACKAGES.find((p) => p.handle === handle)

export const money = (n: number) => `$${n.toLocaleString('en-US')}`
