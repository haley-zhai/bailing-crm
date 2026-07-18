import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const item = await prisma.customer.findUnique({
    where: { id: params.id },
    include: { visits: { orderBy: { createdAt: 'desc' }, take: 10 }, reports: { orderBy: { createdAt: 'desc' }, take: 10 }, orders: { orderBy: { createdAt: 'desc' }, take: 10 }, repairs: { orderBy: { createdAt: 'desc' }, take: 10 } },
  })
  if (!item) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json({ item })
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const item = await prisma.customer.update({ where: { id: params.id }, data })
  return NextResponse.json({ item })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  await prisma.customer.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}