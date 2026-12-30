import { NextResponse } from 'next/server'
import { ownerForToken, setOptIn } from '@/lib/notifications'

export const dynamic = 'force-dynamic'

function page(title: string, message: string, status: number) {
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} – CardExpira</title>
<meta name="robots" content="noindex">
<style>
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fbf9ee;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#2a0820}
.card{background:#fff;border-radius:16px;padding:32px;max-width:420px;margin:24px;box-shadow:0 18px 40px rgba(34,8,26,.08)}
h1{margin:0 0 12px;font-size:22px}
p{margin:0 0 20px;font-size:15px;line-height:1.6;color:#5c4a55}
a{display:inline-block;background:#ee3569;color:#fff;text-decoration:none;padding:12px 20px;border-radius:999px;font-weight:600;font-size:14px}
</style></head>
<body><main class="card"><h1>${title}</h1><p>${message}</p><a href="/">Back to CardExpira</a></main></body></html>`

  return new NextResponse(html, {
    status,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get('token') ?? ''

  if (!token) {
    return page('Link is incomplete', 'This unsubscribe link is missing its token.', 400)
  }

  try {
    const ownerId = await ownerForToken(token)
    if (!ownerId) {
      return page('Link expired', 'We could not match this link to an account.', 404)
    }

    await setOptIn(ownerId, false)
    return page(
      'Reminders turned off',
      'You will no longer receive expiry reminder emails. Your cards and balances stay exactly as they are.',
      200
    )
  } catch (err) {
    console.error('GET /api/notifications/unsubscribe failed', err)
    return page('Something went wrong', 'We could not update your settings. Please try again.', 500)
  }
}
