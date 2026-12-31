import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/app/json-ld'
import { breadcrumbJsonLd, faqJsonLd } from '../structured-data'

export const metadata: Metadata = {
  title: 'Expired gift card? What you can still do',
  description:
    'An expired gift card is not always a dead end. What to check first, who to ask, and which rules can still get the remaining balance back.',
  alternates: { canonical: '/guides/expired-gift-card-what-to-do' },
  openGraph: {
    type: 'article',
    title: 'Expired gift card? What you can still do',
    description:
      'How to tell whether a gift card has really expired, how to ask the issuer to reinstate it, and where the law may still be on your side.',
    url: '/guides/expired-gift-card-what-to-do',
  },
}

const faqs = [
  {
    q: 'Can I still use a gift card after the expiry date?',
    a: 'Sometimes. If the printed date is earlier than the legal minimum period where you live, the balance usually still has to be honoured. If it expired afterwards, the issuer decides — many will reactivate a card as a goodwill gesture, especially for a first request.',
  },
  {
    q: 'Is the balance gone forever when a card expires?',
    a: 'Not necessarily. Unused balances sometimes become unclaimed property held by the state rather than pure profit for the retailer, and several states let you claim that money. It is worth searching your state unclaimed property database before writing the card off.',
  },
  {
    q: 'Do I need a receipt to get an expired card reinstated?',
    a: 'A receipt makes it much easier. Without one, issuers still often accept the card number, so call before assuming the answer is no.',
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
                name: 'Expired gift card? What you can still do',
                path: '/guides/expired-gift-card-what-to-do',
              },
            ])}
          />
          <JsonLd data={faqJsonLd(faqs)} />

          <p className="eyebrow">Guide</p>
          <h1>What to do with an expired gift card</h1>
          <p>
            Finding an expired gift card in a drawer is a specific kind of frustration: the money was
            yours, the date was printed in tiny type, and now a website says the balance is zero. Before
            you throw the card away, work through the steps below — a fair number of expired cards can
            still be made usable.
          </p>

          <h2>First, confirm what actually expired</h2>
          <p>
            Cards carry two different kinds of date, and they do not mean the same thing:
          </p>
          <ul>
            <li>
              <strong>Expiry date</strong> — after this date the balance can no longer be spent.
            </li>
            <li>
              <strong>Dormancy clock</strong> — the card is still valid, but after a long period
              without use the issuer may start applying a monthly fee that eats into the balance.
            </li>
          </ul>
          <p>
            Plenty of cards that look expired are only dormant. If the balance checker still shows
            money on the card, spend it now rather than later; the balance is real until it is not.
          </p>

          <h2>Contact the issuer before giving up</h2>
          <p>
            Call the number on the back of the card or open a support chat, and ask a specific
            question: can the remaining balance be reissued onto a new card? Many retailers will do this
            once as a goodwill gesture, particularly when the card expired recently or the balance is
            large. Have the card number, the original receipt if you still have it, and the amount you
            believe is on the card ready before you call.
          </p>
          <p>
            Be polite but persistent. The first person you speak to may not have the authority to
            approve anything, so ask to escalate rather than accepting a flat no.
          </p>

          <h2>Know what the law requires</h2>
          <p>
            In the United States, federal rules require gift card funds to remain available for at
            least five years from purchase or last load. If a card was printed with a shorter date and
            has already expired, the issuer may still be required to honour it — that is the strongest
            argument you have, so lead with it rather than asking for a favour.
          </p>
          <p>
            Promotional cards, rebate cards and loyalty vouchers sit outside those rules and commonly
            do expire in 30 to 90 days. There is usually nothing to recover there, though it costs
            nothing to ask.
          </p>
          <p>
            Some states add their own protections on top of the federal floor, including bans on
            expiry dates or on inactivity fees, and rules that let you redeem small leftover balances
            in cash. <Link href="/guides/gift-card-expiry-laws-by-state">The state rules guide</Link>{' '}
            covers what those look like.
          </p>

          <h2>Check unclaimed property databases</h2>
          <p>
            When a card genuinely expires with money on it, the balance is not always kept by the
            retailer. In many states unredeemed gift card balances count as unclaimed property and must
            eventually be handed to the state, where the owner can claim it back. Search your state’s
            unclaimed property site using your name — it takes a few minutes and occasionally turns up
            money from cards you had forgotten about entirely.
          </p>

          <h2>What not to do</h2>
          <ul>
            <li>
              Do not pay an upfront fee to a “gift card recovery” service. Legitimate recovery is
              either free or handled directly by the issuer.
            </li>
            <li>
              Do not post a photo of the card number online asking for help. Anyone who sees it can
              spend the balance.
            </li>
            <li>
              Do not assume the card is worthless because one customer service agent said so. Ask
              again, or ask in writing.
            </li>
          </ul>

          <h2>Make sure it does not happen again</h2>
          <p>
            Cards expire unused because nobody is watching the clock, not because the date is a
            secret. Write the expiry date down the day the card arrives, keep it next to the balance,
            and put the list somewhere you will see it before a shopping trip.
          </p>
          <p>
            CardExpira does exactly that: it sorts cards by the nearest expiry date, flags the ones
            about to lapse, and emails you a week, three days and a day before the date arrives, so the
            balance gets spent while it is still worth something.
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
