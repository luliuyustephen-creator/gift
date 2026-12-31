#!/usr/bin/env node
/**
 * Pushes URLs to Bing and Yandex through IndexNow.
 *
 *   npm run indexnow                                  # default pages
 *   npm run indexnow -- https://fishly.cc/some-page   # explicit pages
 *
 * The key must stay in sync with public/<key>.txt, which IndexNow fetches to
 * prove we control the host.
 */
const HOST = 'fishly.cc'
const KEY = 'e5a2b2cc36b0f9a63219b07e1e628599'
const ENDPOINT = 'https://api.indexnow.org/indexnow'

const DEFAULT_URLS = [
  `https://${HOST}/`,
  `https://${HOST}/guides`,
  `https://${HOST}/guides/do-gift-cards-expire`,
  `https://${HOST}/guides/how-to-check-gift-card-balance`,
  `https://${HOST}/guides/expired-gift-card-what-to-do`,
  `https://${HOST}/guides/gift-card-expiry-laws-by-state`,
]

const urls = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_URLS

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: `https://${HOST}/${KEY}.txt`,
  urlList: urls,
}

const response = await fetch(ENDPOINT, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
})

console.log(`IndexNow responded ${response.status} ${response.statusText}`)
if (response.status !== 200 && response.status !== 202) {
  console.error(await response.text())
  process.exit(1)
}

console.log(`Submitted ${urls.length} URL(s):`)
for (const url of urls) console.log(`  ${url}`)
