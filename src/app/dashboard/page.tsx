'use client'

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
              {user ? `欢迎回来，${user.name}（${roleLabels[user.role] || user.role}）` : '加载中...'}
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
                <div className={`p-3 rounded-lg ${card.color}`}>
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
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(a.status || 'PENDING')}`}>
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
