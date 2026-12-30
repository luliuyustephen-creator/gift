import { createClient } from 'redis'

type RedisClient = ReturnType<typeof createClient>

declare global {
  // Keeps a single connection across hot reloads / lambda invocations
  // eslint-disable-next-line no-var
  var __giftCardsRedis: RedisClient | undefined
}

export async function getRedis(): Promise<RedisClient> {
  const url = process.env.REDIS_URL || process.env.KV_URL
  if (!url) {
    throw new Error('Missing REDIS_URL (or KV_URL) environment variable')
  }

  if (!globalThis.__giftCardsRedis) {
    const client = createClient({ url })
    client.on('error', err => console.error('Redis client error', err))
    globalThis.__giftCardsRedis = client
  }

  const client = globalThis.__giftCardsRedis
  if (!client.isOpen) await client.connect()
  return client
}
