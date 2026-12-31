export type GiftCard = {
  id: string
  name: string
  expiry: string
  balance: number
  /** When true the expiry cron skips this card for its owner. */
  muted?: boolean
}

export type GiftCardInput = Omit<GiftCard, 'id'>

/** Redis hash holding one owner's cards: field = card id, value = JSON string */
export function cardsKey(ownerId: string): string {
  return `cards:${ownerId}`
}

function isValidExpiry(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  return !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
}

/**
 * Validates and normalises an untrusted request payload.
 * Returns null when the payload cannot be turned into a valid card.
 */
export function parseGiftCardInput(body: unknown): GiftCardInput | null {
  if (typeof body !== 'object' || body === null) return null
  const { name, expiry, balance } = body as Record<string, unknown>

  const cleanName = typeof name === 'string' ? name.trim() : ''
  const cleanExpiry = typeof expiry === 'string' ? expiry.trim() : ''
  const numericBalance = typeof balance === 'number' ? balance : Number(balance)

  if (!cleanName || !isValidExpiry(cleanExpiry)) return null
  if (!Number.isFinite(numericBalance) || numericBalance < 0) return null

  return { name: cleanName, expiry: cleanExpiry, balance: numericBalance }
}
