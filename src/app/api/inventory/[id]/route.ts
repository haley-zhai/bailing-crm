import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const item = await prisma.inventory.findUnique({ where: { id: params.id } })
  if (!item) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json({ item })
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const existing = await prisma.inventory.findUnique({ where: { id: params.id } })
  if (!existing) return NextResponse.json({ error: '未找到' }, { status: 404 })
  const qty = data.quantity !== undefined ? data.quantity : existing.quantity
  const min = data.minStock !== undefined ? data.minStock : existing.minStock
  const status = qty <= 0 ? 'OUT' : qty < min ? 'LOW' : 'NORMAL'
  const item = await prisma.inventory.update({ where: { id: params.id }, data: { ...data, status } })
  return NextResponse.json({ item })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  await prisma.inventory.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}