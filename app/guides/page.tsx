import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Gift card guides',
  description:
    'Plain-English guides to gift card expiry, balances and the rules that decide what happens to the money left on a card.',
  alternates: { canonical: '/guides' },
}

const guides = [
  {
    href: '/guides/do-gift-cards-expire',
    title: 'Do gift cards expire?',
    summary:
      'What US and EU rules actually say about expiry dates, and what happens to the balance when a card lapses.',
  },
  {
    href: '/guides/how-to-check-gift-card-balance',
    title: 'How to check a gift card balance',
    summary:
      'What you need to look up a balance, the three usual ways to do it, and what to do when the number looks wrong.',
  },
  {
    href: '/guides/expired-gift-card-what-to-do',
    title: 'What to do with an expired gift card',
    summary:
      'An expired card is not always a dead end — the steps worth taking before you write the balance off.',
  },
  {
    href: '/guides/gift-card-expiry-laws-by-state',
    title: 'Gift card expiry laws: federal and state rules',
    summary:
      'The five-year federal floor, the cards it does not cover, and the state rules that can extend it.',
  },
]

export default function Page() {
  return (
    <section className="section">
      <div className="container">
        <article className="guide">
          <p className="eyebrow">Guides</p>
          <h1>Gift card guides</h1>
          <p>
            Short, plain-English explainers on gift card expiry, balances and the rules that decide
            what happens to the money left on a card.
          </p>

          <ul>
            {guides.map(item => (
              <li key={item.href}>
                <Link href={item.href}>{item.title}</Link> — {item.summary}
              </li>
            ))}
          </ul>

          <p>
            <Link href="/#add" className="btn btn-primary">Add your first card</Link>
          </p>
          <p>
            <Link href="/" className="btn btn-ghost">Back to CardExpira</Link>
          </p>
        </article>
      </div>
    </section>
  )
}
