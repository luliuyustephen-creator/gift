import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { cardsKey, parseGiftCardInput, type GiftCard } from '@/lib/gift-card'
import { attachSessionCookie, loadSession } from '@/lib/session'
import { indexCard, removeCard } from '@/lib/notifications'

export const dynamic = 'force-dynamic'

type RouteContext = { params: { id: string } }

export async function PUT(request: Request, { params }: RouteContext) {
  const input = parseGiftCardInput(await request.json().catch(() => null))
  if (!input) {
    return NextResponse.json({ error: 'Invalid card payload' }, { status: 400 })
  }

  try {
    const { sessionId, isNew, state } = await loadSession()
    const redis = await getRedis()
    const key = cardsKey(state.ownerId)

    const raw = await redis.hGet(key, params.id)
    if (!raw) {
      return NextResponse.json({ error: 'Gift card not found' }, { status: 404 })
    }

    const existing = JSON.parse(raw) as GiftCard
    const card: GiftCard = {
      id: params.id,
      ...input,
      ...(existing.muted ? { muted: true } : {}),
    }
    await redis.hSet(key, card.id, JSON.stringify(card))
    await indexCard(state.ownerId, card)

    const response = NextResponse.json(card)
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error(`PUT /api/cards/${params.id} failed`, err)
    return NextResponse.json({ error: 'Failed to update gift card' }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
  const muted = body?.muted
  if (typeof muted !== 'boolean') {
    return NextResponse.json({ error: 'Expected a "muted" boolean.' }, { status: 400 })
  }

  try {
    const { sessionId, isNew, state } = await loadSession()
    const redis = await getRedis()
    const key = cardsKey(state.ownerId)

    const raw = await redis.hGet(key, params.id)
    if (!raw) {
      return NextResponse.json({ error: 'Gift card not found' }, { status: 404 })
    }

    const card: GiftCard = { ...(JSON.parse(raw) as GiftCard), muted }
    await redis.hSet(key, params.id, JSON.stringify(card))

    const response = NextResponse.json(card)
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error(`PATCH /api/cards/${params.id} failed`, err)
    return NextResponse.json({ error: 'Failed to update reminder settings' }, { status: 500 })
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { sessionId, isNew, state } = await loadSession()
    const redis = await getRedis()
    await redis.hDel(cardsKey(state.ownerId), params.id)
    await removeCard(state.ownerId, params.id)

    const response = NextResponse.json({ id: params.id, deleted: true })
    if (isNew) attachSessionCookie(response, sessionId)
    return response
  } catch (err) {
    console.error(`DELETE /api/cards/${params.id} failed`, err)
    return NextResponse.json({ error: 'Failed to delete gift card' }, { status: 500 })
  }
}
