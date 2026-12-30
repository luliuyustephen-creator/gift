import { randomInt } from 'crypto'
import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { isEmail, normalizeEmail, verificationKey } from '@/lib/session'

export const dynamic = 'force-dynamic'

const CODE_TTL_SECONDS = 600
const COOLDOWN_SECONDS = 60
const DAILY_LIMIT = 10

const apiKey = process.env.RESEND_API_KEY
const fromAddress = process.env.AUTH_EMAIL_FROM ?? 'CardExpira <no-reply@fishly.cc>'

function dailyKey(email: string): string {
  return `verify-daily:${email}:${new Date().toISOString().slice(0, 10)}`
}

type EmailPayload = { from: string; to: string; subject: string; text: string; html: string }

async function sendWithResend(payload: EmailPayload): Promise<{ error?: string }> {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    return { error: `${res.status} ${await res.text().catch(() => '')}`.trim() }
  }
  return {}
}

function codeEmail(code: string) {
  return {
    subject: `Your CardExpira code: ${code}`,
    text: [
      `Your sign-in code is ${code}.`,
      '',
      'It expires in 10 minutes. If you did not request it, you can ignore this email.',
      '',
      '— CardExpira',
    ].join('\n'),
    html: [
      '<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#fbf9ee;padding:32px">',
      '<div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;padding:32px">',
      '<p style="margin:0 0 8px;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#8a6b7d">CardExpira</p>',
      '<h1 style="margin:0 0 16px;font-size:22px;color:#2a0820">Your sign-in code</h1>',
      `<p style="margin:0 0 24px;font-size:34px;font-weight:700;letter-spacing:.18em;color:#4a0f35">${code}</p>`,
      '<p style="margin:0;font-size:14px;line-height:1.6;color:#5c4a55">',
      'The code expires in 10 minutes. If you did not request it, you can safely ignore this email.',
      '</p>',
      '</div></div>',
    ].join(''),
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const email = normalizeEmail(typeof body?.email === 'string' ? body.email : '')

  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  try {
    const redis = await getRedis()

    const cooldown = await redis.set(`verify-cooldown:${email}`, '1', {
      NX: true,
      EX: COOLDOWN_SECONDS,
    })
    if (cooldown === null) {
      return NextResponse.json(
        { error: 'Please wait a minute before requesting another code.' },
        { status: 429 }
      )
    }

    const daily = dailyKey(email)
    const sentToday = await redis.incr(daily)
    if (sentToday === 1) await redis.expire(daily, 86_400)
    if (sentToday > DAILY_LIMIT) {
      return NextResponse.json(
        { error: 'Too many codes requested today. Please try again tomorrow.' },
        { status: 429 }
      )
    }

    const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
    const key = verificationKey(email)
    await redis.hSet(key, { code, attempts: 0 })
    await redis.expire(key, CODE_TTL_SECONDS)

    if (!apiKey) {
      console.log(`[auth] RESEND_API_KEY is not set — code for ${email}: ${code}`)
      return NextResponse.json({ sent: true, devCode: code })
    }

    const { error: sendError } = await sendWithResend({
      from: fromAddress,
      to: email,
      ...codeEmail(code),
    })

    if (sendError) {
      console.error('[auth] resend rejected the message', sendError)
      return NextResponse.json(
        { error: 'We could not send the email. Please try again in a moment.' },
        { status: 502 }
      )
    }

    return NextResponse.json({ sent: true })
  } catch (err) {
    console.error('POST /api/auth/start failed', err)
    return NextResponse.json({ error: 'Failed to send the verification code' }, { status: 500 })
  }
}
