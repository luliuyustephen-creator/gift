import { NextResponse } from 'next/server'
import { anonOwner, attachSessionCookie, loadSession, saveSession } from '@/lib/session'

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    const { sessionId, isNew } = await loadSession()
    await saveSession(sessionId, { ownerId: anonOwner(sessionId), email: null })

    const response = NextResponse.json({ email: null })
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error('POST /api/auth/signout failed', err)
    return NextResponse.json({ error: 'Failed to sign out' }, { status: 500 })
  }
}
