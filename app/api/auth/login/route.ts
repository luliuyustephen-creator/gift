import { NextResponse } from 'next/server'
import {
  attachSessionCookie,
  emailOwner,
  isEmail,
  loadSession,
  migrateCards,
  normalizeEmail,
  saveSession,
} from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const email = normalizeEmail(typeof body?.email === 'string' ? body.email : '')

  if (!isEmail(email)) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
  }

  try {
    const { sessionId, isNew, state } = await loadSession()
    const ownerId = emailOwner(email)

    if (state.ownerId.startsWith('anon:')) {
      await migrateCards(state.ownerId, ownerId)
    }
    await saveSession(sessionId, { ownerId, email })

    const response = NextResponse.json({ email })
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error('POST /api/auth/login failed', err)
    return NextResponse.json({ error: 'Failed to sign in' }, { status: 500 })
  }
}
