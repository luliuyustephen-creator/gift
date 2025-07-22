import './globals.css'
import { Inter } from 'next/font/google'
import Head from 'next/head'

export const metadata = {
  title: '火鱼口令',
  description: '文本口令生成器 文本分享 文本传输',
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
      <Head>
        <meta name="keywords" content="火鱼口令, 文本口令, 临时口令, 文本分享, Redis, Next.js" />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content="火鱼口令" />
        <meta property="og:description" content="文本口令生成器，支持文本分享与传输，基于 Redis 存储。" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/opengraph-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="火鱼口令" />
        <meta name="twitter:description" content="文本口令生成器，支持文本分享与传输，基于 Redis 存储。" />
        <meta name="twitter:image" content="/opengraph-image.png" />
        <meta name="baidu-site-verification" content="codeva-432jbMsij2" />
        <meta name="google-site-verification" content="432jbMsij2" />
      </Head>
      <body className={inter.variable}>{children}</body>
    </html>
  )
}
