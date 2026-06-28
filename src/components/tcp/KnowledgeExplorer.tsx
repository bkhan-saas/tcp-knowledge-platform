import { useState } from 'react'

const TREE = [
  {
    slug: 'humanity-schedule', name: 'Humanity Schedule',
    modules: [
      { slug:'get-started', name:'Get Started', features:['Account Setup','First Login','Inviting Staff'] },
      { slug:'configuration', name:'Configuration', features:['Staff Profiles','Password Reset','Roles & Permissions'] },
      { slug:'scheduling', name:'Scheduling', features:['Shift Templates','Backfill','Open Shifts','Auto-Schedule'] },
      { slug:'mobile', name:'Mobile', features:['iOS App','Android App','Push Notifications'] },
      { slug:'reports-dashboards', name:'Reports & Dashboards', features:['Attendance','Payroll Export','Custom Reports'] },
      { slug:'billing-invoices', name:'Billing & Invoices', features:['Plan Details','Invoices','Seat Counts'] },
      { slug:'integrations', name:'Integrations', features:['BambooHR','ADP','CSV Import','API Webhooks'] },
      { slug:'faqs-troubleshooting', name:'FAQ & Troubleshooting', features:['Login Issues','Data Sync','Browser Compatibility'] },
    ]
  },
  {
    slug: 'timeclock-plus', name: 'TimeClock Plus',
    modules: [
      { slug:'punch-management', name:'Punch Management', features:['Clock In/Out','Missed Punches','Edit History'] },
      { slug:'approvals', name:'Approvals', features:['Supervisor Review','Bulk Approve','Exceptions'] },
      { slug:'payroll', name:'Payroll Export', features:['QuickBooks','Paychex','ADP'] },
    ]
  },
  {
    slug: 'aladtec', name: 'Aladtec',
    modules: [
      { slug:'scheduling', name:'Scheduling', features:['Shift Assignments','Coverage Rules','Trade Board'] },
      { slug:'forms', name:'Forms & Workflows', features:['Custom Forms','Approval Chains','Notifications'] },
    ]
  },
]

const ARTICLES = [
  { id:'a1', product:'humanity-schedule', module:'integrations', feature:'CSV Import', title:'Flat File CSV Integration Guide', type:'how_to', audience:'both', updated:'2024-05-10' },
  { id:'a2', product:'humanity-schedule', module:'scheduling', feature:'Backfill', title:'Backfill Open Shifts — Complete Guide', type:'how_to', audience:'customer', updated:'2024-04-22' },
  { id:'a3', product:'humanity-schedule', module:'configuration', feature:'Password Reset', title:'Reset Password for Staff Members', type:'help_guide', audience:'customer', updated:'2024-03-15' },
  { id:'a4', product:'humanity-schedule', module:'integrations', feature:'BambooHR', title:'BambooHR Hourly Sync FAQ', type:'faq', audience:'both', updated:'2024-06-01' },
  { id:'a5', product:'humanity-schedule', module:'scheduling', feature:'Shift Templates', title:'Creating and Managing Shift Templates', type:'help_guide', audience:'customer', updated:'2024-05-28' },
  { id:'a6', product:'timeclock-plus', module:'punch-management', feature:'Missed Punches', title:'Handling Missed Punch Exceptions', type:'help_guide', audience:'internal', updated:'2024-04-30' },
  { id:'a7', product:'aladtec', module:'forms', feature:'Custom Forms', title:'Building Custom Forms in Aladtec', type:'how_to', audience:'customer', updated:'2024-05-05' },
]

const TYPE_COLORS: Record<string,string> = {
  how_to:'bg-blue-100 text-blue-700', help_guide:'bg-green-100 text-green-700',
  faq:'bg-yellow-100 text-yellow-700', release_note:'bg-purple-100 text-purple-700',
  resolved_ticket:'bg-orange-100 text-orange-700', policy:'bg-red-100 text-red-700',
}
const AUD_COLORS: Record<string,string> = {
  customer:'bg-indigo-100 text-indigo-700', internal:'bg-gray-100 text-gray-600', both:'bg-teal-100 text-teal-700'
}

