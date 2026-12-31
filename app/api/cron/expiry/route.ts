import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { cardsKey, type GiftCard } from '@/lib/gift-card'
import { FROM_ADDRESS, emailConfigured, sendEmail } from '@/lib/email'
import {
  STAGES,
  claimNotice,
  isOptedIn,
  ownerEmail,
  parseMember,
  releaseNotice,
  unsubscribeToken,
  T3_MIN_BALANCE,
  type StageId,
} from '@/lib/notifications'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

const INDEX_KEY = 'expiry:index'
const DAY_SECONDS = 86_400

function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'https://fishly.cc'
}

function dayStart(daysFromNow: number): number {
  const base = new Date()
  base.setUTCHours(0, 0, 0, 0)
  return Math.floor(base.getTime() / 1000) + daysFromNow * DAY_SECONDS
}

function formatAmount(balance: number): string {
  return `$${balance.toFixed(2)}`
}

const TIMING: Record<StageId, string> = {
  t7: 'in 7 days',
  t3: 'in 3 days',
  t1: 'tomorrow',
}

const INTRO: Record<StageId, string> = {
  t7: 'These are coming up for expiry, so there is still time to spend them:',
  t3: 'Three days left — worth planning how to spend these:',
  t1: 'Use these before the balance is gone:',
}

function buildEmail(cards: GiftCard[], stage: StageId, unsubscribeUrl: string) {
  const count = cards.length
  const timing = TIMING[stage]
  const subject =
    count === 1
      ? `${cards[0].name} expires ${timing}`
      : `${count} gift cards expire ${timing}`

  const rows = cards.map(card => `${card.name} — ${formatAmount(card.balance)} — expires ${card.expiry}`)
  const intro = INTRO[stage]

  const text = [
    intro,
    '',
    ...rows.map(row => `• ${row}`),
    '',
    'Open your cards: ' + `${siteUrl()}/#cards`,
    '',
    'You are receiving this because expiry reminders are enabled on your account.',
    'Turn them off: ' + unsubscribeUrl,
  ].join('\n')

  const html = [
    '<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#fbf9ee;padding:32px">',
    '<div style="max-width:520px;margin:0 auto;background:#fff;border-radius:16px;padding:32px">',
    '<p style="margin:0 0 8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8a6b7d">CardExpira</p>',
    `<h1 style="margin:0 0 12px;font-size:22px;color:#2a0820">${escapeHtml(subject)}</h1>`,
    `<p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#5c4a55">${intro}</p>`,
    '<ul style="margin:0 0 24px;padding:0 0 0 18px;font-size:14px;line-height:1.9;color:#2a0820">',
    ...cards.map(
      card =>
        `<li><strong>${escapeHtml(card.name)}</strong> — ${formatAmount(card.balance)} — expires ${card.expiry}</li>`
    ),
    '</ul>',
    `<p style="margin:0 0 24px"><a href="${siteUrl()}/#cards" style="display:inline-block;background:#ee3569;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600;font-size:14px">Open my cards</a></p>`,
    '<p style="margin:0;font-size:12px;line-height:1.6;color:#8a7d86">',
    'You are receiving this because expiry reminders are enabled on your account. ',
    `<a href="${unsubscribeUrl}" style="color:#8a6b7d">Turn them off</a>.`,
    '</p>',
    '</div></div>',
  ].join('')

  return { subject, text, html }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Schedules (and the older Cron Jobs) mark their own invocations with a header,
 * so the route stays closed to anonymous callers when CRON_SECRET is unset.
 */
function fromVercelScheduler(request: Request): boolean {
  return Boolean(
    request.headers.get('x-vercel-cron-schedule') || request.headers.get('x-vercel-cron')
  )
}

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret) {
    if (request.headers.get('authorization') !== `Bearer ${secret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
  } else if (process.env.NODE_ENV === 'production' && !fromVercelScheduler(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!emailConfigured()) {
    return NextResponse.json({ skipped: true, reason: 'RESEND_API_KEY is not configured' })
  }

  try {
    const redis = await getRedis()
    const summary: { stage: StageId; cards: number; sent: boolean }[] = []

    for (const stage of STAGES) {
      const from = dayStart(stage.days)
      const to = from + DAY_SECONDS - 1
      const members = await redis.zRangeByScore(INDEX_KEY, from, to)

      const grouped = new Map<string, { email: string; cards: GiftCard[] }>()

      for (const entry of members) {
        const parsed = parseMember(entry)
        if (!parsed) {
          await redis.zRem(INDEX_KEY, entry)
          continue
        }

        const raw = await redis.hGet(cardsKey(parsed.ownerId), parsed.cardId)
        if (!raw) {
          await redis.zRem(INDEX_KEY, entry)
          continue
        }

        const card = JSON.parse(raw) as GiftCard
        if (card.balance < 1) continue
        if (card.muted) continue
        if (stage.id === 't3' && card.balance < T3_MIN_BALANCE) continue
        if (!(await isOptedIn(parsed.ownerId))) continue

        const email = await ownerEmail(parsed.ownerId)
        if (!email) continue
        if (!(await claimNotice(parsed.ownerId, parsed.cardId, stage.id))) continue

        const bucket = grouped.get(parsed.ownerId) ?? { email, cards: [] }
        bucket.cards.push(card)
        grouped.set(parsed.ownerId, bucket)
      }

      for (const [ownerId, bucket] of Array.from(grouped)) {
        const token = await unsubscribeToken(ownerId)
        const unsubscribeUrl = `${siteUrl()}/api/notifications/unsubscribe?token=${token}`
        const { error } = await sendEmail({
          from: FROM_ADDRESS,
          to: bucket.email,
          ...buildEmail(bucket.cards, stage.id, unsubscribeUrl),
        })

        if (error) {
          console.error('[cron] expiry reminder failed', error)
          for (const card of bucket.cards) {
            await releaseNotice(ownerId, card.id, stage.id)
          }
          summary.push({ stage: stage.id, cards: bucket.cards.length, sent: false })
        } else {
          summary.push({ stage: stage.id, cards: bucket.cards.length, sent: true })
        }
      }
    }

    return NextResponse.json({ ok: true, summary })
  } catch (err) {
    console.error('GET /api/cron/expiry failed', err)
    return NextResponse.json({ error: 'Expiry sweep failed' }, { status: 500 })
  }
}
