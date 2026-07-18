import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { comparePassword, generateToken, setTokenCookie } from '@/lib/auth'

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json()
    const user = await prisma.user.findUnique({ where: { username } })
    if (!user) return NextResponse.json({ error: '用户名或密码错误' }, { status: 400 })
    const valid = await comparePassword(password, user.password)
    if (!valid) return NextResponse.json({ error: '用户名或密码错误' }, { status: 400 })
    const token = await generateToken({ id: user.id, username: user.username, role: user.role, name: user.name })
    const res = NextResponse.json({ user: { id: user.id, username: user.username, name: user.name, role: user.role } })
    return setTokenCookie(res, token)
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
