import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/app/json-ld'
import { breadcrumbJsonLd, faqJsonLd } from '../structured-data'

export const metadata: Metadata = {
  title: 'Do gift cards expire? US and EU rules explained',
  description:
    'Do gift cards expire, and what happens to the money left on them? A plain-English guide to US and EU gift card expiry rules and store policies.',
  alternates: { canonical: '/guides/do-gift-cards-expire' },
  openGraph: {
    type: 'article',
    title: 'Do gift cards expire? US and EU rules explained',
    description:
      'A plain-English guide to gift card expiry rules in the US and EU, what happens to the remaining balance, and how to avoid losing it.',
    url: '/guides/do-gift-cards-expire',
  },
}

const faqs = [
  {
    q: 'Do gift cards expire in the US?',
    a: 'Federal rules require gift card funds to stay available for at least five years from purchase or last load. Retailers may still print a shorter date on promotional cards, rebate cards and loyalty vouchers, which fall outside those rules.',
  },
  {
    q: 'Can a store refuse an expired gift card?',
    a: 'If the card expired before the legal minimum period, the store is generally still obliged to honour the balance. If it expired after that period, reactivation is up to the issuer and usually handled as a goodwill decision.',
  },
  {
    q: 'Do e-gift cards expire at the same time as plastic cards?',
    a: 'They follow the same rules in most jurisdictions. What differs is the delivery: e-gift cards arrive by email, so the expiry date is easy to miss unless it is recorded somewhere you check regularly.',
  },
]

export default function Page() {
  return (
    <section className="section">
      <div className="container">
        <article className="guide">
          <JsonLd
            data={breadcrumbJsonLd([
              { name: 'Home', path: '/' },
              { name: 'Guides', path: '/guides' },
              { name: 'Do gift cards expire?', path: '/guides/do-gift-cards-expire' },
            ])}
          />
          <JsonLd data={faqJsonLd(faqs)} />
          <p className="eyebrow">Guide</p>
          <h1>Do gift cards expire?</h1>
          <p>
            Short answer: usually yes, but the rules depend on where you live and who issued the card.
            The money on a gift card rarely disappears on the same day it is bought, and in some places
            it cannot legally expire at all for several years. Here is what actually applies, and what to
            do before a balance is lost.
          </p>

          <h2>What US law says about gift card expiry</h2>
          <p>
            Under the federal CARD Act, gift card funds must generally stay available for at least five
            years from the date the card was purchased or last loaded. Dormancy or inactivity fees are
            heavily restricted: they can only apply after twelve months without activity, and only once
            per month. Promotional cards, rebate cards and loyalty vouchers are usually exempt, which is
            why they often expire in 30 to 90 days.
          </p>

          <h2>What EU and UK rules say</h2>
          <p>
            In the UK and most of the EU there is no single statutory minimum validity period for gift
            cards. Retailers set their own expiry date, typically between 12 and 24 months, and they must
            state it clearly at the point of sale. Vouchers are treated differently from gift cards in
            several countries, so a promotional voucher can expire much sooner than a paid gift card.
          </p>

          <h2>What happens to the balance when a card expires</h2>
          <p>
            In most cases the remaining balance stays with the issuer and is written off as unused
            revenue. Some jurisdictions go further: California, for example, requires small leftover
            balances on gift cards to be redeemable in cash on request. A few retailers will reactivate
            an expired card or reissue the balance if you contact support, but that is a goodwill
            decision rather than a right.
          </p>

          <h2>Store policies worth checking</h2>
          <ul>
            <li>Whether the expiry date counts from purchase, from activation, or from the last top-up.</li>
            <li>Whether the card is a gift card or a promotional voucher (very different rules).</li>
            <li>Whether partial balances can still be spent after the printed date.</li>
            <li>Whether the card has inactivity fees that quietly reduce the balance.</li>
          </ul>

          <h2>How to stop a gift card from expiring unused</h2>
          <p>
            The expensive mistake is not that cards expire, it is that nobody notices. Record every card
            the day you receive it, keep the expiry date next to the balance, and look at the list before
            you go shopping rather than after. CardExpira keeps that list online, sorts it by the nearest
            expiry date, and flags cards that are about to lapse so the balance gets used first.
          </p>

          <h2>Common questions</h2>
          <div className="faq">
            {faqs.map(item => (
              <details key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>

          <p>
            <Link href="/#add" className="btn btn-primary">Add your first card</Link>
          </p>

          <p>
            <Link href="/guides" className="btn btn-ghost">More gift card guides</Link>
          </p>
        </article>
      </div>
    </section>
  )
}
