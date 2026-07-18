import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string | null): string {
  if (!date) return '-'
  const d = new Date(date)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function formatDateOnly(date: Date | string | null): string {
  if (!date) return '-'
  const d = new Date(date)
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export function formatCurrency(n: number): string {
  return '¥' + n.toFixed(2)
}

export function statusBadgeColor(status: string): string {
  const map: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    ARRIVED: 'bg-green-100 text-green-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
    NO_SHOW: 'bg-red-100 text-red-800',
    WAITING: 'bg-blue-100 text-blue-800',
    IN_SERVICE: 'bg-indigo-100 text-indigo-800',
    COMPLETED: 'bg-green-100 text-green-800',
    LEFT: 'bg-orange-100 text-orange-800',
    DRAFT: 'bg-gray-100 text-gray-800',
    SUBMITTED: 'bg-green-100 text-green-800',
    OVERDUE: 'bg-red-100 text-red-800',
    WAIVED: 'bg-purple-100 text-purple-800',
    STOCK_READY: 'bg-blue-100 text-blue-800',
    ORDERED: 'bg-indigo-100 text-indigo-800',
    SHIPPED: 'bg-cyan-100 text-cyan-800',
    DELIVERED: 'bg-teal-100 text-teal-800',
    SENT: 'bg-yellow-100 text-yellow-800',
    IN_REPAIR: 'bg-orange-100 text-orange-800',
    FOLLOWING: 'bg-pink-100 text-pink-800',
    RETURNING: 'bg-purple-100 text-purple-800',
    RETURNED: 'bg-green-100 text-green-800',
    NORMAL: 'bg-green-100 text-green-800',
    LOW: 'bg-yellow-100 text-yellow-800',
    OUT: 'bg-red-100 text-red-800',
    DISCONTINUED: 'bg-gray-100 text-gray-800',
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

export function statusLabel(status: string): string {
  const map: Record<string, string> = {
    PENDING: '待处理',
    ARRIVED: '已到店',
    CANCELLED: '已取消',
    NO_SHOW: '未到店',
    WAITING: '等待中',
    IN_SERVICE: '服务中',
    COMPLETED: '已完成',
    LEFT: '已离店',
    DRAFT: '草稿',
    SUBMITTED: '已提交',
    OVERDUE: '已逾期',
    WAIVED: '豁免',
    STOCK_READY: '库存有货',
    ORDERED: '已下单',
    SHIPPED: '已发货',
    DELIVERED: '已到货',
    SENT: '已寄出',
    IN_REPAIR: '维修中',
    FOLLOWING: '跟进中',
    RETURNING: '返回中',
    RETURNED: '已返回',
    NORMAL: '正常',
    LOW: '库存不足',
    OUT: '缺货',
    DISCONTINUED: '已停产',
    CONSULTATION: '一般咨询',
    MAINTENANCE: '保养调测',
    REPAIR: '维修返厂',
    FOLLOW_UP: '常规复诊',
    TRIAL: '试戴',
    RENTAL: '租赁',
    PURCHASE: '现场成交',
    REPAIR_PROGRESS: '维修进度',
    ORDER_PROGRESS: '订单进度',
    CUSTOMER_RETURN: '客户回访',
    TRIAL_FOLLOW: '试戴跟进',
    RENTAL_FOLLOW: '租赁跟进',
    OTHER: '其他',
    NEW: '新客',
    OLD: '老客',
    ADULT: '成人',
    CHILD: '儿童',
    APPOINTMENT: '预约到店',
    WALK_IN: '临时到店',
    PHONE_400: '400电话',
    WECHAT_MP: '微信公众号',
  }
  return map[status] || status
}
