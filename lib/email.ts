const apiKey = process.env.RESEND_API_KEY

export const FROM_ADDRESS = process.env.AUTH_EMAIL_FROM ?? 'CardExpira <no-reply@fishly.cc>'

export function emailConfigured(): boolean {
  return Boolean(apiKey)
}

export type EmailPayload = {
  from: string
  to: string
  subject: string
  text: string
  html: string
}

/**
 * Sends a transactional email through the Resend HTTP API.
 * Returns an error string instead of throwing so callers can decide how to react.
 */
export async function sendEmail(payload: EmailPayload): Promise<{ error?: string }> {
  if (!apiKey) return { error: 'RESEND_API_KEY is not configured' }

  try {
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
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'unknown send failure' }
  }
}
