'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Save, BarChart3 } from 'lucide-react'
import { formatDateOnly } from '@/lib/utils'

export default function DailyStatsPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState<Record<string,any>>({
    totalVisits:0,newAdultCount:0,newChildCount:0,newWalkInCount:0,newAppointmentCount:0,newWechatAdded:0,newWithTags:0,oldCustomerCount:0
  })

  useEffect(() => { fetchItems() }, [])

  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/daily-stats')
    const data = await res.json()
    setItems(data.items || [])
    setLoading(false)
  }

  async function save() {
    const res = await fetch('/api/daily-stats', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if (res.ok) { setShowForm(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }

  const newTotal = (form.newAdultCount || 0) + (form.newChildCount || 0)

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">每日统计</h1>
          <button onClick={()=>setShowForm(!showForm)} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> 录入今日数据
          </button>
        </div>

        {showForm && (
          <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
            <h3 className="font-semibold mb-4">今日接待数据</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div><label className="block text-xs font-medium text-gray-600 mb-1">总接待人数</label>
                <input type="number" value={form.totalVisits||0} onChange={e=>setForm({...form,totalVisits:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">新客-成人</label>
                <input type="number" value={form.newAdultCount||0} onChange={e=>setForm({...form,newAdultCount:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">新客-儿童</label>
                <input type="number" value={form.newChildCount||0} onChange={e=>setForm({...form,newChildCount:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">新客-临时到店</label>
                <input type="number" value={form.newWalkInCount||0} onChange={e=>setForm({...form,newWalkInCount:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">新客-预约到店</label>
                <input type="number" value={form.newAppointmentCount||0} onChange={e=>setForm({...form,newAppointmentCount:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">新客-已加企微</label>
                <input type="number" value={form.newWechatAdded||0} onChange={e=>setForm({...form,newWechatAdded:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">已加企微-带标签</label>
                <input type="number" value={form.newWithTags||0} onChange={e=>setForm({...form,newWithTags:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
              <div><label className="block text-xs font-medium text-gray-600 mb-1">老客人数</label>
                <input type="number" value={form.oldCustomerCount||0} onChange={e=>setForm({...form,oldCustomerCount:parseInt(e.target.value)||0})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
            </div>
            <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm">
              <span className="text-gray-600">新客合计：</span><span className="font-medium">{newTotal}</span>
              <span className="text-gray-600 ml-4">老客合计：</span><span className="font-medium">{form.oldCustomerCount || 0}</span>
              <span className="text-gray-600 ml-4">总接待：</span><span className="font-medium">{(form.totalVisits || 0) > 0 ? form.totalVisits : newTotal + (form.oldCustomerCount || 0)}</span>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button onClick={()=>setShowForm(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">取消</button>
              <button onClick={save} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700 flex items-center gap-2">
                <Save className="w-4 h-4" /> 保存
              </button>
            </div>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">日期</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">录入人</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">总接待</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">新客成人</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">新客儿童</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">临时到店</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">预约到店</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">已加企微</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">带标签</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">老客</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 items.length === 0 ? <tr><td colSpan={10} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 items.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">{formatDateOnly(item.statDate)}</td>
                    <td className="px-4 py-3">{item.receptionist?.name || '-'}</td>
                    <td className="px-4 py-3 font-medium">{item.totalVisits}</td>
                    <td className="px-4 py-3">{item.newAdultCount}</td>
                    <td className="px-4 py-3">{item.newChildCount}</td>
                    <td className="px-4 py-3">{item.newWalkInCount}</td>
                    <td className="px-4 py-3">{item.newAppointmentCount}</td>
                    <td className="px-4 py-3">{item.newWechatAdded}</td>
                    <td className="px-4 py-3">{item.newWithTags}</td>
                    <td className="px-4 py-3">{item.oldCustomerCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  )
}
