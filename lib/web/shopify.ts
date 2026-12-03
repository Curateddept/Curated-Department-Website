import { webPackages } from '@/lib/shop/catalog'

/** The Shopify variant to check out with, if the package exists in Shopify (server-side only). */
export function shopifyVariant(handle: string) {
  const v = webPackages.find((x) => x.handle === handle)?.variants[0]
  return v ? { id: v.id, price: v.price } : null
}
