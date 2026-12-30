import './globals.css'
import { Inter } from 'next/font/google'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Gift Card Manager – Never lose a gift card again',
  description: 'Add your gift cards, track balances and expiry dates, and never let a cent go to waste.',
  icons: { icon: '/favicon.svg' },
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
        <a href="/" className="nav-brand" aria-label="Gift Card Manager">
          <img src="/images/logo/gifto-wordmark-plum.svg" alt="Gifto" width={78} height={26} />
          <span className="brand-divider" aria-hidden="true"></span>
          <span className="brand-sub">Manager</span>
        </a>
        <ul className="nav-links">
          <li><a href="#cards">My cards</a></li>
          <li><a href="#add">Add a card</a></li>
        </ul>
        <div className="nav-right">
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
            <img src="/images/logo/gifto-wordmark-cream.svg" alt="Gifto" width={78} height={26} />
            <span className="brand-divider" aria-hidden="true"></span>
            <span className="brand-sub">Manager</span>
          </div>
          <div className="footer-links">
            <a href="#cards">My cards</a>
            <a href="#add">Add a card</a>
          </div>
          <span className="footer-copy">© 2026 Gift Card Manager. All rights reserved.</span>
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
        <Header />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  )
}
