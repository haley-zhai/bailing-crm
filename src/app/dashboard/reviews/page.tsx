'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2, Star } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default function ReviewsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<Record<string,any>>({})

  useEffect(() => { fetchItems() }, [])

  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/reviews')
    const data = await res.json()
    setItems(data.items || [])
    setLoading(false)
  }

  function openModal(item?: any) {
    if (item) { setEditing(item); setForm({...item}) }
    else { setEditing(null); setForm({customerName:'',platform:'小红书',content:'',rating:5,hasVideo:false,videoUrl:'',isPublished:false}) }
    setShowModal(true)
  }

  async function save() {
    const url = editing ? `/api/reviews/${editing.id}` : '/api/reviews'
    const method = editing ? 'PATCH' : 'POST'
    const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(`/api/reviews/${id}`, { method: 'DELETE' })
    fetchItems()
  }

  async function publish(id: string) {
    await fetch(`/api/reviews/${id}`, { method: 'PATCH', headers: {'Content-Type':'application/json'}, body: JSON.stringify({isPublished:true,publishedAt:new Date().toISOString()}) })
    fetchItems()
  }

  const filtered = items.filter(i => {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.customerName || '').toLowerCase().includes(s) || (i.platform || '').toLowerCase().includes(s)
  })

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="搜索..." value={search} onChange={e=>setSearch(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" />
          </div>
          <button onClick={()=>openModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> 新增好评
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">客户</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">平台</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">评分</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">视频</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">状态</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 filtered.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 filtered.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{item.customerName}</td>
                    <td className="px-4 py-3">{item.platform}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-0.5">
                        {Array.from({length:5}).map((_,i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < (item.rating || 0) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">{item.hasVideo ? '✓' : '-'}</td>
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded text-xs font-medium ${item.isPublished ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{item.isPublished ? '已发布' : '未发布'}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                        {!item.isPublished && <button onClick={()=>publish(item.id)} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">标记已发布</button>}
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
              <h3 className="font-semibold">{editing ? '编辑' : '新增'}好评</h3>
              <button onClick={()=>setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">客户姓名</label>
                <input type="text" value={form.customerName||''} onChange={e=>setForm({...form,customerName:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">平台</label>
                <select value={form.platform||''} onChange={e=>setForm({...form,platform:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value="小红书">小红书</option><option value="美团">美团</option><option value="大众点评">大众点评</option><option value="微信">微信</option><option value="其他">其他</option>
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">评分</label>
                <select value={form.rating||5} onChange={e=>setForm({...form,rating:parseInt(e.target.value)})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none">
                  <option value={5}>5星</option><option value={4}>4星</option><option value={3}>3星</option><option value={2}>2星</option><option value={1}>1星</option>
                </select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">评价内容</label>
                <textarea value={form.content||''} onChange={e=>setForm({...form,content:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" checked={!!form.hasVideo} onChange={e=>setForm({...form,hasVideo:e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-sky-600" />
                <label className="text-sm text-gray-700">有视频</label>
              </div>
              {form.hasVideo && <div><label className="block text-sm font-medium text-gray-700 mb-1">视频链接</label>
                <input type="text" value={form.videoUrl||''} onChange={e=>setForm({...form,videoUrl:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>}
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
