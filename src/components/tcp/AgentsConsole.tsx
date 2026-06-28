import { useState } from 'react'

interface AgentRow {
  key: string
  name: string
  model: string
  threshold: number
  requiresApproval: boolean
  active: boolean
}

const INITIAL: AgentRow[] = [
  { key:'support', name:'Support Agent', model:'claude-sonnet-4-5', threshold:75, requiresApproval:false, active:true },
  { key:'billing', name:'Billing Agent', model:'gpt-4o', threshold:85, requiresApproval:true, active:true },
  { key:'escalation', name:'Escalation Triage', model:'claude-haiku-4-5', threshold:60, requiresApproval:false, active:false },
]

const MODEL_LABELS: Record<string,string> = {
  'claude-sonnet-4-5': 'Claude Sonnet 4.5',
  'claude-haiku-4-5': 'Claude Haiku 4.5',
  'gpt-4o': 'GPT-4o',
  'gpt-4o-mini': 'GPT-4o Mini',
}

export function AgentsConsole() {
  const [agents, setAgents] = useState<AgentRow[]>(INITIAL)
  const [saved, setSaved] = useState(false)

  function update(key: string, patch: Partial<AgentRow>) {
    setAgents(a => a.map(r => r.key === key ? { ...r, ...patch } : r))
    setSaved(false)
  }

  function save() {
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-gray-800">AI Agents</h2>
          <p className="text-sm text-gray-500 mt-0.5">Configure model, confidence thresholds, and approval requirements for each agent.</p>
        </div>
        <button onClick={save}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all
            ${saved ? 'bg-green-100 text-green-700 border border-green-300' : 'bg-blue-600 text-white hover:bg-blue-700'}`}>
          {saved ? '✓ Saved' : 'Save Changes'}
        </button>
      </div>

      <div className="space-y-4">
        {agents.map(agent => (
          <div key={agent.key}
            className={`border rounded-xl p-5 transition-all ${agent.active ? 'border-gray-200 bg-white' : 'border-gray-100 bg-gray-50 opacity-60'}`}>
            <div className="flex items-start gap-4">
              {/* Name + model */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-semibold text-gray-800">{agent.name}</span>
                  <span className="text-xs text-gray-400 font-mono bg-gray-100 px-2 py-0.5 rounded">{agent.key}</span>
                </div>
                <select value={agent.model}
                  onChange={e => update(agent.key, { model: e.target.value })}
                  className="text-sm border border-gray-200 rounded-lg px-2 py-1.5 outline-none focus:border-blue-400 bg-white">
                  {Object.entries(MODEL_LABELS).map(([v,l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>

              {/* Threshold */}
              <div className="w-56">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Confidence threshold</span>
                  <span className="font-semibold text-blue-600">{agent.threshold}%</span>
                </div>
                <input type="range" min={50} max={95} step={5} value={agent.threshold}
                  onChange={e => update(agent.key, { threshold: Number(e.target.value) })}
                  className="w-full accent-blue-600" />
              </div>

              {/* Toggles */}
              <div className="flex flex-col gap-3 items-end">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-xs text-gray-500">Requires approval</span>
                  <button
                    onClick={() => update(agent.key, { requiresApproval: !agent.requiresApproval })}
                    className={`relative w-10 h-5 rounded-full transition-colors
                      ${agent.requiresApproval ? 'bg-blue-600' : 'bg-gray-300'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform
                      ${agent.requiresApproval ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <span className="text-xs text-gray-500">Active</span>
                  <button
                    onClick={() => update(agent.key, { active: !agent.active })}
                    className={`relative w-10 h-5 rounded-full transition-colors
                      ${agent.active ? 'bg-green-500' : 'bg-gray-300'}`}>
                    <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform
                      ${agent.active ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </button>
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
