'use client'

export function SignInButton() {
  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      onClick={() => window.dispatchEvent(new Event('cardexpira:signin'))}
    >
      Sign in
    </button>
  )
}
