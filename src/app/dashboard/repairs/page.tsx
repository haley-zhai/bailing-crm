'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2 } from 'lucide-react'
import { statusLabel, statusBadgeColor, formatDate } from '@/lib/utils'

export default function RepairsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showFollowUp, setShowFollowUp] = useState<any>(null)
  const [editing, setEditing] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<Record<string,any>>({})
  const [customers, setCustomers] = useState<any[]>([])

  useEffect(() => { fetchItems(); fetchCustomers() }, [])

  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/repairs')
    const data = await res.json()
    setItems(data.items || [])
    setLoading(false)
  }
  async function fetchCustomers() {
    const res = await fetch('/api/customers')
    const data = await res.json()
    setCustomers(data.items || [])
  }

  function openModal(item?: any) {
    if (item) { setEditing(item); setForm({...item}) }
    else { setEditing(null); setForm({customerId:'',productName:'',brand:'',serialNo:'',faultDescription:'',status:'PENDING'}) }
    setShowModal(true)
  }

  async function save() {
    const url = editing ? `/api/repairs/${editing.id}` : '/api/repairs'
    const method = editing ? 'PATCH' : 'POST'
    const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(`/api/repairs/${id}`, { method: 'DELETE' })
    fetchItems()
  }

  async function updateStatus(id: string, status: string, extra?: any) {
    await fetch(`/api/repairs/${id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({status, ...extra}) })
    fetchItems()
  }

  async function saveFollowUp() {
    if (!showFollowUp) return
    await fetch(`/api/repairs/${showFollowUp.id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({
      status: 'FOLLOWING',
      followUpMethod: form.followUpMethod,
      followUpResult: form.followUpResult,
      lastFollowUpAt: new Date().toISOString(),
    }) })
    setShowFollowUp(null)
    fetchItems()
  }

  const filtered = items.filter(i => {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.repairNo || '').toLowerCase().includes(s) || (i.customer?.name || '').toLowerCase().includes(s)
  })

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="搜索维修单号或客户..." value={search} onChange={e=>setSearch(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" />
          </div>
          <button onClick={()=>openModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> 新建维修
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">维修单号</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">客户</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">产品</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">故障</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 filtered.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 filtered.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-xs">{item.repairNo}</td>
                    <td className="px-4 py-3">{item.customer?.name || '-'}</td>
                    <td className="px-4 py-3">{item.productName} ({item.brand})</td>
                    <td className="px-4 py-3 max-w-xs truncate">{item.faultDescription}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${statusBadgeColor(item.status)}`}>{statusLabel(item.status)}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        {item.status === 'PENDING' && <button onClick={()=>updateStatus(item.id,'SENT',{sentAt:new Date().toISOString()})} className="px-2 py-0.5 text-xs bg-yellow-100 text-yellow-700 rounded">标记寄出</button>}
                        {item.status === 'SENT' && <button onClick={()=>{setShowFollowUp(item);setForm({followUpMethod:'PHONE_400',followUpResult:''})}} className="px-2 py-0.5 text-xs bg-pink-100 text-pink-700 rounded">跟进</button>}
                        {item.status === 'FOLLOWING' && <button onClick={()=>updateStatus(item.id,'RETURNING',{returnedAt:new Date().toISOString()})} className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">标记返回</button>}
                        {item.status === 'RETURNING' && <button onClick={()=>updateStatus(item.id,'RETURNED')} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">已返回</button>}
                        {item.status === 'RETURNED' && <button onClick={()=>updateStatus(item.id,'DELIVERED')} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">交付客户</button>}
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
              <h3 className="font-semibold">{editing ? '编辑' : '新建'}维修</h3>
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
              <div><label className="block text-sm font-medium text-gray-700 mb-1">序列号</label>
                <input type="text" value={form.serialNo||''} onChange={e=>setForm({...form,serialNo:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">故障描述</label>
                <textarea value={form.faultDescription||''} onChange={e=>setForm({...form,faultDescription:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-200">
              <button onClick={()=>setShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">取消</button>
              <button onClick={save} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700">保存</button>
            </div>
          </div>
        </div>
      )}

      {showFollowUp && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="font-semibold">维修跟进</h3>
              <button onClick={()=>setShowFollowUp(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">跟进方式</label>
                <select value={form.followUpMethod||''} onChange={e=>setForm({...form,followUpMethod:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="PHONE_400">400客服电话</option><option value="WECHAT_MP">微信公众号</option>
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">跟进结果</label>
                <textarea value={form.followUpResult||''} onChange={e=>setForm({...form,followUpResult:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-200">
              <button onClick={()=>setShowFollowUp(null)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">取消</button>
              <button onClick={saveFollowUp} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700">保存</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}
