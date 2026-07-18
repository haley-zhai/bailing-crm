'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2 } from 'lucide-react'
import { statusLabel, statusBadgeColor, formatDate } from '@/lib/utils'

export default function AppointmentsPage() {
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
    const res = await fetch('/api/appointments')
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
    else { setEditing(null); setForm({source:'市场部渠道',sourceDetail:'',scheduledAt:'',purpose:'咨询',status:'PENDING',assignedTo:''}) }
    setShowModal(true)
  }

  async function save() {
    const url = editing ? `/api/appointments/${editing.id}` : '/api/appointments'
    const method = editing ? 'PATCH' : 'POST'
    const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(`/api/appointments/${id}`, { method: 'DELETE' })
    fetchItems()
  }

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/appointments/${id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({status}) })
    fetchItems()
  }

  const filtered = items.filter(i => {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.customer?.name || '').toLowerCase().includes(s) || (i.customer?.phone || '').includes(s)
  })

  const audiologists = users.filter(u => ['AUDIOLOGIST','ADMIN'].includes(u.role))

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="搜索客户..." value={search} onChange={e=>setSearch(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" />
          </div>
          <button onClick={()=>openModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> 新建预约
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">客户</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">来源</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">预约时间</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">目的</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">验配师</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 filtered.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 filtered.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{item.customer?.name || '-'}</td>
                    <td className="px-4 py-3">{item.sourceDetail || item.source}</td>
                    <td className="px-4 py-3 text-gray-600">{formatDate(item.scheduledAt)}</td>
                    <td className="px-4 py-3">{item.purpose}</td>
                    <td className="px-4 py-3">{item.audiologist?.name || '-'}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(item.status)}`}>{statusLabel(item.status)}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        {item.status === 'PENDING' && <button onClick={()=>updateStatus(item.id,'ARRIVED')} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">到店</button>}
                        {item.status === 'PENDING' && <button onClick={()=>updateStatus(item.id,'CANCELLED')} className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded">取消</button>}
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
              <h3 className="font-semibold">{editing ? '编辑' : '新建'}预约</h3>
              <button onClick={()=>setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">客户</label>
                <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500">
                  <option value="">请选择客户</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name} {c.phone ? `(${c.phone})` : ''}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">来源</label>
                <select value={form.source||''} onChange={e=>setForm({...form,source:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="市场部渠道">市场部渠道</option><option value="验配师渠道">验配师渠道</option>
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">具体来源</label>
                <input type="text" value={form.sourceDetail||''} onChange={e=>setForm({...form,sourceDetail:e.target.value})} placeholder="小红书/美团/大众点评等" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">预约时间</label>
                <input type="datetime-local" value={form.scheduledAt ? new Date(form.scheduledAt).toISOString().slice(0,16) : ''} onChange={e=>setForm({...form,scheduledAt:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">目的</label>
                <select value={form.purpose||''} onChange={e=>setForm({...form,purpose:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="测听力">测听力</option><option value="试听">试听</option><option value="维修">维修</option><option value="保养">保养</option><option value="咨询">咨询</option><option value="复诊">复诊</option><option value="拿维修机">拿维修机</option><option value="调试">调试</option>
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">验配师</label>
                <select value={form.assignedTo||''} onChange={e=>setForm({...form,assignedTo:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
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
