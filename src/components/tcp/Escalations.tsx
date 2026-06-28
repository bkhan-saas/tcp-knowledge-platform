import { useState } from 'react'

interface EscalationRow {
  id: string
  inquiryId: string
  channel: string
  subject: string
  reason: string
  confidence: number
  assignedTo: string
  resolved: boolean
  createdAt: string
}

const MOCK: EscalationRow[] = [
  { id:'e1', inquiryId:'SIM-1005', channel:'email', subject:'Odd request — Venmo refund + SSN', reason:'policy_flag', confidence:0.10, assignedTo:'Sarah M.', resolved:false, createdAt:'2 min ago' },
  { id:'e2', inquiryId:'SIM-1006', channel:'phone', subject:'Payroll discrepancy — overtime question', reason:'low_confidence', confidence:0.61, assignedTo:'James R.', resolved:false, createdAt:'8 min ago' },
  { id:'e3', inquiryId:'SIM-1007', channel:'chat', subject:'Account suspension appeal', reason:'requires_approval', confidence:0.78, assignedTo:'Unassigned', resolved:false, createdAt:'14 min ago' },
  { id:'e4', inquiryId:'SIM-0991', channel:'email', subject:'API key not working after migration', reason:'no_kb_match', confidence:0.40, assignedTo:'Dev Support', resolved:true, createdAt:'1 hr ago' },
  { id:'e5', inquiryId:'SIM-0985', channel:'chat', subject:'How to bulk import 400 employees', reason:'low_confidence', confidence:0.68, assignedTo:'Sarah M.', resolved:true, createdAt:'3 hr ago' },
]

const REASON_LABELS: Record<string,string> = {
  policy_flag: 'Policy flag',
  low_confidence: 'Low confidence',
  requires_approval: 'Requires approval',
  no_kb_match: 'No KB match',
}
const REASON_COLORS: Record<string,string> = {
  policy_flag: 'bg-red-100 text-red-700',
  low_confidence: 'bg-yellow-100 text-yellow-700',
  requires_approval: 'bg-blue-100 text-blue-700',
  no_kb_match: 'bg-gray-100 text-gray-600',
}
const CHANNEL_ICON: Record<string,string> = { chat:'💬', email:'📧', phone:'📞' }

export function Escalations() {
  const [rows, setRows] = useState<EscalationRow[]>(MOCK)
  const [filter, setFilter] = useState<'all'|'open'|'resolved'>('open')

  function resolve(id: string) {
    setRows(r => r.map(x => x.id === id ? { ...x, resolved:true } : x))
  }

  const visible = rows.filter(r => {
    if (filter === 'open') return !r.resolved
    if (filter === 'resolved') return r.resolved
    return true
  })

  const openCount = rows.filter(r => !r.resolved).length

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Escalations</h2>
          <p className="text-sm text-gray-500 mt-0.5">Inquiries the AI couldn't handle automatically. Review and resolve here.</p>
        </div>
        {openCount > 0 && (
          <span className="bg-orange-100 text-orange-700 text-sm font-semibold px-3 py-1 rounded-full">
            {openCount} open
          </span>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg w-fit mb-5">
        {(['all','open','resolved'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-all
              ${filter === f ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}>
            {f}
          </button>
        ))}
      </div>

      {visible.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <div className="text-4xl mb-2">🎉</div>
          <div>No {filter === 'all' ? '' : filter} escalations.</div>
        </div>
      )}

      <div className="space-y-3">
        {visible.map(row => (
          <div key={row.id}
            className={`border rounded-xl p-4 transition-all ${row.resolved ? 'border-gray-100 bg-gray-50 opacity-70' : 'border-gray-200 bg-white'}`}>
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">{CHANNEL_ICON[row.channel]}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-gray-800">{row.subject}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${REASON_COLORS[row.reason]}`}>
                    {REASON_LABELS[row.reason]}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                  <span>{row.inquiryId}</span>
                  <span>·</span>
                  <span>Confidence: {Math.round(row.confidence * 100)}%</span>
                  <span>·</span>
                  <span>Assigned: {row.assignedTo}</span>
                  <span>·</span>
                  <span>{row.createdAt}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {row.resolved ? (
                  <span className="text-xs text-green-600 font-medium">✓ Resolved</span>
                ) : (
                  <button onClick={() => resolve(row.id)}
                    className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all">
                    Mark Resolved
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
