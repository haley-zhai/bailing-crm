import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const { searchParams } = new URL(request.url)
  const where: any = {}
  const status = searchParams.get('status')
  if (status) where.status = status
  const q = searchParams.get('q')
  if (q) {
    where.OR = [
      { customer: { name: { contains: q } } },
      { customer: { phone: { contains: q } } },
    ]
  }
  const items = await prisma.followUp.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
    include: { customer: true, order: true, user: { select: { id: true, name: true } } }
  })
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const item = await prisma.followUp.create({ data })
  return NextResponse.json({ item })
}