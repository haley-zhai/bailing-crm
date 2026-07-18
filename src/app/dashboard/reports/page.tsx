'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2 } from 'lucide-react'
import { statusLabel, statusBadgeColor, formatDate } from '@/lib/utils'

export default function ReportsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<Record<string,any>>({})
  const [customers, setCustomers] = useState<any[]>([])
  const [users, setUsers] = useState<any[]>([])
  const [visits, setVisits] = useState<any[]>([])

  useEffect(() => { fetchItems(); fetchUsers(); fetchCustomers(); fetchVisits() }, [])

  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/reports')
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
  async function fetchVisits() {
    const res = await fetch('/api/visits')
    const data = await res.json()
    setVisits(data.items || [])
  }

  function openModal(item?: any) {
    if (item) { setEditing(item); setForm({...item}) }
    else { setEditing(null); setForm({customerId:'',visitId:'',audiologistId:'',step1CustomerSituation:'',step2MedicalHistory:'',step3NeedsAnalysis:'',step4TreatmentMeasures:'',step5EffectSatisfaction:'',status:'DRAFT',isRequired:true,flowCategory:'CONSULTATION'}) }
    setShowModal(true)
  }

  async function save() {
    const url = editing ? `/api/reports/${editing.id}` : '/api/reports'
    const method = editing ? 'PATCH' : 'POST'
    const body = { ...form }
    if (!editing && body.isRequired) {
      const due = new Date()
      due.setDate(due.getDate() + 1)
      due.setHours(18, 0, 0, 0)
      body.dueAt = due.toISOString()
    }
    const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(`/api/reports/${id}`, { method: 'DELETE' })
    fetchItems()
  }

  async function submitReport(id: string) {
    await fetch(`/api/reports/${id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({status:'SUBMITTED',submittedAt:new Date().toISOString()}) })
    fetchItems()
  }

  const filtered = items.filter(i => {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.customer?.name || '').toLowerCase().includes(s)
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
            <Plus className="w-4 h-4" /> 新建报告
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">客户</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">验配师</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">截止</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">流向</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 filtered.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 filtered.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{item.customer?.name || '-'}</td>
                    <td className="px-4 py-3">{item.audiologist?.name || '-'}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(item.status)}`}>{statusLabel(item.status)}</span></td>
                    <td className="px-4 py-3 text-gray-600">{item.dueAt ? formatDate(item.dueAt) : '-'}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(item.flowCategory)}`}>{statusLabel(item.flowCategory)}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        {item.status === 'DRAFT' && <button onClick={()=>submitReport(item.id)} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">提交</button>}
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
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="font-semibold">{editing ? '编辑' : '新建'}验配报告</h3>
              <button onClick={()=>setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">客户</label>
                <select value={form.customerId||''} onChange={e=>setForm({...form,customerId:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="">请选择</option>{customers.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">验配师</label>
                <select value={form.audiologistId||''} onChange={e=>setForm({...form,audiologistId:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="">请选择</option>{audiologists.map(u=><option key={u.id} value={u.id}>{u.name}</option>)}
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">1. 客户具体情况</label>
                <textarea value={form.step1CustomerSituation||''} onChange={e=>setForm({...form,step1CustomerSituation:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">2. 既往病史</label>
                <textarea value={form.step2MedicalHistory||''} onChange={e=>setForm({...form,step2MedicalHistory:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">3. 需求分析</label>
                <textarea value={form.step3NeedsAnalysis||''} onChange={e=>setForm({...form,step3NeedsAnalysis:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">4. 处理措施</label>
                <textarea value={form.step4TreatmentMeasures||''} onChange={e=>setForm({...form,step4TreatmentMeasures:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">5. 效果与满意度</label>
                <textarea value={form.step5EffectSatisfaction||''} onChange={e=>setForm({...form,step5EffectSatisfaction:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">客户流向</label>
                <select value={form.flowCategory||''} onChange={e=>setForm({...form,flowCategory:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="CONSULTATION">一般咨询</option><option value="MAINTENANCE">保养调测</option><option value="REPAIR">维修返厂</option><option value="FOLLOW_UP">常规复诊</option><option value="TRIAL">试戴</option><option value="RENTAL">租赁</option><option value="PURCHASE">现场成交</option>
                </select></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={!!form.isRequired} onChange={e=>setForm({...form,isRequired:e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-sky-600" />
                <label className="text-sm text-gray-700">需要出具报告</label>
              </div>
              {!form.isRequired && <div><label className="block text-sm font-medium text-gray-700 mb-1">豁免原因</label>
                <input type="text" value={form.notRequiredReason||''} onChange={e=>setForm({...form,notRequiredReason:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>}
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
