import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('admin123', 10)

  // Admin
  const admin = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password, name: '管理员', role: 'ADMIN', isActive: true },
  })

  // Sample users
  const roles = [
    { username: 'market1', name: '市场小李', role: 'MARKETING' },
    { username: 'audio1', name: '验配师王医生', role: 'AUDIOLOGIST' },
    { username: 'audio2', name: '验配师张医生', role: 'AUDIOLOGIST' },
    { username: 'front1', name: '前台小陈', role: 'RECEPTION' },
    { username: 'ware1', name: '仓管老刘', role: 'WAREHOUSE' },
  ]

  for (const r of roles) {
    await prisma.user.upsert({
      where: { username: r.username },
      update: {},
      create: { username: r.username, password, name: r.name, role: r.role, isActive: true },
    })
  }

  // Sample customers
  const customers = [
    { name: '张三', phone: '13800138001', gender: 'MALE', ageGroup: 'ADULT', source: '小红书', isEnterpriseWechat: true, hasTags: true },
    { name: '李四', phone: '13800138002', gender: 'FEMALE', ageGroup: 'ADULT', source: '美团', isEnterpriseWechat: true, hasTags: false },
    { name: '王五', phone: '13800138003', gender: 'MALE', ageGroup: 'CHILD', source: '医生介绍', isEnterpriseWechat: false, hasTags: false },
    { name: '赵六', phone: '13800138004', gender: 'FEMALE', ageGroup: 'ADULT', source: '大众点评', isEnterpriseWechat: true, hasTags: true },
    { name: '陈七', phone: '13800138005', gender: 'MALE', ageGroup: 'ADULT', source: '广告', isEnterpriseWechat: false, hasTags: false },
  ]

  for (const c of customers) {
    await prisma.customer.upsert({
      where: { phone: c.phone },
      update: {},
      create: c as any,
    })
  }

  console.log('Seed completed.')
  console.log('Default login: admin / admin123')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
