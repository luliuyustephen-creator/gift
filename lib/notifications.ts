import { randomUUID } from 'crypto'
import { getRedis } from '@/lib/redis'
import type { GiftCard } from '@/lib/gift-card'

const INDEX_KEY = 'expiry:index'
const EMAIL_KEY = 'owner-email'
const OPT_IN_KEY = 'notify-optin'
const TOKENS_KEY = 'unsub-tokens'
const OWNER_TOKEN_KEY = 'unsub-owner'

const DAY_SECONDS = 86_400
const NOTICE_TTL_SECONDS = DAY_SECONDS * 60

export const STAGES = [
  { id: 't7', days: 7 },
  { id: 't3', days: 3 },
  { id: 't1', days: 1 },
] as const

/** The mid-week nudge only goes out for cards worth bothering about. */
export const T3_MIN_BALANCE = 20

export type StageId = (typeof STAGES)[number]['id']

export function expiryScore(expiry: string): number {
  return Math.floor(Date.parse(`${expiry}T00:00:00Z`) / 1000)
}

function member(ownerId: string, cardId: string): string {
  return `${ownerId}|${cardId}`
}

export function parseMember(value: string): { ownerId: string; cardId: string } | null {
  const split = value.indexOf('|')
  if (split <= 0) return null
  return { ownerId: value.slice(0, split), cardId: value.slice(split + 1) }
}

/** Only verified owners receive reminders, so anonymous buckets stay out of the index. */
function shouldIndex(ownerId: string): boolean {
  return ownerId.startsWith('user:')
}

export async function indexCard(ownerId: string, card: GiftCard): Promise<void> {
  if (!shouldIndex(ownerId)) return
  const redis = await getRedis()
  await redis.zAdd(INDEX_KEY, { score: expiryScore(card.expiry), value: member(ownerId, card.id) })
}

export async function indexCards(ownerId: string, cards: GiftCard[]): Promise<void> {
  if (!shouldIndex(ownerId) || cards.length === 0) return
  const redis = await getRedis()
  const multi = redis.multi()
  for (const card of cards) {
    multi.zAdd(INDEX_KEY, { score: expiryScore(card.expiry), value: member(ownerId, card.id) })
  }
  await multi.exec()
}

export async function removeCard(ownerId: string, cardId: string): Promise<void> {
  const redis = await getRedis()
  await redis.zRem(INDEX_KEY, member(ownerId, cardId))
  await redis.del(STAGES.map(stage => noticeKey(ownerId, cardId, stage.id)))
}

export function noticeKey(ownerId: string, cardId: string, stage: StageId): string {
  return `notify:${ownerId}|${cardId}|${stage}`
}

/** Claims the right to email about a card once per stage; false means it was already sent. */
export async function claimNotice(
  ownerId: string,
  cardId: string,
  stage: StageId
): Promise<boolean> {
  const redis = await getRedis()
  const stored = await redis.set(noticeKey(ownerId, cardId, stage), '1', {
    NX: true,
    EX: NOTICE_TTL_SECONDS,
  })
  return stored !== null
}

export async function releaseNotice(
  ownerId: string,
  cardId: string,
  stage: StageId
): Promise<void> {
  const redis = await getRedis()
  await redis.del(noticeKey(ownerId, cardId, stage))
}

export async function rememberEmail(ownerId: string, email: string): Promise<void> {
  const redis = await getRedis()
  await redis.hSet(EMAIL_KEY, ownerId, email)
}

export async function ownerEmail(ownerId: string): Promise<string | null> {
  const redis = await getRedis()
  return (await redis.hGet(EMAIL_KEY, ownerId)) ?? null
}

export async function isOptedIn(ownerId: string): Promise<boolean> {
  const redis = await getRedis()
  return (await redis.hExists(OPT_IN_KEY, ownerId)) === true
}

export async function setOptIn(ownerId: string, enabled: boolean): Promise<void> {
  const redis = await getRedis()
  if (enabled) await redis.hSet(OPT_IN_KEY, ownerId, '1')
  else await redis.hDel(OPT_IN_KEY, ownerId)
}

export async function unsubscribeToken(ownerId: string): Promise<string> {
  const redis = await getRedis()
  const existing = await redis.hGet(OWNER_TOKEN_KEY, ownerId)
  if (existing) return existing

  const token = randomUUID()
  await redis.hSet(TOKENS_KEY, token, ownerId)
  await redis.hSet(OWNER_TOKEN_KEY, ownerId, token)
  return token
}

export async function ownerForToken(token: string): Promise<string | null> {
  const redis = await getRedis()
  return (await redis.hGet(TOKENS_KEY, token)) ?? null
}
