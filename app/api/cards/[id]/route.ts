import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { CARDS_KEY, parseGiftCardInput, type GiftCard } from '@/lib/gift-card'

export const dynamic = 'force-dynamic'

type RouteContext = { params: { id: string } }

export async function PUT(request: Request, { params }: RouteContext) {
  const input = parseGiftCardInput(await request.json().catch(() => null))
  if (!input) {
    return NextResponse.json({ error: 'Invalid card payload' }, { status: 400 })
  }

  try {
    const redis = await getRedis()
    const exists = await redis.hExists(CARDS_KEY, params.id)
    if (!exists) {
      return NextResponse.json({ error: 'Gift card not found' }, { status: 404 })
    }

    const card: GiftCard = { id: params.id, ...input }
    await redis.hSet(CARDS_KEY, card.id, JSON.stringify(card))
    return NextResponse.json(card)
  } catch (err) {
    console.error(`PUT /api/cards/${params.id} failed`, err)
    return NextResponse.json({ error: 'Failed to update gift card' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const redis = await getRedis()
    await redis.hDel(CARDS_KEY, params.id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    console.error(`DELETE /api/cards/${params.id} failed`, err)
    return NextResponse.json({ error: 'Failed to delete gift card' }, { status: 500 })
  }
}
