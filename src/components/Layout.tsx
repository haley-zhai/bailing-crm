'use client'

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
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform lg:transform-none ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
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
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${active ? 'bg-sky-50 text-sky-700' : 'text-gray-600 hover:bg-gray-100'}`}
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
