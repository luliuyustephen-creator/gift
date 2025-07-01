import { NextRequest, NextResponse } from 'next/server';
import { createClient } from 'redis';

async function getRedisClient() {
  const client = createClient({
    url: process.env.REDIS_URL ?? process.env.KV_URL,
  });
  if (!client.isOpen) await client.connect();
  return client;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const key = searchParams.get('key');
  if (!key) {
    return NextResponse.json({ error: 'Missing key' }, { status: 400 });
  }
  const redis = await getRedisClient();
  const value = await redis.get(key);
  await redis.quit();
  return NextResponse.json({ value });
}

export async function POST(req: NextRequest) {
  const { key, value } = await req.json();
  if (!key || typeof value === 'undefined') {
    return NextResponse.json({ success: false, error: 'Missing key or value' }, { status: 400 });
  }
  const redis = await getRedisClient();
  await redis.set(key, value, { EX: 86400 });
  await redis.quit();
  return NextResponse.json({ success: true });
}
