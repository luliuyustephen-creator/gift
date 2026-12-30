import { createHash, randomUUID } from 'crypto'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { getRedis } from '@/lib/redis'
import { cardsKey } from '@/lib/gift-card'

export const SESSION_COOKIE = 'gift_session'

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 365

export type SessionState = {
  ownerId: string
  email: string | null
}

export type SessionHit = {
  sessionId: string
  isNew: boolean
  state: SessionState
}

export function anonOwner(sessionId: string): string {
  return `anon:${sessionId}`
}

export function emailOwner(email: string): string {
  return `user:${createHash('sha256').update(email).digest('hex')}`
}

export function verificationKey(email: string): string {
  return `verify:${createHash('sha256').update(email).digest('hex')}`
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase()
}

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

/**
 * Resolves the current visitor: cookie -> session record.
 * A missing cookie or session record falls back to a fresh anonymous owner.
 */
export async function loadSession(): Promise<SessionHit> {
  const redis = await getRedis()
  const cookieId = cookies().get(SESSION_COOKIE)?.value
  const sessionId = cookieId || randomUUID()

  if (cookieId) {
    const raw = await redis.get(`session:${sessionId}`)
    if (raw) {
      return { sessionId, isNew: false, state: JSON.parse(raw) as SessionState }
    }
  }

  const state: SessionState = { ownerId: anonOwner(sessionId), email: null }
  await saveSession(sessionId, state)
  return { sessionId, isNew: true, state }
}

export async function saveSession(sessionId: string, state: SessionState): Promise<void> {
  const redis = await getRedis()
  await redis.set(`session:${sessionId}`, JSON.stringify(state), { EX: SESSION_TTL_SECONDS })
}

export function attachSessionCookie(response: NextResponse, sessionId: string): void {
  response.cookies.set({
    name: SESSION_COOKIE,
    value: sessionId,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

/**
 * Moves anonymous cards into the verified account, keeping already stored ids untouched.
 */
export async function migrateCards(fromOwner: string, toOwner: string): Promise<void> {
  if (fromOwner === toOwner) return

  const redis = await getRedis()
  const source = await redis.hGetAll(cardsKey(fromOwner))
  const ids = Object.keys(source)
  if (!ids.length) return

  const existing = await redis.hGetAll(cardsKey(toOwner))
  const incoming: Record<string, string> = {}
  for (const id of ids) {
    if (!(id in existing)) incoming[id] = source[id]
  }

  if (Object.keys(incoming).length) await redis.hSet(cardsKey(toOwner), incoming)
  await redis.del(cardsKey(fromOwner))
}

const LEGACY_CARDS_KEY = 'gift-cards'

/**
 * One-off import of cards stored before per-owner keys existed.
 * The legacy key is removed once it has been handed to an owner.
 */
export async function importLegacyCards(toOwner: string): Promise<boolean> {
  const redis = await getRedis()
  const legacy = await redis.hGetAll(LEGACY_CARDS_KEY)
  const ids = Object.keys(legacy)
  if (!ids.length) return false

  const existing = await redis.hGetAll(cardsKey(toOwner))
  const incoming: Record<string, string> = {}
  for (const id of ids) {
    if (!(id in existing)) incoming[id] = legacy[id]
  }

  if (Object.keys(incoming).length) await redis.hSet(cardsKey(toOwner), incoming)
  await redis.del(LEGACY_CARDS_KEY)
  return Object.keys(incoming).length > 0
}
