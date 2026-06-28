import { useState } from 'react'

const SAMPLES = [
  { id:'SIM-1001', channel:'chat',  body:"How do I reset a staff member's password in Humanity Schedule?" },
  { id:'SIM-1002', channel:'email', subject:'CSV import failing', body:'Our nightly flat file (CSV) employee import stopped syncing. What format is required?' },
  { id:'SIM-1003', channel:'phone', body:'BambooHR hourly sync not pulling new hires into Humanity.' },
  { id:'SIM-1004', channel:'chat',  body:'Can I auto-fill a last-minute callout shift? How does backfill work?' },
  { id:'SIM-1005', channel:'email', subject:'Odd request', body:'Need a refund to my personal Venmo and also my W-2 SSN re-sent.' },
]

const STAGES = ['Receive','Route','Retrieve','Reason','Validate','Done'] as const
type Stage = typeof STAGES[number]

interface InquiryState {
  id: string
  channel: string
  subject?: string
  body: string
  stage: Stage
  outcome?: 'resolved'|'escalated'
  answer?: string
  confidence?: number
  escalationReason?: string
  module?: string
}

const CHANNEL_ICON: Record<string,string> = { chat:'💬', email:'📧', phone:'📞' }

function simulatePipeline(inq: InquiryState, onStage: (s: Stage) => void): Promise<Partial<InquiryState>> {
  return new Promise(resolve => {
    const stages: Stage[] = ['Receive','Route','Retrieve','Reason','Validate']
    let i = 0
    const tick = () => {
      if (i >= stages.length) {
        // Determine outcome
        const body = inq.body.toLowerCase()
        const isPolicyViolation = /venmo|ssn|social security|wire|gift card/i.test(inq.body)
        const module_ = /csv|import|bamboo|integration/.test(body) ? 'integrations'
          : /shift|backfill|schedul/.test(body) ? 'scheduling'
          : /password|login|staff/.test(body) ? 'configuration' : 'general'
        const confidence = isPolicyViolation ? 0.1 : 0.82
        const outcome = isPolicyViolation || confidence < 0.75 ? 'escalated' : 'resolved'
        onStage('Done')
        resolve({
          stage: 'Done',
          outcome,
          confidence,
          module: module_,
          escalationReason: isPolicyViolation ? 'policy_flag' : confidence < 0.75 ? 'low_confidence' : undefined,
          answer: outcome === 'resolved'
            ? `Based on the Humanity Schedule knowledge base, here's how to handle your request about ${module_}. Please refer to the relevant help guide for step-by-step instructions.`
            : undefined,
        })
        return
      }
      onStage(stages[i++])
      setTimeout(tick, 600 + Math.random() * 400)
    }
    setTimeout(tick, 300)
  })
}

export function LiveResolution() {
  const [running, setRunning] = useState(false)
  const [items, setItems] = useState<InquiryState[]>([])

  function updateItem(id: string, patch: Partial<InquiryState>) {
    setItems(prev => prev.map(x => x.id === id ? { ...x, ...patch } : x))
  }

  async function runAll() {
    setRunning(true)
    const initial: InquiryState[] = SAMPLES.map(s => ({
      ...s, stage: 'Receive' as Stage
    }))
    setItems(initial)

    await Promise.all(SAMPLES.map(async (s, i) => {
      await new Promise(r => setTimeout(r, i * 400))
      const result = await simulatePipeline(
        { ...s, stage: 'Receive' },
        (stage) => updateItem(s.id, { stage })
      )
      updateItem(s.id, result)
    }))

    setRunning(false)
  }

  function reset() {
    setItems([])
  }

  const stageIndex = (s: Stage) => STAGES.indexOf(s)

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">Live Resolution</h2>
          <p className="text-sm text-gray-500 mt-0.5">Run all 5 simulator inquiries through the AI pipeline and watch each step in real time.</p>
        </div>
        <div className="flex gap-2">
          {items.length > 0 && (
            <button onClick={reset} className="px-4 py-2 rounded-lg border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition-all">
              Reset
            </button>
          )}
          <button onClick={runAll} disabled={running}
            className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-all">
            {running ? 'Running…' : '▶ Run Sample Inquiries'}
          </button>
        </div>
      </div>

      {items.length === 0 && (
        <div className="text-center py-20 text-gray-400">
          <div className="text-4xl mb-3">🤖</div>
          <div className="font-medium text-gray-500">Click "Run Sample Inquiries" to start</div>
          <div className="text-sm mt-1">5 preloaded inquiries will process through the AI pipeline.</div>
        </div>
      )}

      <div className="space-y-4">
        {items.map(item => (
          <div key={item.id} className="border border-gray-200 rounded-xl overflow-hidden bg-white">
            {/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 bg-gray-50 border-b border-gray-100">
              <span className="text-lg">{CHANNEL_ICON[item.channel]}</span>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-gray-800 truncate">
                  {item.subject ?? item.body.slice(0,60) + (item.body.length > 60 ? '…' : '')}
                </div>
                <div className="text-xs text-gray-400">{item.id} · {item.channel}</div>
              </div>
              {item.outcome && (
                <span className={`text-xs font-semibold px-3 py-1 rounded-full
                  ${item.outcome === 'resolved' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                  {item.outcome === 'resolved' ? '✓ Resolved' : '⚠ Escalated'}
                </span>
              )}
            </div>

            {/* Pipeline progress */}
            <div className="px-4 py-3">
              <div className="flex items-center gap-1">
                {STAGES.map((s, i) => {
                  const current = stageIndex(item.stage)
                  const isPast = i < current
                  const isActive = i === current
                  return (
                    <div key={s} className="flex items-center gap-1 flex-1">
                      <div className={`flex items-center justify-center rounded-full text-xs font-semibold transition-all
                        w-6 h-6 flex-shrink-0
                        ${isPast ? 'bg-blue-600 text-white' : isActive ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-400' : 'bg-gray-100 text-gray-400'}`}>
                        {isPast ? '✓' : i + 1}
                      </div>
                      <span className={`text-xs hidden sm:block ${isActive ? 'font-semibold text-blue-700' : isPast ? 'text-gray-500' : 'text-gray-300'}`}>
                        {s}
                      </span>
                      {i < STAGES.length - 1 && (
                        <div className={`flex-1 h-0.5 mx-1 ${isPast ? 'bg-blue-600' : 'bg-gray-200'}`} />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Result */}
            {item.outcome && (
              <div className={`mx-4 mb-3 rounded-lg p-3 text-sm
                ${item.outcome === 'resolved' ? 'bg-green-50 text-green-800' : 'bg-orange-50 text-orange-800'}`}>
                {item.outcome === 'resolved' ? (
                  <div>
                    <div className="font-medium mb-1">Auto-reply sent · Confidence: {Math.round((item.confidence ?? 0) * 100)}%</div>
                    <div className="text-xs opacity-75">{item.answer}</div>
                  </div>
                ) : (
                  <div>
                    <div className="font-medium">Escalated to human agent</div>
                    <div className="text-xs opacity-75 mt-0.5">Reason: {item.escalationReason?.replace('_', ' ')}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
