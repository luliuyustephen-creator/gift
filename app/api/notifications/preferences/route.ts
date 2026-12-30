import { NextResponse } from 'next/server'
import { attachSessionCookie, loadSession } from '@/lib/session'
import { isOptedIn, setOptIn } from '@/lib/notifications'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { state } = await loadSession()
    return NextResponse.json({
      email: state.email,
      enabled: state.email ? await isOptedIn(state.ownerId) : false,
    })
  } catch (err) {
    console.error('GET /api/notifications/preferences failed', err)
    return NextResponse.json({ error: 'Failed to load reminder settings' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const enabled = body?.enabled

  if (typeof enabled !== 'boolean') {
    return NextResponse.json({ error: 'Expected an "enabled" boolean.' }, { status: 400 })
  }

  try {
    const { sessionId, isNew, state } = await loadSession()

    if (!state.email) {
      return NextResponse.json(
        { error: 'Sign in with your email before turning on reminders.' },
        { status: 403 }
      )
    }

    await setOptIn(state.ownerId, enabled)

    const response = NextResponse.json({ email: state.email, enabled })
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error('POST /api/notifications/preferences failed', err)
    return NextResponse.json({ error: 'Failed to update reminder settings' }, { status: 500 })
  }
}
