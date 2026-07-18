import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { startOfDay, endOfDay } from 'date-fns'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const { searchParams } = new URL(request.url)
  const date = searchParams.get('date') ? new Date(searchParams.get('date')!) : new Date()
  const items = await prisma.dailyStat.findMany({
    where: { statDate: { gte: startOfDay(date), lte: endOfDay(date) } },
    include: { receptionist: { select: { id: true, name: true } } },
    orderBy: { statDate: 'desc' },
  })
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const item = await prisma.dailyStat.create({ data: { ...data, receptionistId: user.id } })
  return NextResponse.json({ item })
}