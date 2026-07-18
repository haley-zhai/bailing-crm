import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '佰灵诊所CRM',
  description: '佰灵助听器诊所客户关系管理系统',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        {children}
      </body>
    </html>
  )
}
