'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2, Check } from 'lucide-react'
import { statusLabel, statusBadgeColor, formatDate } from '@/lib/utils'

export default function FollowUpsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<Record<string,any>>({})
  const [customers, setCustomers] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => { fetchItems(); fetchCustomers(); fetchOrders() }, [])

  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/followups')
    const data = await res.json()
    setItems(data.items || [])
    setLoading(false)
  }
  async function fetchCustomers() {
    const res = await fetch('/api/customers')
    const data = await res.json()
    setCustomers(data.items || [])
  }
  async function fetchOrders() {
    const res = await fetch('/api/orders')
    const data = await res.json()
    setOrders(data.items || [])
  }

  function openModal(item?: any) {
    if (item) { setEditing(item); setForm({...item}) }
    else { setEditing(null); setForm({type:'OTHER',customerId:'',content:'',nextFollowUpAt:'',orderId:'',isCompleted:false}) }
    setShowModal(true)
  }

  async function save() {
    const url = editing ? `/api/followups/${editing.id}` : '/api/followups'
    const method = editing ? 'PATCH' : 'POST'
    const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(`/api/followups/${id}`, { method: 'DELETE' })
    fetchItems()
  }

  async function markComplete(id: string) {
    await fetch(`/api/followups/${id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({isCompleted:true}) })
    fetchItems()
  }

  const filtered = items.filter(i => {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.customer?.name || '').toLowerCase().includes(s) || (i.content || '').toLowerCase().includes(s)
  })

  const isOverdue = (date: string) => new Date(date) < new Date()

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="搜索..." value={search} onChange={e=>setSearch(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" />
          </div>
          <button onClick={()=>openModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> 新建跟进
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">类型</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">客户</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">内容</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">跟进人</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">下次跟进</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 filtered.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 filtered.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(item.type)}`}>{statusLabel(item.type)}</span></td>
                    <td className="px-4 py-3">{item.customer?.name || '-'}</td>
                    <td className="px-4 py-3 max-w-xs truncate">{item.content}</td>
                    <td className="px-4 py-3">{item.user?.name || '-'}</td>
                    <td className="px-4 py-3">
                      {item.nextFollowUpAt ? (
                        <span className={isOverdue(item.nextFollowUpAt) ? 'text-red-600 font-medium' : 'text-gray-600'}>
                          {formatDate(item.nextFollowUpAt)}
                        </span>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${item.isCompleted ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{item.isCompleted ? '已完成' : '进行中'}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        {!item.isCompleted && <button onClick={()=>markComplete(item.id)} className="p-1 text-gray-400 hover:text-green-600"><Check className="w-4 h-4" /></button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="font-semibold">{editing ? '编辑' : '新建'}跟进</h3>
              <button onClick={()=>setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">跟进类型</label>
                <select value={form.type||''} onChange={e=>setForm({...form,type:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="REPAIR_PROGRESS">维修进度</option><option value="ORDER_PROGRESS">订单进度</option><option value="CUSTOMER_RETURN">客户回访</option><option value="TRIAL_FOLLOW">试戴跟进</option><option value="RENTAL_FOLLOW">租赁跟进</option><option value="OTHER">其他</option>
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">客户</label>
                <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="">请选择</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">关联订单（可选）</label>
                <select value={form.orderId||''} onChange={e=>setForm({...form,orderId:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="">无</option>{orders.map(o=><option key={o.id} value={o.id}>{o.orderNo}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">跟进内容</label>
                <textarea value={form.content||''} onChange={e=>setForm({...form,content:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">下次跟进时间</label>
                <input type="datetime-local" value={form.nextFollowUpAt ? new Date(form.nextFollowUpAt).toISOString().slice(0,16) : ''} onChange={e=>setForm({...form,nextFollowUpAt:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-200">
              <button onClick={()=>setShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">取消</button>
              <button onClick={save} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700">保存</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
