import type { MetadataRoute } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: '/', priority: 1 },
    { path: '/guides', priority: 0.7 },
    { path: '/guides/do-gift-cards-expire', priority: 0.8 },
    { path: '/guides/how-to-check-gift-card-balance', priority: 0.8 },
    { path: '/guides/expired-gift-card-what-to-do', priority: 0.8 },
    { path: '/guides/gift-card-expiry-laws-by-state', priority: 0.8 },
  ]

  return pages.map(page => ({
    url: `${siteUrl}${page.path}`,
    lastModified: new Date(),
    priority: page.priority,
  }))
}
