const fs = require('fs');
const path = require('path');
const base = '/root/.openclaw/workspace/projects/bailing-crm';

function write(file, content) {
  const dir = path.dirname(path.join(base, file));
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(base, file), content);
  console.log('Generated:', file);
}

// ============ Layout Component ============
write('src/components/Layout.tsx', `'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, Calendar, Users, UserCircle, FileText,
  ShoppingCart, Wrench, Package, Phone, BarChart3, Star,
  Menu, X, LogOut, Headphones, ChevronRight
} from 'lucide-react'

const navItems = [
  { label: '仪表盘', href: '/dashboard', icon: LayoutDashboard },
  { label: '预约管理', href: '/dashboard/appointments', icon: Calendar },
  { label: '到店接待', href: '/dashboard/visits', icon: Users },
  { label: '客户档案', href: '/dashboard/customers', icon: UserCircle },
  { label: '验配报告', href: '/dashboard/reports', icon: FileText },
  { label: '订单管理', href: '/dashboard/orders', icon: ShoppingCart },
  { label: '维修管理', href: '/dashboard/repairs', icon: Wrench },
  { label: '库存管理', href: '/dashboard/inventory', icon: Package },
  { label: '跟进记录', href: '/dashboard/followups', icon: Phone },
  { label: '每日统计', href: '/dashboard/daily-stats', icon: BarChart3 },
  { label: '好评收集', href: '/dashboard/reviews', icon: Star },
]

const roleLabels: Record<string, string> = {
  ADMIN: '管理员', MARKETING: '市场部', AUDIOLOGIST: '验配师',
  RECEPTION: '前台', WAREHOUSE: '仓管',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user))
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={\`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform lg:transform-none \${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}\`}>
        <div className="flex items-center gap-2 px-4 h-14 border-b border-gray-200">
          <Headphones className="w-6 h-6 text-sky-600" />
          <span className="font-bold text-lg text-gray-800">佰灵CRM</span>
          <button className="lg:hidden ml-auto" onClick={() => setSidebarOpen(false)}><X className="w-5 h-5" /></button>
        </div>
        <nav className="p-2 space-y-1 overflow-y-auto" style={{ height: 'calc(100% - 56px - 60px)' }}>
          {navItems.map(item => {
            const active = pathname === item.href || pathname.startsWith(item.href + '/')
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href}
                className={\`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors \${active ? 'bg-sky-50 text-sky-700' : 'text-gray-600 hover:bg-gray-100'}\`}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon className="w-4 h-4" />
                {item.label}
                {active && <ChevronRight className="w-4 h-4 ml-auto" />}
              </Link>
            )
          })}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 gap-3">
          <button className="lg:hidden p-1 hover:bg-gray-100 rounded" onClick={() => setSidebarOpen(true)}>
            <Menu className="w-5 h-5" />
          </button>
          <div className="ml-auto flex items-center gap-3">
            {user && (
              <>
                <span className="text-sm text-gray-600 hidden sm:inline">{user.name}</span>
                <span className="text-xs px-2 py-0.5 bg-sky-100 text-sky-700 rounded-full">{roleLabels[user.role] || user.role}</span>
                <button onClick={logout} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </header>
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
`);

// ============ Dashboard Page ============
write('src/app/dashboard/page.tsx', `'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import {
  Calendar, FileText, Wrench, ShoppingCart, Package,
  TrendingUp, TrendingDown, Users
} from 'lucide-react'
import { statusLabel, statusBadgeColor, formatDate } from '@/lib/utils'

const roleLabels: Record<string, string> = {
  ADMIN: '管理员', MARKETING: '市场部', AUDIOLOGIST: '验配师',
  RECEPTION: '前台', WAREHOUSE: '仓管',
}

export default function DashboardPage() {
  const [stats, setStats] = useState<any>({})
  const [activities, setActivities] = useState<any[]>([])
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setUser(d.user))
    fetch('/api/dashboard/stats').then(r => r.json()).then(d => {
      setStats(d)
      setActivities(d.activities || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  const cards = [
    { title: '今日预约', value: stats.todayAppointments || 0, icon: Calendar, color: 'bg-blue-50 text-blue-600', trend: stats.todayAppointmentsChange },
    { title: '待交报告', value: stats.pendingReports || 0, icon: FileText, color: 'bg-orange-50 text-orange-600', trend: null },
    { title: '维修跟进', value: stats.pendingRepairs || 0, icon: Wrench, color: 'bg-red-50 text-red-600', trend: null },
    { title: '待处理订单', value: stats.pendingOrders || 0, icon: ShoppingCart, color: 'bg-green-50 text-green-600', trend: null },
    { title: '库存预警', value: stats.lowStock || 0, icon: Package, color: 'bg-yellow-50 text-yellow-600', trend: null },
  ]

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">仪表盘</h1>
            <p className="text-sm text-gray-500 mt-1">
              {user ? \`欢迎回来，\${user.name}（\${roleLabels[user.role] || user.role}）\` : '加载中...'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {cards.map((card, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{card.title}</p>
                  <p className="text-2xl font-bold mt-1">{loading ? '-' : card.value}</p>
                </div>
                <div className={\`p-3 rounded-lg \${card.color}\`}>
                  <card.icon className="w-5 h-5" />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="px-5 py-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">最近动态</h2>
          </div>
          <div className="divide-y divide-gray-100">
            {activities.length === 0 ? (
              <div className="px-5 py-8 text-center text-gray-400">暂无动态</div>
            ) : (
              activities.slice(0, 10).map((a, i) => (
                <div key={i} className="px-5 py-3 flex items-center gap-3">
                  <span className={\`px-2 py-0.5 rounded text-xs font-medium \${statusBadgeColor(a.status || 'PENDING')}\`}>
                    {a.type}
                  </span>
                  <span className="text-sm text-gray-700 flex-1 truncate">{a.description}</span>
                  <span className="text-xs text-gray-400">{formatDate(a.createdAt)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}
`);

console.log('Dashboard files generated.');
