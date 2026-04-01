import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '中华味道 - AI菜谱助手',
  description: '基于GraphRAG的中国菜AI烹饪助手，智能提供中国菜烹饪技巧',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  )
}
