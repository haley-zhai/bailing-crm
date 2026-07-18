const fs = require('fs');
const path = require('path');
const base = '/root/.openclaw/workspace/projects/bailing-crm';

function write(file, content) {
  const dir = path.dirname(path.join(base, file));
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(base, file), content);
  console.log('Generated:', file);
}

// ============ Common Page Pattern ============
const crudPage = (opts) => `\`'use client'
\nimport { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2, Check, XIcon } from 'lucide-react'
import { statusLabel, statusBadgeColor, formatDate } from '@/lib/utils'
\ninterface Item {
  id: string
  [key: string]: any
}
\nexport default function ${opts.name}Page() {
  const [items, setItems] = useState\u003cItem[]\u003e([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState\u003cItem | null\u003e(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState\u003cRecord\u003cstring, any\u003e\u003e({})
  const [customers, setCustomers] = useState\u003cany[]\u003e([])
  const [users, setUsers] = useState\u003cany[]\u003e([])
\n  useEffect(() =\u003e { fetchItems() }, [])
  useEffect(() =\u003e { fetch('/api/users').then(r=\u003er.json()).then(d=\u003esetUsers(d.users||[])) }, [])
  useEffect(() =\u003e { fetch('/api/customers').then(r=\u003er.json()).then(d=\u003esetCustomers(d.items||[])) }, [])
\n  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/${opts.api}')
    const data = await res.json()
    setItems(data.items || [])
    setLoading(false)
  }
\n  function openModal(item?: Item) {
    if (item) {
      setEditing(item)
      setForm({ ...item })
    } else {
      setEditing(null)
      setForm({ ${opts.defaults || ''} })
    }
    setShowModal(true)
  }
\n  async function save() {
    const url = editing ? \`/api/${opts.api}/\${editing.id}\` : \`/api/${opts.api}\`
    const method = editing ? 'PATCH' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '操作失败') }
  }
\n  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(\`/api/${opts.api}/\${id}\`, { method: 'DELETE' })
    fetchItems()
  }
\n  async function updateStatus(id: string, status: string) {
    await fetch(\`/api/${opts.api}/\${id}\`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    fetchItems()
  }
\n  const filtered = items.filter(i =\u003e {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.customer?.name || i.name || i.orderNo || i.repairNo || i.productName || '').toLowerCase().includes(s)
  })
\n  return (
    \u003cLayout\u003e
      \u003cdiv className="space-y-4"\u003e
        \u003cdiv className="flex items-center justify-between gap-3"\u003e
          \u003cdiv className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2"\u003e
            \u003cSearch className="w-4 h-4 text-gray-400" /\u003e
            \u003cinput type="text" placeholder="搜索..." value={search} onChange={e=\u003esetSearch(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" /\u003e
          \u003c/div\u003e
          \u003cbutton onClick={()=\u003eopenModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium"\u003e
            \u003cPlus className="w-4 h-4" /\u003e 新建
          \u003c/button\u003e
        \u003c/div\u003e
\n        \u003cdiv className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"\u003e
          \u003cdiv className="overflow-x-auto"\u003e
            \u003ctable className="w-full text-sm"\u003e
              \u003cthead\u003e
                \u003ctr className="bg-gray-50 border-b border-gray-200"\u003e
                  ${opts.columns.map(c =\u003e `\u003cth className="px-4 py-3 text-left font-medium text-gray-600"\u003e${c.label}\u003c/th\u003e`).join('')}
                  \u003cth className="px-4 py-3 text-left font-medium text-gray-600"\u003e操作\u003c/th\u003e
                \u003c/tr\u003e
              \u003c/thead\u003e
              \u003ctbody className="divide-y divide-gray-100"\u003e
                {loading ? (
                  \u003ctr\u003e\u003ctd colSpan={${opts.columns.length + 1}} className="px-4 py-8 text-center text-gray-400"\u003e加载中...\u003c/td\u003e\u003c/tr\u003e
                ) : filtered.length === 0 ? (
                  \u003ctr\u003e\u003ctd colSpan={${opts.columns.length + 1}} className="px-4 py-8 text-center text-gray-400"\u003e暂无数据\u003c/td\u003e\u003c/tr\u003e
                ) : (
                  filtered.map(item =\u003e (
                    \u003ctr key={item.id} className="hover:bg-gray-50"\u003e
                      ${opts.columns.map(c =\u003e {
                        if (c.type === 'status') return `\u003ctd className="px-4 py-3"\u003e\u003cspan className={\`px-2 py-0.5 rounded text-xs font-medium \${statusBadgeColor(item.${c.key})}\`}\u003e{statusLabel(item.${c.key})}\u003c/span\u003e\u003c/td\u003e`
                        if (c.type === 'date') return `\u003ctd className="px-4 py-3 text-gray-600"\u003e{formatDate(item.${c.key})}\u003c/td\u003e`
                        if (c.type === 'customer') return `\u003ctd className="px-4 py-3"\u003e{item.customer?.name || '-'}\u003c/td\u003e`
                        if (c.type === 'user') return `\u003ctd className="px-4 py-3"\u003e{item.${c.key}?.name || '-'}\u003c/td\u003e`
                        return `\u003ctd className="px-4 py-3"\u003e{item.${c.key} || '-'}\u003c/td\u003e`
                      }).join('')}
                      \u003ctd className="px-4 py-3"\u003e
                        \u003cdiv className="flex items-center gap-1"\u003e
                          ${opts.actions || `\u003cbutton onClick={()=\u003eopenModal(item)} className="p-1 text-gray-400 hover:text-blue-600"\u003e\u003cPencil className="w-4 h-4" /\u003e\u003c/button\u003e
                          \u003cbutton onClick={()=\u003edel(item.id)} className="p-1 text-gray-400 hover:text-red-600"\u003e\u003cTrash2 className="w-4 h-4" /\u003e\u003c/button\u003e`}
                        \u003c/div\u003e
                      \u003c/td\u003e
                    \u003c/tr\u003e
                  ))
                )}
              \u003c/tbody\u003e
            \u003c/table\u003e
          \u003c/div\u003e
        \u003c/div\u003e
      \u003c/div\u003e

      {showModal \u0026\u0026 (
        \u003cdiv className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"\u003e
          \u003cdiv className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl"\u003e
            \u003cdiv className="flex items-center justify-between px-5 py-4 border-b border-gray-200"\u003e
              \u003ch3 className="font-semibold"\u003e{editing ? '编辑' : '新建'}${opts.title}\u003c/h3\u003e
              \u003cbutton onClick={()=\u003esetShowModal(false)}\u003e\u003cX className="w-5 h-5 text-gray-400" /\u003e\u003c/button\u003e
            \u003c/div\u003e
            \u003cdiv className="p-5 space-y-4"\u003e
              ${opts.formFields}
            \u003c/div\u003e
            \u003cdiv className="flex justify-end gap-2 px-5 py-4 border-t border-gray-200"\u003e
              \u003cbutton onClick={()=\u003esetShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"\u003e取消\u003c/button\u003e
              \u003cbutton onClick={save} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700"\u003e保存\u003c/button\u003e
            \u003c/div\u003e
          \u003c/div\u003e
        \u003c/div\u003e
      )}
    \u003c/Layout\u003e
  )
}
\n`

// Helper for form fields
function select(name, label, options, key='name') {
  return `\u003cdiv\u003e\u003clabel className="block text-sm font-medium text-gray-700 mb-1"\u003e${label}\u003c/label\u003e\u003cselect value={form['${name}'] || ''} onChange={e=\u003esetForm({...form,['${name}']:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500"\u003e\u003coption value=""\u003e请选择\u003c/option\u003e${options.map(o=\u003e`\u003coption value="${o.value}"\u003e${o.label}\u003c/option\u003e`).join('')}\u003c/select\u003e\u003c/div\u003e`
}

function input(name, label, type='text', placeholder='') {
  return `\u003cdiv\u003e\u003clabel className="block text-sm font-medium text-gray-700 mb-1"\u003e${label}\u003c/label\u003e\u003cinput type="${type}" value={form['${name}'] || ''} onChange={e=\u003esetForm({...form,['${name}']:e.target.value})} placeholder="${placeholder}" className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500" /\u003e\u003c/div\u003e`
}

function textarea(name, label) {
  return `\u003cdiv\u003e\u003clabel className="block text-sm font-medium text-gray-700 mb-1"\u003e${label}\u003c/label\u003e\u003ctextarea value={form['${name}'] || ''} onChange={e=\u003esetForm({...form,['${name}']:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500" /\u003e\u003c/div\u003e`
}

function checkbox(name, label) {
  return `\u003cdiv className="flex items-center gap-2"\u003e\u003cinput type="checkbox" checked={!!form['${name}']} onChange={e=\u003esetForm({...form,['${name}']:e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-sky-600 focus:ring-sky-500" /\u003e\u003clabel className="text-sm text-gray-700"\u003e${label}\u003c/label\u003e\u003c/div\u003e`
}

function customerSelect() {
  return `\u003cdiv\u003e\u003clabel className="block text-sm font-medium text-gray-700 mb-1"\u003e客户\u003c/label\u003e\u003cselect value={form['customerId'] || ''} onChange={e=\u003esetForm({...form,['customerId']:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500"\u003e\u003coption value=""\u003e请选择客户\u003c/option\u003e{customers.map(c=\u003e\u003coption key={c.id} value={c.id}\u003e{c.name} {c.phone ? '('+c.phone+')' : ''}\u003c/option\u003e)}\u003c/select\u003e\u003c/div\u003e`
}

function audiologistSelect() {
  return `\u003cdiv\u003e\u003clabel className="block text-sm font-medium text-gray-700 mb-1"\u003e验配师\u003c/label\u003e\u003cselect value={form['audiologistId'] || ''} onChange={e=\u003esetForm({...form,['audiologistId']:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500"\u003e\u003coption value=""\u003e请选择\u003c/option\u003e{users.filter(u=\u003e['AUDIOLOGIST','ADMIN'].includes(u.role)).map(u=\u003e\u003coption key={u.id} value={u.id}\u003e{u.name}\u003c/option\u003e)}\u003c/select\u003e\u003c/div\u003e`
}

// ============ Appointments Page ============
write('src/app/dashboard/appointments/page.tsx', crudPage({
  name: 'Appointments', title: '预约', api: 'appointments',
  columns: [
    { label: '客户', key: 'customer', type: 'customer' },
    { label: '来源', key: 'sourceDetail' },
    { label: '预约时间', key: 'scheduledAt', type: 'date' },
    { label: '目的', key: 'purpose' },
    { label: '验配师', key: 'audiologist', type: 'user' },
    { label: '状态', key: 'status', type: 'status' },
  ],
  defaults: "customerId: '', source: '市场部渠道', sourceDetail: '', scheduledAt: '', purpose: '咨询', status: 'PENDING', assignedTo: ''",
  formFields: customerSelect() + select('source', '来源', [{value:'市场部渠道',label:'市场部渠道'},{value:'验配师渠道',label:'验配师渠道'}]) + input('sourceDetail', '具体来源', 'text', '小红书/美团/大众点评等') + input('scheduledAt', '预约时间', 'datetime-local') + select('purpose', '目的', [{value:'测听力',label:'测听力'},{value:'试听',label:'试听'},{value:'维修',label:'维修'},{value:'保养',label:'保养'},{value:'咨询',label:'咨询'},{value:'复诊',label:'复诊'},{value:'拿维修机',label:'拿维修机'},{value:'调试',label:'调试'}]) + audiologistSelect(),
  actions: `<button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
<button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
{item.status === 'PENDING' && <button onClick={()=>updateStatus(item.id, 'ARRIVED')} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">到店</button>}
{item.status === 'PENDING' && <button onClick={()=>updateStatus(item.id, 'CANCELLED')} className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded">取消</button>}`
}))

// ============ Visits Page ============
write('src/app/dashboard/visits/page.tsx', crudPage({
  name: 'Visits', title: '到店', api: 'visits',
  columns: [
    { label: '客户', key: 'customer', type: 'customer' },
    { label: '到店时间', key: 'visitTime', type: 'date' },
    { label: '类型', key: 'customerType', type: 'status' },
    { label: '年龄段', key: 'ageGroup', type: 'status' },
    { label: '方式', key: 'visitMethod', type: 'status' },
    { label: '目的', key: 'purpose' },
    { label: '状态', key: 'status', type: 'status' },
  ],
  defaults: "customerId: '', visitTime: '', customerType: 'NEW', ageGroup: 'ADULT', visitMethod: 'APPOINTMENT', purpose: '咨询', status: 'WAITING', isEnterpriseWechatAdded: false, hasTags: false, audiologistId: ''",
  formFields: customerSelect() + input('visitTime', '到店时间', 'datetime-local') + select('customerType', '客户类型', [{value:'NEW',label:'新客'},{value:'OLD',label:'老客'}]) + select('ageGroup', '年龄段', [{value:'ADULT',label:'成人'},{value:'CHILD',label:'儿童'}]) + select('visitMethod', '到店方式', [{value:'APPOINTMENT',label:'预约到店'},{value:'WALK_IN',label:'临时到店'}]) + select('purpose', '目的', [{value:'测听力',label:'测听力'},{value:'试听',label:'试听'},{value:'维修',label:'维修'},{value:'保养',label:'保养'},{value:'咨询',label:'咨询'},{value:'复诊',label:'复诊'}]) + audiologistSelect() + checkbox('isEnterpriseWechatAdded', '已添加企微') + checkbox('hasTags', '企微带标签'),
  actions: `<button onClick={()=>openModal(item)} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
<button onClick={()=>del(item.id)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
{item.status === 'WAITING' && <button onClick={()=>updateStatus(item.id, 'IN_SERVICE')} className="px-2 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded">开始服务</button>}
{item.status === 'IN_SERVICE' && <button onClick={()=>updateStatus(item.id, 'COMPLETED')} className="px-2 py-0.5 text-xs bg-green-100 text-green-700 rounded">完成</button>}`
}))

// ============ Customers Page ============
write('src/app/dashboard/customers/page.tsx', `'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'
import { Plus, Search, X, Pencil, Trash2, Phone, Calendar } from 'lucide-react'
import { statusLabel, formatDate } from '@/lib/utils'

export default function CustomersPage() {
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showDetail, setShowDetail] = useState<any>(null)
  const [editing, setEditing] = useState<any>(null)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<Record<string,any>>({})

  useEffect(() => { fetchItems() }, [])

  async function fetchItems() {
    setLoading(true)
    const res = await fetch('/api/customers')
    const data = await res.json()
    setItems(data.items || [])
    setLoading(false)
  }

  function openModal(item?: any) {
    if (item) { setEditing(item); setForm({...item}) }
    else { setEditing(null); setForm({gender:'MALE',ageGroup:'ADULT',isEnterpriseWechat:false,hasTags:false}) }
    setShowModal(true)
  }

  async function save() {
    const url = editing ? \`/api/customers/\${editing.id}\` : '/api/customers'
    const method = editing ? 'PATCH' : 'POST'
    const res = await fetch(url, { method, headers: {'Content-Type':'application/json'}, body: JSON.stringify(form) })
    if (res.ok) { setShowModal(false); fetchItems() }
    else { const d = await res.json(); alert(d.error || '失败') }
  }

  async function del(id: string) {
    if (!confirm('确定删除？')) return
    await fetch(\`/api/customers/\${id}\`, { method: 'DELETE' })
    fetchItems()
  }

  const filtered = items.filter(i => {
    if (!search) return true
    const s = search.toLowerCase()
    return (i.name || '').toLowerCase().includes(s) || (i.phone || '').includes(s)
  })

  return (
    <Layout>
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="搜索姓名或电话..." value={search} onChange={e=>setSearch(e.target.value)} className="flex-1 outline-none text-sm bg-transparent" />
          </div>
          <button onClick={()=>openModal()} className="flex items-center gap-2 px-4 py-2 bg-sky-600 text-white rounded-lg hover:bg-sky-700 text-sm font-medium">
            <Plus className="w-4 h-4" /> 新增客户
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-4 py-3 text-left font-medium text-gray-600">姓名</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">电话</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">性别</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">年龄段</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">来源</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">企微</th>
                <th className="px-4 py-3 text-left font-medium text-gray-600">操作</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">加载中...</td></tr> :
                 filtered.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">暂无数据</td></tr> :
                 filtered.map(item => (
                  <tr key={item.id} className="hover:bg-gray-50 cursor-pointer" onClick={()=>setShowDetail(item)}>
                    <td className="px-4 py-3 font-medium">{item.name}</td>
                    <td className="px-4 py-3 text-gray-600">{item.phone || '-'}</td>
                    <td className="px-4 py-3">{item.gender === 'MALE' ? '男' : item.gender === 'FEMALE' ? '女' : '-'}</td>
                    <td className="px-4 py-3">{statusLabel(item.ageGroup)}</td>
                    <td className="px-4 py-3">{item.source || '-'}</td>
                    <td className="px-4 py-3">{item.isEnterpriseWechat ? '✓' : '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={(e)=>{e.stopPropagation();openModal(item)}} className="p-1 text-gray-400 hover:text-blue-600"><Pencil className="w-4 h-4" /></button>
                        <button onClick={(e)=>{e.stopPropagation();del(item.id)}} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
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
              <h3 className="font-semibold">{editing ? '编辑' : '新增'}客户</h3>
              <button onClick={()=>setShowModal(false)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">姓名</label><input type="text" value={form['name']||''} onChange={e=>setForm({...form,name:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">电话</label><input type="text" value={form['phone']||''} onChange={e=>setForm({...form,phone:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-sky-500" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">性别</label><select value={form['gender']||''} onChange={e=>setForm({...form,gender:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none"><option value="">请选择</option><option value="MALE">男</option><option value="FEMALE">女</option></select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">年龄段</label><select value={form['ageGroup']||''} onChange={e=>setForm({...form,ageGroup:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none"><option value="">请选择</option><option value="ADULT">成人</option><option value="CHILD">儿童</option></select></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">来源</label><select value={form['source']||''} onChange={e=>setForm({...form,source:e.target.value})} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none"><option value="">请选择</option><option value="小红书">小红书</option><option value="美团">美团</option><option value="大众点评">大众点评</option><option value="微信">微信</option><option value="公众号">公众号</option><option value="广告">广告</option><option value="医生介绍">医生介绍</option><option value="验配师推荐">验配师推荐</option><option value="其他">其他</option></select></div>
              <div className="flex items-center gap-2"><input type="checkbox" checked={!!form['isEnterpriseWechat']} onChange={e=>setForm({...form,isEnterpriseWechat:e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-sky-600" /><label className="text-sm text-gray-700">已添加企业微信</label></div>
              <div className="flex items-center gap-2"><input type="checkbox" checked={!!form['hasTags']} onChange={e=>setForm({...form,hasTags:e.target.checked})} className="w-4 h-4 rounded border-gray-300 text-sky-600" /><label className="text-sm text-gray-700">企微带标签</label></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">备注</label><textarea value={form['notes']||''} onChange={e=>setForm({...form,notes:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none" /></div>
            </div>
            <div className="flex justify-end gap-2 px-5 py-4 border-t border-gray-200">
              <button onClick={()=>setShowModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">取消</button>
              <button onClick={save} className="px-4 py-2 bg-sky-600 text-white rounded-lg text-sm hover:bg-sky-700">保存</button>
            </div>
          </div>
        </div>
      )}

      {showDetail && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
              <h3 className="font-semibold">客户详情</h3>
              <button onClick={()=>setShowDetail(null)}><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-sm text-gray-500">姓名</span><p className="font-medium">{showDetail.name}</p></div>
                <div><span className="text-sm text-gray-500">电话</span><p className="font-medium">{showDetail.phone || '-'}</p></div>
                <div><span className="text-sm text-gray-500">性别</span><p>{showDetail.gender === 'MALE' ? '男' : showDetail.gender === 'FEMALE' ? '女' : '-'}</p></div>
                <div><span className="text-sm text-gray-500">年龄段</span><p>{statusLabel(showDetail.ageGroup)}</p></div>
                <div><span className="text-sm text-gray-500">来源</span><p>{showDetail.source || '-'}</p></div>
                <div><span className="text-sm text-gray-500">企微</span><p>{showDetail.isEnterpriseWechat ? '已添加' : '未添加'}</p></div>
              </div>
              <div><span className="text-sm text-gray-500">备注</span><p className="text-sm mt-1">{showDetail.notes || '-'}</p></div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  )
}`)

console.log('Pages 1 generated (appointments, visits, customers)');
