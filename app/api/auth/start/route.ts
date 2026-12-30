import { randomInt } from 'crypto'
import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { isEmail, normalizeEmail, verificationKey } from '@/lib/session'

export const dynamic = 'force-dynamic'

const CODE_TTL_SECONDS = 600

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const email = normalizeEmail(typeof body?.email === 'string' ? body.email : '')

  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  try {
    const redis = await getRedis()
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
    const key = verificationKey(email)

    await redis.hSet(key, { code, attempts: 0 })
    await redis.expire(key, CODE_TTL_SECONDS)

    console.log(`[auth] verification code for ${email}: ${code}`)

    return NextResponse.json({
      sent: true,
      devCode: process.env.NODE_ENV === 'production' ? undefined : code,
    })
  } catch (err) {
    console.error('POST /api/auth/start failed', err)
    return NextResponse.json({ error: 'Failed to send the verification code' }, { status: 500 })
  }
}
