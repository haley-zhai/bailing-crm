import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { startOfDay, endOfDay } from 'date-fns'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })

  const today = new Date()
  const s = startOfDay(today)
  const e = endOfDay(today)

  const [todayAppointments, pendingReports, pendingRepairs, pendingOrders, lowStock] = await Promise.all([
    prisma.appointment.count({ where: { scheduledAt: { gte: s, lte: e } } }),
    prisma.report.count({ where: { status: 'DRAFT' } }),
    prisma.repair.count({ where: { status: { in: ['SENT', 'IN_REPAIR', 'FOLLOWING'] } } }),
    prisma.order.count({ where: { status: { in: ['PENDING', 'ORDERED', 'SHIPPED'] } } }),
    prisma.inventory.count({ where: { status: { in: ['LOW', 'OUT'] } } }),
  ])

  const activities = await prisma.visit.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { customer: true },
  })

  return NextResponse.json({
    todayAppointments, pendingReports, pendingRepairs, pendingOrders, lowStock,
    activities: activities.map(a => ({
      type: '到店', status: a.status, description: `${a.customer?.name || '客户'} 到店`, createdAt: a.createdAt,
    })),
  })
}