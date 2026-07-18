import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET() {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const items = await prisma.inventory.findMany({ orderBy: { productName: 'asc' }, take: 500 })
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const status = (data.quantity || 0) <= 0 ? 'OUT' : (data.quantity || 0) < (data.minStock || 5) ? 'LOW' : 'NORMAL'
  const item = await prisma.inventory.create({ data: { ...data, status } })
  return NextResponse.json({ item })
}