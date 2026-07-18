const fs = require('fs');
const path = require('path');

const base = '/root/.openclaw/workspace/projects/bailing-crm';

function write(file, content) {
  const dir = path.dirname(path.join(base, file));
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(base, file), content);
  console.log('Generated:', file);
}

// ============ layout.tsx ============
write('src/app/layout.tsx', `import type { Metadata } from 'next'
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
`);

// ============ login page ============
write('src/app/login/page.tsx', `'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Headphones } from 'lucide-react'

export default function LoginPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || '登录失败')
      router.push('/dashboard')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 to-blue-100">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-xl">
        <div className="flex items-center justify-center mb-6">
          <Headphones className="w-10 h-10 text-sky-600" />
        </div>
        <h1 className="text-2xl font-bold text-center mb-2">佰灵诊所CRM</h1>
        <p className="text-sm text-gray-500 text-center mb-6">助听器诊所客户关系管理系统</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">用户名</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none"
              placeholder="请输入用户名"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">密码</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-sky-500 focus:border-transparent outline-none"
              placeholder="请输入密码"
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
          >
            {loading ? '登录中...' : '登录'}
          </button>
        </form>
        <p className="text-xs text-gray-400 text-center mt-4">默认账号: admin / 密码: admin123</p>
      </div>
    </div>
  )
}
`);

// ============ API auth login ============
write('src/app/api/auth/login/route.ts', `import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword, generateToken, setTokenCookie } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()
    const user = await prisma.user.findUnique({ where: { username } })
    if (!user) return NextResponse.json({ error: '用户名或密码错误' }, { status: 400 })
    const valid = await comparePassword(password, user.password)
    if (!valid) return NextResponse.json({ error: '用户名或密码错误' }, { status: 400 })
    const token = await generateToken({ id: user.id, username: user.username, role: user.role, name: user.name })
    const res = NextResponse.json({ user: { id: user.id, username: user.username, name: user.name, role: user.role } })
    return setTokenCookie(res, token)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
`);

// ============ API auth me ============
write('src/app/api/auth/me/route.ts', `import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  return NextResponse.json({ user })
}
`);

// ============ API auth logout ============
write('src/app/api/auth/logout/route.ts', `import { NextResponse } from 'next/server'
import { clearTokenCookie } from '@/lib/auth'

export async function POST() {
  const res = NextResponse.json({ success: true })
  return clearTokenCookie(res)
}
`);

// ============ API users ============
write('src/app/api/users/route.ts', `import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const users = await prisma.user.findMany({
    where: { isActive: true },
    select: { id: true, name: true, role: true, username: true },
    orderBy: { name: 'asc' },
  })
  return NextResponse.json({ users })
}
`);

console.log('Core files generated.');
