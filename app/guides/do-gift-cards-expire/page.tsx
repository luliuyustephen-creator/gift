import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Do gift cards expire? US and EU rules explained',
  description:
    'Do gift cards expire, and what happens to the money left on them? A plain-English guide to US and EU gift card expiry rules, store policies, and how to stop a balance from going to waste.',
  alternates: { canonical: '/guides/do-gift-cards-expire' },
  openGraph: {
    type: 'article',
    title: 'Do gift cards expire? US and EU rules explained',
    description:
      'A plain-English guide to gift card expiry rules in the US and EU, what happens to the remaining balance, and how to avoid losing it.',
    url: '/guides/do-gift-cards-expire',
  },
}

export default function Page() {
  return (
    <section className="section">
      <div className="container">
        <article className="guide">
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
