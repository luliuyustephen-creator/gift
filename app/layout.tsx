import './globals.css'
import { Inter } from 'next/font/google'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: '火鱼口令',
  description: '文本口令生成器 文本分享 文本传输',
  keywords: ['火鱼口令', '文本口令', '临时口令', '文本分享', 'Redis', 'Next.js'],
  robots: 'index, follow',
  openGraph: {
    title: '火鱼口令',
    description: '文本口令生成器，支持文本分享与传输。',
    type: 'website',
    images: ['/opengraph-image.png'],
  },
  twitter: {
    card: 'summary_large_image',
    title: '火鱼口令',
    description: '文本口令生成器，支持文本分享与传输。',
    images: ['/opengraph-image.png'],
  },
  other: {
    'baidu-site-verification': 'codeva-432jbMsij2',
    'google-adsense-account': 'ca-pub-3238772719369319',
  },
}

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <head>
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3238772719369319"
          crossOrigin="anonymous"
        ></script>
      </head>
      <body className={inter.variable}>{children}</body>
    </html>
  )
}
