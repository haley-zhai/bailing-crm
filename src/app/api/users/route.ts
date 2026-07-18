import { NextResponse } from 'next/server'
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
