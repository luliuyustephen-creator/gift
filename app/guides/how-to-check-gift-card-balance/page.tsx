import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/app/json-ld'
import { breadcrumbJsonLd, faqJsonLd } from '../structured-data'

export const metadata: Metadata = {
  title: 'How to check a gift card balance',
  description:
    'Check any gift card balance in a few minutes: what details you need, where to look online, and what to do when the card has no balance checker.',
  alternates: { canonical: '/guides/how-to-check-gift-card-balance' },
  openGraph: {
    type: 'article',
    title: 'How to check a gift card balance',
    description:
      'What you need to look up a gift card balance, the three usual ways to do it, and what to do when a card shows a balance you did not expect.',
    url: '/guides/how-to-check-gift-card-balance',
  },
}

const faqs = [
  {
    q: 'Can I check a gift card balance without the card?',
    a: 'Not usually. Balance checkers ask for the card number, and many also ask for the PIN or access code printed on the back. Without those numbers there is no reliable way to look up a balance.',
  },
  {
    q: 'Why does my gift card show a balance of zero?',
    a: 'The most common reasons are that the card was never activated at the till, that the balance was spent online, or that an inactivity fee has been applied. Keep the receipt and contact the issuer before assuming the money is gone.',
  },
  {
    q: 'How often should I check gift card balances?',
    a: 'Once when the card arrives, and again before you plan to use it. The balance you were told at purchase can go stale fast if the card was bought from a third party or came as a promotional offer.',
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
              {
                name: 'How to check a gift card balance',
                path: '/guides/how-to-check-gift-card-balance',
              },
            ])}
          />
          <JsonLd data={faqJsonLd(faqs)} />

          <p className="eyebrow">Guide</p>
          <h1>How to check a gift card balance</h1>
          <p>
            A gift card balance is only useful if you know what it is. Cards get topped up, spent in
            parts, or handed on to someone else, and the number printed on the receipt is rarely the
            number that is left months later. Checking a balance takes about two minutes once you know
            where to look.
          </p>

          <h2>What you need before you start</h2>
          <ul>
            <li>The card itself, or a photo of the front and back.</li>
            <li>
              The card number — not the order number, and not the barcode. It is usually 12 to 19
              digits.
            </li>
            <li>
              The PIN or access code, if the card has one. It is often a short number hidden under a
              scratch-off panel on the back.
            </li>
            <li>The receipt or order confirmation, in case the balance is wrong and you have to argue
              your case.</li>
          </ul>

          <h2>The three usual ways to check a balance</h2>
          <p>
            <strong>Online.</strong> Most issuers publish a balance checker on their own site, usually
            under a menu item called gift cards, check balance, or customer service. Enter the card
            number and PIN and the remaining balance appears immediately.
          </p>
          <p>
            <strong>By phone.</strong> The back of nearly every card carries a customer service number
            and a website. Automated lines can read out a balance with the card number alone, though
            some will transfer you to a person after the recording.
          </p>
          <p>
            <strong>In store.</strong> Any till that sells the cards can usually look the balance up
            for you, which is the practical option for small local retailers that have no online
            checker at all.
          </p>

          <h2>Checking balances for common card types</h2>
          <p>
            Balance checking works a little differently depending on who issued the card:
          </p>
          <ul>
            <li>
              <strong>Store cards</strong> (a specific retailer) — check on the retailer’s own site or
              app. Once added to an account, the balance usually stays visible without re-entering the
              number each time.
            </li>
            <li>
              <strong>Prepaid Visa, Mastercard or Amex cards</strong> — the card is issued by a bank
              rather than a shop, and the balance checker is on the site printed on the back of the
              card. These often show a fee schedule alongside the balance.
            </li>
            <li>
              <strong>E-gift cards</strong> — the balance normally appears in the account that redeemed
              the code, or at the same checker used for physical cards.
            </li>
            <li>
              <strong>Promotional vouchers</strong> — these usually have no balance to check, only an
              expiry date and a minimum spend, and they often cannot be combined with other offers.
            </li>
          </ul>

          <h2>When the balance is not what you expected</h2>
          <p>
            If the card reads zero or lower than you were told, work through this order: confirm the
            card was activated at the point of sale, check whether anyone else has the card number, and
            look at the issuer’s fee schedule for inactivity charges. Then contact the issuer with the
            receipt. If you bought the card from a third-party reseller, the issuer will usually point
            you back at the reseller, which is why buying from unauthorised sellers carries real risk.
          </p>

          <h2>Check balances and expiry dates together</h2>
          <p>
            A balance is only half the story. A card with $80 left is worth nothing after its expiry
            date, and the expiry date is easy to forget once the card goes into a wallet or a drawer.
            Record the balance and the date together the day the card arrives, then check the list
            before you go shopping rather than after.
          </p>
          <p>
            CardExpira keeps that list in one place, sorts it by the nearest expiry date, and emails
            you before a balance is about to lapse. Balances are stored as numbers, so you can update
            them after a partial spend without losing the original date.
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
