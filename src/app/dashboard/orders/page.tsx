'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2 } from 'lucide-react'
import { statusLabel, statusBadgeColor, formatDate, formatCurrency } from '@/lib/utils'

export default function OrdersPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<Record<string,any>>({})
  const [customers, setCustomers] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])

  useEffect(() => { fetchItems(); fetchUsers(); fetchCustomers() }, [])

  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/orders')
    const data = await res.json()
    setItems(data.items || [])
    setLoading(false)
  }
  async function fetchUsers() {
    const res = await fetch('/api/users')
    const data = await res.json()
    setUsers(data.users || [])
  }
  async function fetchCustomers() {
    const res = await fetch('/api/customers')
    const data = await res.json()
    setCustomers(data.items || [])
  }

  function openModal(item?: any) {
    if (item) { setEditing(item); setForm({...item}) }
    else { setEditing(null); setForm({customerId:'',productName:'',brand:'',orderType:'PURCHASE',quantity:1,unitPrice:0,totalAmount:0,deposit:0,rentalFee:0,deliveryMethod:'PICKUP',status:'PENDING',isOrdered:false}) }
    setShowModal(true)
  }

  async function save() {
    const url = editing ? `/api/orders/${editing.id}` : '/api/orders'
    const method = editing ? 'PATCH' : 'POST'
    const body = { ...form, totalAmount: (form.quantity || 1) * (form.unitPrice || 0) }
    const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(`/api/orders/${id}`, { method: 'DELETE' })
    fetchItems()
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/orders/${id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({status}) })
    fetchItems()
  }

  async function markOrdered(id: string) {
    await fetch(`/api/orders/${id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({status:'ORDERED',isOrdered:true,orderedAt:new Date().toISOString()}) })
    fetchItems()
  }

  const filtered = items.filter(i => {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.orderNo || '').toLowerCase().includes(s) || (i.customer?.name || '').toLowerCase().includes(s)
  })

  const audiologists = users.filter(u => ['AUDIOLOGIST','ADMIN'].includes(u.role))

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="搜索订单号或客户..." value={search} onChange={e=>setSearch(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" />
          </div>
          <button onClick={()=>openModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> 新建订单
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">订单号</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">客户</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">产品</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">类型</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">金额</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 filtered.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 filtered.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{item.orderNo}</td>
                    <td className="px-4 py-3">{item.customer?.name || '-'}</td>
                    <td className="px-4 py-3">{item.productName}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(item.orderType)}`}>{statusLabel(item.orderType)}</span></td>
                    <td className="px-4 py-3">{formatCurrency(item.totalAmount)}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(item.status)}`}>{statusLabel(item.status)}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        {item.status === 'PENDING' && <button onClick={()=>markOrdered(item.id)} className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded">标记下单</button>}
                        {item.status === 'ORDERED' && <button onClick={()=>updateStatus(item.id,'SHIPPED')} className="px-2 py-0.5 text-xs bg-cyan-100 text-cyan-700 rounded">标记发货</button>}
                        {item.status === 'SHIPPED' && <button onClick={()=>updateStatus(item.id,'DELIVERED')} className="px-2 py-0.5 text-xs bg-teal-100 text-teal-700 rounded">标记到货</button>}
                        {item.status === 'DELIVERED' && <button onClick={()=>updateStatus(item.id,'COMPLETED')} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">完成</button>}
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
              <h3 className="font-semibold">{editing ? '编辑' : '新建'}订单</h3>
              <button onClick={()=>setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">客户</label>
                <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="">请选择</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">产品名称</label>
                <input type="text" value={form.productName||''} onChange={e=>setForm({...form,productName:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">品牌</label>
                <input type="text" value={form.brand||''} onChange={e=>setForm({...form,brand:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">订单类型</label>
                <select value={form.orderType||''} onChange={e=>setForm({...form,orderType:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="PURCHASE">购买</option><option value="TRIAL">试戴</option><option value="RENTAL">租赁</option>
                </select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">数量</label>
                  <input type="number" value={form.quantity||1} onChange={e=>setForm({...form,quantity:parseInt(e.target.value)||1})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">单价</label>
                  <input type="number" value={form.unitPrice||0} onChange={e=>setForm({...form,unitPrice:parseFloat(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              </div>
              {form.orderType === 'TRIAL' && <div><label className="block text-sm font-medium text-gray-700 mb-1">押金</label>
                <input type="number" value={form.deposit||0} onChange={e=>setForm({...form,deposit:parseFloat(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>}
              {form.orderType === 'RENTAL' && <>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">押金</label>
                  <input type="number" value={form.deposit||0} onChange={e=>setForm({...form,deposit:parseFloat(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">租金</label>
                  <input type="number" value={form.rentalFee||0} onChange={e=>setForm({...form,rentalFee:parseFloat(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              </>}
              <div><label className="block text-sm font-medium text-gray-700 mb-1">交付方式</label>
                <select value={form.deliveryMethod||''} onChange={e=>setForm({...form,deliveryMethod:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="PICKUP">到店自取</option><option value="EXPRESS">快递寄送</option>
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">验配师</label>
                <select value={form.audiologistId||''} onChange={e=>setForm({...form,audiologistId:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="">请选择</option>{audiologists.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
                </select></div>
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
