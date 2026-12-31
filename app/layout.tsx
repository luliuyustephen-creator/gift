import './globals.css'
import { Inter } from 'next/font/google'
import type { Metadata } from 'next'
import Script from 'next/script'
import { SignInButton } from './sign-in-button'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

const siteDescription =
  'Track gift card balances and expiry dates in one place. Get an email before a card expires and never let a balance go to waste.'

const siteTitle = 'Gift Card Tracker – Balances & Expiry Reminders | CardExpira'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: siteTitle,
    template: '%s | CardExpira',
  },
  description: siteDescription,
  applicationName: 'CardExpira',
  alternates: { canonical: '/' },
  icons: { icon: '/favicon.svg' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: 'CardExpira',
    title: siteTitle,
    description: siteDescription,
    url: '/',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: siteDescription,
  },
  other: {
    'google-adsense-account': 'ca-pub-3238772719369319',
  },
}

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

function Header() {
  return (
    <div className="nav-wrap">
      <nav className="nav" aria-label="Primary">
        <a href="/" className="nav-brand" aria-label="CardExpira">
          <span className="brand-name">CardExpira</span>
        </a>
        <ul className="nav-links">
          <li><a href="#cards">My cards</a></li>
          <li><a href="#add">Add a card</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ul>
        <div className="nav-right">
          <SignInButton />
          <a href="#add" className="btn btn-primary btn-sm nav-cta">Add gift card</a>
        </div>
      </nav>
    </div>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-cta">
          <div>
            <h2>Never let another gift card expire on you</h2>
          </div>
          <a href="#add" className="btn btn-primary">Add your first card</a>
        </div>
        <div className="footer-bottom">
          <div className="footer-brand">
            <span className="brand-name">CardExpira</span>
          </div>
          <div className="footer-links">
            <a href="/guides">Guides</a>
            <a href="/guides/do-gift-cards-expire">Do gift cards expire?</a>
            <a href="#cards">My cards</a>
            <a href="#add">Add a card</a>
          </div>
          <span className="footer-copy">© 2026 CardExpira. All rights reserved.</span>
        </div>
      </div>
    </footer>
  )
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.variable}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              name: 'CardExpira',
              url: siteUrl,
              inLanguage: 'en',
              description: siteDescription,
            }),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'WebApplication',
              name: 'CardExpira',
              url: siteUrl,
              description: siteDescription,
              applicationCategory: 'FinanceApplication',
              operatingSystem: 'Any',
              browserRequirements: 'Requires JavaScript',
              offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            }),
          }}
        />
        <Header />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3238772719369319"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
