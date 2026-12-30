import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { cardsKey, parseGiftCardInput, type GiftCard } from '@/lib/gift-card'
import { attachSessionCookie, importLegacyCards, loadSession } from '@/lib/session'
import { indexCard, indexCards } from '@/lib/notifications'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const { sessionId, isNew, state } = await loadSession()
    const redis = await getRedis()
    const key = cardsKey(state.ownerId)

    await importLegacyCards(state.ownerId)
    const stored = await redis.hGetAll(key)
    const cards = Object.values(stored).map(value => JSON.parse(value) as GiftCard)

    // Keeps older cards reachable by the daily expiry sweep without a separate migration.
    await indexCards(state.ownerId, cards)

    const response = NextResponse.json(cards)
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error('GET /api/cards failed', err)
    return NextResponse.json({ error: 'Failed to load gift cards' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const input = parseGiftCardInput(await request.json().catch(() => null))
  if (!input) {
    return NextResponse.json({ error: 'Invalid card payload' }, { status: 400 })
  }

  try {
    const { sessionId, isNew, state } = await loadSession()
    const redis = await getRedis()
    const card: GiftCard = { id: crypto.randomUUID(), ...input }
    await redis.hSet(cardsKey(state.ownerId), card.id, JSON.stringify(card))
    await indexCard(state.ownerId, card)

    const response = NextResponse.json(card, { status: 201 })
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error('POST /api/cards failed', err)
    return NextResponse.json({ error: 'Failed to save gift card' }, { status: 500 })
  }
}
