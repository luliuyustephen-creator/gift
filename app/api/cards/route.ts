import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { CARDS_KEY, parseGiftCardInput, type GiftCard } from '@/lib/gift-card'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const redis = await getRedis()
    const stored = await redis.hGetAll(CARDS_KEY)
    const cards = Object.values(stored).map(value => JSON.parse(value) as GiftCard)
    return NextResponse.json(cards)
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
    const card: GiftCard = { id: crypto.randomUUID(), ...input }
    const redis = await getRedis()
    await redis.hSet(CARDS_KEY, card.id, JSON.stringify(card))
    return NextResponse.json(card, { status: 201 })
  } catch (err) {
    console.error('POST /api/cards failed', err)
    return NextResponse.json({ error: 'Failed to save gift card' }, { status: 500 })
  }
}
