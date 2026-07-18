const fs = require('fs');
const path = require('path');
const base = '/root/.openclaw/workspace/projects/bailing-crm';

function write(file, content) {
  const dir = path.dirname(path.join(base, file));
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(base, file), content);
  console.log('Generated:', file);
}

// ============ Common API Pattern ============
function apiList(modelName, include = '') {
  return `import { NextResponse } from 'next/server'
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
  const items = await prisma.${modelName}.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
    ${include}
  })
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const item = await prisma.${modelName}.create({ data })
  return NextResponse.json({ item })
}`
}

function apiDetail(modelName, include = '') {
  return `import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const item = await prisma.${modelName}.findUnique({ where: { id: params.id }, ${include} })
  if (!item) return NextResponse.json({ error: '未找到' }, { status: 404 })
  return NextResponse.json({ item })
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const item = await prisma.${modelName}.update({ where: { id: params.id }, data })
  return NextResponse.json({ item })
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  await prisma.${modelName}.delete({ where: { id: params.id } })
  return NextResponse.json({ success: true })
}`
}

// ============ API Routes ============
write('src/app/api/dashboard/stats/route.ts', `import { NextResponse } from 'next/server'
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
      type: '到店', status: a.status, description: \`\${a.customer?.name || '客户'} 到店\`, createdAt: a.createdAt,
    })),
  })
}`)

write('src/app/api/appointments/route.ts', apiList('appointment', 'include: { customer: true, audiologist: { select: { id: true, name: true } } }'))
write('src/app/api/appointments/[id]/route.ts', apiDetail('appointment', 'include: { customer: true }'))

write('src/app/api/visits/route.ts', apiList('visit', 'include: { customer: true, appointment: true }'))
write('src/app/api/visits/[id]/route.ts', apiDetail('visit'))

write('src/app/api/customers/route.ts', apiList('customer'))
write('src/app/api/customers/[id]/route.ts', `import { NextResponse } from 'next/server'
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
}`)

write('src/app/api/reports/route.ts', apiList('report', 'include: { customer: true, audiologist: { select: { id: true, name: true } }, visit: true }'))
write('src/app/api/reports/[id]/route.ts', apiDetail('report'))

write('src/app/api/orders/route.ts', `import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const { searchParams } = new URL(request.url)
  const where: any = {}
  const status = searchParams.get('status')
  if (status) where.status = status
  const items = await prisma.order.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200, include: { customer: true } })
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const orderNo = 'OD' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase()
  const item = await prisma.order.create({ data: { ...data, orderNo } })
  return NextResponse.json({ item })
}`)
write('src/app/api/orders/[id]/route.ts', apiDetail('order'))

write('src/app/api/repairs/route.ts', `import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const { searchParams } = new URL(request.url)
  const where: any = {}
  const status = searchParams.get('status')
  if (status) where.status = status
  const items = await prisma.repair.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200, include: { customer: true } })
  return NextResponse.json({ items })
}

export async function POST(request: Request) {
  const user = await getCurrentUser()
  if (!user) return NextResponse.json({ error: '未登录' }, { status: 401 })
  const data = await request.json()
  const repairNo = 'RP' + Date.now() + Math.random().toString(36).slice(2, 6).toUpperCase()
  const item = await prisma.repair.create({ data: { ...data, repairNo } })
  return NextResponse.json({ item })
}`)
write('src/app/api/repairs/[id]/route.ts', apiDetail('repair'))

write('src/app/api/inventory/route.ts', `import { NextResponse } from 'next/server'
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
}`)
write('src/app/api/inventory/[id]/route.ts', `import { NextResponse } from 'next/server'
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
}`)

write('src/app/api/followups/route.ts', apiList('followUp', 'include: { customer: true, order: true, user: { select: { id: true, name: true } } }'))
write('src/app/api/followups/[id]/route.ts', apiDetail('followUp'))

write('src/app/api/daily-stats/route.ts', `import { NextResponse } from 'next/server'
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
}`)
write('src/app/api/daily-stats/[id]/route.ts', apiDetail('dailyStat'))

write('src/app/api/reviews/route.ts', apiList('review'))
write('src/app/api/reviews/[id]/route.ts', apiDetail('review'))

console.log('All API routes generated.');