export function KnowledgeExplorer() {
  const [selProduct, setSelProduct] = useState<string|null>(null)
  const [selModule, setSelModule] = useState<string|null>(null)
  const [selFeature, setSelFeature] = useState<string|null>(null)
  const [typeFilter, setTypeFilter] = useState('all')
  const [audFilter, setAudFilter] = useState('all')
  const [search, setSearch] = useState('')

  const product = TREE.find(p => p.slug === selProduct)
  const module_ = product?.modules.find(m => m.slug === selModule)

  const articles = ARTICLES.filter(a => {
    if (selProduct && a.product !== selProduct) return false
    if (selModule && a.module !== selModule) return false
    if (selFeature && a.feature !== selFeature) return false
    if (typeFilter !== 'all' && a.type !== typeFilter) return false
    if (audFilter !== 'all' && a.audience !== audFilter) return false
    if (search && !a.title.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left tree */}
      <div className="w-64 border-r border-gray-200 overflow-y-auto bg-gray-50 flex-shrink-0">
        <div className="p-3 border-b border-gray-200">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Products</p>
        </div>
        {TREE.map(p => (
          <div key={p.slug}>
            <button
              onClick={() => { setSelProduct(selProduct === p.slug ? null : p.slug); setSelModule(null); setSelFeature(null) }}
              className={`w-full text-left px-3 py-2 text-sm font-medium transition-colors
                ${selProduct === p.slug ? 'bg-blue-600 text-white' : 'text-gray-700 hover:bg-gray-100'}`}>
              {p.name}
            </button>
            {selProduct === p.slug && p.modules.map(m => (
              <div key={m.slug}>
                <button
                  onClick={() => { setSelModule(selModule === m.slug ? null : m.slug); setSelFeature(null) }}
                  className={`w-full text-left pl-6 pr-3 py-1.5 text-sm transition-colors
                    ${selModule === m.slug ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-100'}`}>
                  {m.name}
                </button>
                {selModule === m.slug && m.features.map(f => (
                  <button key={f}
                    onClick={() => setSelFeature(selFeature === f ? null : f)}
                    className={`w-full text-left pl-10 pr-3 py-1 text-xs transition-colors
                      ${selFeature === f ? 'text-blue-600 font-semibold' : 'text-gray-500 hover:text-gray-700'}`}>
                    {f}
                  </button>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Right pane */}
      <div className="flex-1 overflow-y-auto p-5">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-5">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search articles..."
            className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm flex-1 min-w-40 outline-none focus:border-blue-400" />
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400">
            <option value="all">All types</option>
            <option value="how_to">How-To</option>
            <option value="help_guide">Help Guide</option>
            <option value="faq">FAQ</option>
            <option value="release_note">Release Note</option>
          </select>
          <select value={audFilter} onChange={e => setAudFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none focus:border-blue-400">
            <option value="all">All audiences</option>
            <option value="customer">Customer</option>
            <option value="internal">Internal</option>
            <option value="both">Both</option>
          </select>
        </div>

        <div className="text-xs text-gray-400 mb-3">
          {articles.length} article{articles.length !== 1 ? 's' : ''}
          {selProduct ? ` · ${product?.name}` : ''}
          {selModule ? ` › ${module_?.name}` : ''}
          {selFeature ? ` › ${selFeature}` : ''}
        </div>

        {articles.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <div className="text-4xl mb-2">📭</div>
            <div>No articles match this filter.</div>
          </div>
        )}

        <div className="space-y-3">
          {articles.map(a => (
            <div key={a.id} className="border border-gray-200 rounded-xl p-4 hover:border-gray-300 transition-all bg-white">
              <div className="flex items-start justify-between gap-3">
                <div className="font-medium text-gray-800">{a.title}</div>
                <div className="flex gap-2 flex-shrink-0">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${TYPE_COLORS[a.type] ?? 'bg-gray-100 text-gray-600'}`}>
                    {a.type.replace('_',' ')}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${AUD_COLORS[a.audience]}`}>
                    {a.audience}
                  </span>
                </div>
              </div>
              <div className="text-xs text-gray-400 mt-2">
                {a.product.replace('-',' ')} › {a.module.replace('-',' ')} · Updated {a.updated}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
