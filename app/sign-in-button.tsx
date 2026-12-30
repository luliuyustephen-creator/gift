'use client'
import { useEffect, useState } from 'react'

const ACCOUNT_EVENT = 'cardexpira:account'

function openAccount() {
  window.dispatchEvent(new Event('cardexpira:signin'))
}

/**
 * Header account entry. Reflects the signed-in account instead of always
 * offering "Sign in", and refreshes whenever the page reports a change.
 */
export function SignInButton() {
  const [email, setEmail] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true

    async function refresh() {
      try {
        const res = await fetch('/api/auth', { cache: 'no-store' })
        if (!res.ok) throw new Error(`Request failed with ${res.status}`)
        const data: { email: string | null } = await res.json()
        if (active) setEmail(typeof data.email === 'string' ? data.email : null)
      } catch {
        if (active) setEmail(null)
      } finally {
        if (active) setReady(true)
      }
    }

    refresh()

    const handleChange = () => {
      refresh()
    }
    window.addEventListener(ACCOUNT_EVENT, handleChange)
    return () => {
      active = false
      window.removeEventListener(ACCOUNT_EVENT, handleChange)
    }
  }, [])

  if (!ready) {
    return <span className="nav-account-placeholder" aria-hidden="true" />
  }

  if (email) {
    return (
      <button
        type="button"
        className="btn btn-ghost btn-sm nav-account"
        onClick={openAccount}
        title={email}
        aria-label={`Signed in as ${email} — manage your account`}
      >
        <span className="nav-account-dot" aria-hidden="true" />
        <span className="nav-account-email">{email}</span>
      </button>
    )
  }

  return (
    <button type="button" className="btn btn-ghost btn-sm" onClick={openAccount}>
      Sign in
    </button>
  )
}
