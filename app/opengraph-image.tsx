import { ImageResponse } from 'next/server'

export const runtime = 'edge'
export const alt = 'CardExpira — never let a gift card expire again'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          background: '#fbf9ee',
          padding: '80px 88px',
        }}
      >
        <div style={{ fontSize: 40, fontWeight: 700, color: '#4a0f35' }}>CardExpira</div>
        <div
          style={{
            display: 'flex',
            fontSize: 74,
            fontWeight: 700,
            color: '#4a0f35',
            lineHeight: 1.12,
            marginTop: 28,
            maxWidth: 900,
          }}
        >
          Never let a gift card expire again
        </div>
        <div style={{ display: 'flex', fontSize: 32, color: '#6b6660', marginTop: 30 }}>
          Track balances and expiry dates — on any device
        </div>
        <div
          style={{
            display: 'flex',
            marginTop: 52,
            width: 200,
            height: 10,
            background: '#ee3569',
            borderRadius: 999,
          }}
        />
      </div>
    ),
    size,
  )
}
