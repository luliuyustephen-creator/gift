import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/app/json-ld'
import { breadcrumbJsonLd, faqJsonLd } from '../structured-data'

export const metadata: Metadata = {
  title: 'Gift card expiry laws: federal and state rules',
  description:
    'How long gift cards must stay valid in the US, which states add their own rules, and where inactivity fees are allowed.',
  alternates: { canonical: '/guides/gift-card-expiry-laws-by-state' },
  openGraph: {
    type: 'article',
    title: 'Gift card expiry laws: federal and state rules',
    description:
      'The five-year federal floor, the cards it does not cover, and the state rules that can extend a gift card balance well past the printed date.',
    url: '/guides/gift-card-expiry-laws-by-state',
  },
}

const faqs = [
  {
    q: 'Can a store card legally expire in five years?',
    a: 'Under federal rules the funds must stay available for at least five years from purchase or last load, so a date shorter than that is generally not enforceable. A few states require longer periods, and some do not allow expiry dates on gift cards at all.',
  },
  {
    q: 'Are inactivity fees on gift cards legal?',
    a: 'Federally they are allowed only after twelve months without activity, at most once per month, and only when the fee was clearly disclosed. Several states ban them outright, which means a fee that is legal nationally may still be prohibited where you live.',
  },
  {
    q: 'Do promotional gift cards follow the same rules?',
    a: 'No. Cards issued for loyalty, reward or promotional purposes are usually exempt from the federal minimum, which is why they often carry 30, 60 or 90 day expiry dates.',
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
                name: 'Gift card expiry laws',
                path: '/guides/gift-card-expiry-laws-by-state',
              },
            ])}
          />
          <JsonLd data={faqJsonLd(faqs)} />

          <p className="eyebrow">Guide</p>
          <h1>Gift card expiry laws in the US</h1>
          <p>
            Gift card expiry is governed by two layers of rules: a federal floor that applies
            everywhere in the United States, and state laws that can be stricter. Knowing which layer
            covers your card tells you whether the date printed on it is actually enforceable.
          </p>
          <p>
            This is general information rather than legal advice, and the rules change. For a specific
            card, check with your state attorney general’s office or consumer protection agency.
          </p>

          <h2>The federal baseline: five years</h2>
          <p>
            The Credit Card Accountability Responsibility and Disclosure Act — usually shortened to the
            CARD Act — set national rules for gift certificates, store gift cards and general-use
            prepaid cards. The two pieces that matter most:
          </p>
          <ul>
            <li>
              <strong>At least five years.</strong> Funds must remain available for a minimum of five
              years from the date the card was purchased, or from the date it was last loaded with
              value.
            </li>
            <li>
              <strong>Dormancy fees are restricted.</strong> An inactivity fee may only apply after
              twelve months without activity, no more than once per month, and only if the fee was
              clearly disclosed when the card was bought.
            </li>
          </ul>

          <h2>What the federal rules do not cover</h2>
          <p>
            Several categories are exempt, and they are exactly the cards people lose money on:
          </p>
          <ul>
            <li>Loyalty, award and promotional cards, including rebate cards.</li>
            <li>Cards issued for less than their face value as part of a promotion.</li>
            <li>Cards given away free, rather than sold.</li>
          </ul>
          <p>
            That is why a $50 store gift card and a $50 promotional voucher can carry completely
            different expiry dates even when they came from the same retailer.
          </p>

          <h2>When state law goes further</h2>
          <p>
            States can be stricter than the federal minimum, and several are:
          </p>
          <ul>
            <li>
              <strong>California</strong> generally prohibits expiry dates on gift certificates sold to
              consumers, and bans service fees on them. It also requires small remaining balances to be
              redeemable in cash on request.
            </li>
            <li>
              <strong>New Jersey</strong> restricts expiry dates on gift cards and treats unredeemed
              balances as unclaimed property, which gives cardholders a route to recover the money.
            </li>
            <li>
              <strong>Massachusetts</strong> sets a long minimum validity period for gift certificates
              and limits when they can be treated as abandoned.
            </li>
          </ul>
          <p>
            Other states fall in between: some allow expiry dates but ban inactivity fees, some require
            the date to be disclosed in a particular way, and the details are updated more often than
            most guides admit. If an amount is large enough to matter, check the current rule for your
            state rather than relying on a summary.
          </p>

          <h2>What happens to the balance after expiry</h2>
          <p>
            Two different things can happen to an unredeemed balance. It can be kept by the issuer as
            breakage revenue, or it can become unclaimed property that the issuer must eventually remit
            to the state. Which one applies depends on state law and on how long the balance has been
            dormant.
          </p>
          <p>
            That second path is worth remembering: if a card expired with real money on it, search your
            state unclaimed property database before writing it off. A card that is worthless to the
            retailer is sometimes still claimable by you.
          </p>

          <h2>A practical checklist</h2>
          <ul>
            <li>Check whether the card is a gift card or a promotional voucher — the rules differ.</li>
            <li>Compare the printed date with the five-year federal floor.</li>
            <li>Look for inactivity fees on the balance history, not just the balance.</li>
            <li>Check your state’s rule if the amount is more than a coffee.</li>
            <li>Search unclaimed property records if the card expired with a balance.</li>
          </ul>

          <h2>Staying ahead of the date</h2>
          <p>
            Legal protections are a safety net, not a plan. The simplest way to keep gift card money is
            to know the dates: record each card when it arrives, watch the ones closest to expiry, and
            spend those first.
          </p>
          <p>
            CardExpira tracks balances and expiry dates together and sends an email a week, three days
            and a day before a card lapses, so a legal argument is never the thing that saves the
            balance.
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
