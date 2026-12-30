import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { rememberEmail } from '@/lib/notifications'
import {
  attachSessionCookie,
  emailOwner,
  isEmail,
  loadSession,
  migrateCards,
  normalizeEmail,
  saveSession,
  verificationKey,
} from '@/lib/session'

export const dynamic = 'force-dynamic'

const MAX_ATTEMPTS = 5

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const email = normalizeEmail(typeof body?.email === 'string' ? body.email : '')
  const code = typeof body?.code === 'string' ? body.code.trim() : ''

  if (!isEmail(email) || !/^\d{6}$/.test(code)) {
    return NextResponse.json({ error: 'Invalid email or verification code.' }, { status: 400 })
  }

  try {
    const redis = await getRedis()
    const key = verificationKey(email)
    const stored = await redis.hGetAll(key)

    if (!stored.code) {
      return NextResponse.json(
        { error: 'That code has expired. Please request a new one.' },
        { status: 400 }
      )
    }

    const attempts = Number(stored.attempts ?? 0) + 1
    if (attempts > MAX_ATTEMPTS) {
      await redis.del(key)
      return NextResponse.json(
        { error: 'Too many attempts. Please request a new code.' },
        { status: 429 }
      )
    }
    await redis.hIncrBy(key, 'attempts', 1)

    if (code !== stored.code) {
      return NextResponse.json({ error: 'That code is not correct.' }, { status: 400 })
    }

    const { sessionId, isNew, state } = await loadSession()
    const ownerId = emailOwner(email)

    await migrateCards(state.ownerId, ownerId)
    await rememberEmail(ownerId, email)
    await saveSession(sessionId, { ownerId, email })
    await redis.del(key)

    const response = NextResponse.json({ email })
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error('POST /api/auth/verify failed', err)
    return NextResponse.json({ error: 'Failed to verify the code' }, { status: 500 })
  }
}
