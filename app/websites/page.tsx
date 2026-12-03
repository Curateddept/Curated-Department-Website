import Header from '@/components/Header'
import Footer from '@/components/Footer'
import WebsitesPage from '@/components/web/WebsitesPage'
import { PACKAGES } from '@/lib/web/packages'
import { shopifyVariant } from '@/lib/web/shopify'

export const metadata = {
  title: 'Website Design — Live in 7 Days, from $599 | Curated Department',
  description: 'Shopify stores and info sites for brands, local businesses and creators. Starter websites from $599 + tax, live in 7 business days. You own the site.',
  openGraph: { images: ['/websites/work/hattrk.jpg'] },
}

export default function Page() {
  // Packages with a matching Shopify product can be paid for online; the rest take the intake only.
  const payable = Object.fromEntries(PACKAGES.map((p) => [p.handle, Boolean(shopifyVariant(p.handle))]))
  return (
    <>
      <Header />
      <WebsitesPage payable={payable} />
      <Footer />
    </>
  )
}
