import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

function genNo(prefix: string) {
  return prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substring(2, 5).toUpperCase()
}

async function main() {
  const users = await prisma.user.findMany()
  const audio1 = users.find(u => u.username === 'audio1')
  const audio2 = users.find(u => u.username === 'audio2')
  const front1 = users.find(u => u.username === 'front1')

  const moreCustomers = [
    { name: '刘阿姨', phone: '13900139001', gender: 'FEMALE', ageGroup: 'ADULT', source: '小红书', isEnterpriseWechat: true, hasTags: true, notes: '听力下降3年，家人陪同' },
    { name: '小明', phone: '13900139002', gender: 'MALE', ageGroup: 'CHILD', source: '医生介绍', isEnterpriseWechat: false, hasTags: false, notes: '先天性听力障碍，需定制耳模' },
    { name: '孙大爷', phone: '13900139003', gender: 'MALE', ageGroup: 'ADULT', source: '广告', isEnterpriseWechat: true, hasTags: true, notes: '双耳重度聋，预算有限' },
    { name: '周女士', phone: '13900139004', gender: 'FEMALE', ageGroup: 'ADULT', source: '美团', isEnterpriseWechat: true, hasTags: false, notes: '单侧听力下降，办公室白领' },
    { name: '吴奶奶', phone: '13900139005', gender: 'FEMALE', ageGroup: 'ADULT', source: '大众点评', isEnterpriseWechat: false, hasTags: false, notes: '老客户介绍，想要隐蔽款式' },
  ]

  for (const c of moreCustomers) {
    await prisma.customer.upsert({ where: { phone: c.phone }, update: {}, create: c as any })
  }

  const allCustomers = await prisma.customer.findMany()

  await prisma.appointment.createMany({
    data: [
      { customerId: allCustomers[0].id, source: '市场部渠道', sourceDetail: '小红书', purpose: '验配咨询', scheduledAt: new Date(Date.now() + 86400000 * 2), status: 'CONFIRMED', assignedTo: audio1?.id },
      { customerId: allCustomers[1].id, source: '医生介绍', sourceDetail: '医生转介', purpose: '儿童验配', scheduledAt: new Date(Date.now() + 86400000), status: 'CONFIRMED', assignedTo: audio2?.id },
      { customerId: allCustomers[2].id, source: '广告', sourceDetail: '百度推广', purpose: '电话咨询', scheduledAt: new Date(Date.now() + 3600000), status: 'PENDING' },
      { customerId: allCustomers[3].id, source: '美团', sourceDetail: '美团', purpose: '复诊调试', scheduledAt: new Date(Date.now() - 86400000), status: 'COMPLETED', assignedTo: audio1?.id },
      { customerId: allCustomers[4].id, source: '大众点评', sourceDetail: '大众点评', purpose: '试戴体验', scheduledAt: new Date(Date.now() + 86400000 * 3), status: 'CONFIRMED', assignedTo: audio1?.id },
    ] as any
  })

  await prisma.visit.createMany({
    data: [
      { customerId: allCustomers[0].id, customerType: 'NEW', ageGroup: 'ADULT', visitMethod: 'APPOINTMENT', purpose: '验配咨询', isEnterpriseWechatAdded: true, hasTags: true, audiologistId: audio1?.id, receptionistId: front1?.id, status: 'WAITING' },
      { customerId: allCustomers[1].id, customerType: 'NEW', ageGroup: 'CHILD', visitMethod: 'APPOINTMENT', purpose: '儿童验配', isEnterpriseWechatAdded: false, hasTags: false, audiologistId: audio2?.id, receptionistId: front1?.id, status: 'IN_SERVICE' },
      { customerId: allCustomers[3].id, customerType: 'OLD', ageGroup: 'ADULT', visitMethod: 'WALK_IN', purpose: '复诊调试', isEnterpriseWechatAdded: true, hasTags: false, audiologistId: audio1?.id, receptionistId: front1?.id, status: 'COMPLETED' },
      { customerId: allCustomers[2].id, customerType: 'NEW', ageGroup: 'ADULT', visitMethod: 'WALK_IN', purpose: '咨询体验', isEnterpriseWechatAdded: false, hasTags: false, audiologistId: audio1?.id, receptionistId: front1?.id, status: 'WAITING' },
    ] as any
  })

  const visits = await prisma.visit.findMany()
  const reportsData = [
    { customerId: allCustomers[0].id, visitId: visits[0]?.id, audiologistId: audio1!.id, step1CustomerSituation: '右耳听力下降2年，左耳正常', step2MedicalHistory: '无特殊病史', step3NeedsAnalysis: '需要双耳平衡', step4TreatmentMeasures: '推荐RIC款式', step5EffectSatisfaction: '试听满意，考虑购买', status: 'SUBMITTED', isRequired: true, flowCategory: 'TRIAL', submittedAt: new Date() },
    { customerId: allCustomers[1].id, visitId: visits[1]?.id, audiologistId: audio2!.id, step1CustomerSituation: '5岁男童，先天性双耳重度聋', step2MedicalHistory: '出生时听力筛查未通过', step3NeedsAnalysis: '需要学校使用', step4TreatmentMeasures: '推荐儿童专用耳背机', step5EffectSatisfaction: '试听反应良好', status: 'SUBMITTED', isRequired: true, flowCategory: 'TRIAL', submittedAt: new Date() },
    { customerId: allCustomers[3].id, visitId: visits[2]?.id, audiologistId: audio1!.id, step1CustomerSituation: '佩戴半年效果下降', step2MedicalHistory: '无变化', step3NeedsAnalysis: '需要重新调试', step4TreatmentMeasures: '调整增益曲线', step5EffectSatisfaction: '明显改善', status: 'SUBMITTED', isRequired: true, flowCategory: 'MAINTENANCE', submittedAt: new Date() },
  ]
  for (const r of reportsData) {
    if (!r.visitId) continue
    try { await prisma.report.create({ data: r as any }) } catch (e) { console.log('skip report', e) }
  }

  await prisma.order.createMany({
    data: [
      { orderNo: genNo('OD'), customerId: allCustomers[0].id, productName: '峰力奥笛天朗P90', brand: 'Phonak', orderType: 'PURCHASE', quantity: 1, unitPrice: 29800, totalAmount: 29800, deposit: 0, deliveryMethod: 'PICKUP', status: 'PENDING', audiologistId: audio1?.id },
      { orderNo: genNo('OD'), customerId: allCustomers[1].id, productName: '奥迪康Xceed Play', brand: 'Oticon', orderType: 'TRIAL', quantity: 1, unitPrice: 0, totalAmount: 0, deposit: 5000, deliveryMethod: 'PICKUP', status: 'PENDING', audiologistId: audio2?.id },
      { orderNo: genNo('OD'), customerId: allCustomers[3].id, productName: '瑞声达聆客Q', brand: 'ReSound', orderType: 'PURCHASE', quantity: 1, unitPrice: 15800, totalAmount: 15800, deposit: 0, deliveryMethod: 'PICKUP', status: 'COMPLETED', audiologistId: audio1?.id },
    ] as any
  })

  await prisma.repair.createMany({
    data: [
      { repairNo: genNo('RP'), customerId: allCustomers[3].id, productName: '瑞声达聆客Q', brand: 'ReSound', serialNo: 'RS2024001', faultDescription: '无声，电池仓接触不良', status: 'SENT', sentAt: new Date(Date.now() - 86400000 * 3) },
      { repairNo: genNo('RP'), customerId: allCustomers[0].id, productName: '峰力奥笛天朗P90', brand: 'Phonak', serialNo: 'PK2024005', faultDescription: '啸叫严重，需返厂检测', status: 'FOLLOWING', followUpMethod: 'PHONE_400', followUpResult: '已联系400，正在处理中', lastFollowUpAt: new Date(), sentAt: new Date(Date.now() - 86400000 * 7) },
    ] as any
  })

  for (const inv of [
    { productName: '峰力奥笛天朗P90', brand: 'Phonak', model: 'Audeo Lumity P90', category: 'RIC', quantity: 3, unitPrice: 25000, location: '展示柜A1', minStock: 2 },
    { productName: '峰力奥笛天朗P70', brand: 'Phonak', model: 'Audeo Lumity P70', category: 'RIC', quantity: 5, unitPrice: 19800, location: '展示柜A2', minStock: 2 },
    { productName: '奥迪康Xceed Play', brand: 'Oticon', model: 'Xceed Play UP', category: 'BTE儿童', quantity: 2, unitPrice: 22000, location: '展示柜B1', minStock: 1 },
    { productName: '瑞声达聆客Q', brand: 'ReSound', model: 'Lynx Quattro 9', category: 'RIC', quantity: 1, unitPrice: 15000, location: '展示柜A3', minStock: 2 },
    { productName: '西门子新音乐', brand: 'Signia', model: 'Styletto AX', category: 'RIC', quantity: 4, unitPrice: 12800, location: '展示柜A4', minStock: 2 },
    { productName: '电池A13', brand: '劲量', model: 'A13', category: '配件', quantity: 50, unitPrice: 5, location: '配件柜C1', minStock: 20 },
    { productName: '耳模材料', brand: '国产', model: '软耳模', category: '配件', quantity: 8, unitPrice: 200, location: '配件柜C2', minStock: 5 },
  ]) {
    try { await prisma.inventory.create({ data: inv as any }) } catch (e: any) { if (e.code !== 'P2002') console.log('inv err', e.message) }
  }

  await prisma.followUp.createMany({
    data: [
      { type: 'REPAIR_PROGRESS', customerId: allCustomers[3].id, content: '联系400客服，维修单号WX001，预计3-5个工作日', nextFollowUpAt: new Date(Date.now() + 86400000), userId: front1?.id },
      { type: 'ORDER_PROGRESS', customerId: allCustomers[0].id, content: '订单已提交，等待到货通知客户', nextFollowUpAt: new Date(Date.now() + 86400000 * 2), userId: front1?.id },
      { type: 'CUSTOMER_RETURN', customerId: allCustomers[3].id, content: '回访客户调试后使用情况，表示满意', nextFollowUpAt: new Date(Date.now() + 86400000 * 30), userId: audio1?.id, isCompleted: true },
    ] as any
  })

  await prisma.dailyStat.createMany({
    data: [
      { statDate: new Date(Date.now() - 86400000 * 2), totalVisits: 8, newAdultCount: 3, newChildCount: 1, newWalkInCount: 2, newAppointmentCount: 2, newWechatAdded: 3, newWithTags: 2, oldCustomerCount: 4, receptionistId: front1?.id },
      { statDate: new Date(Date.now() - 86400000), totalVisits: 6, newAdultCount: 2, newChildCount: 0, newWalkInCount: 1, newAppointmentCount: 1, newWechatAdded: 2, newWithTags: 1, oldCustomerCount: 4, receptionistId: front1?.id },
    ] as any
  })

  await prisma.review.createMany({
    data: [
      { customerName: '刘阿姨', platform: '小红书', content: '验配师很专业，耐心调试了2个小时，效果很满意！', rating: 5, hasVideo: true, videoUrl: 'https://example.com/video1', isPublished: true, publishedAt: new Date() },
      { customerName: '周女士', platform: '美团', content: '环境很好，设备先进，王医生很细心', rating: 5, hasVideo: false, isPublished: true, publishedAt: new Date() },
      { customerName: '孙大爷', platform: '大众点评', content: '价格实惠，服务周到，推荐', rating: 4, hasVideo: false, isPublished: false },
    ] as any
  })

  console.log('Demo data created successfully!')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
