import { NextResponse } from 'next/server'
import { attachSessionCookie, loadSession } from '@/lib/session'
import { isOptedIn } from '@/lib/notifications'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { sessionId, isNew, state } = await loadSession()
    const notifyEnabled = state.email ? await isOptedIn(state.ownerId) : false

    const response = NextResponse.json({ email: state.email, notifyEnabled })
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error('GET /api/auth failed', err)
    return NextResponse.json({ error: 'Failed to load your account' }, { status: 500 })
  }
}
