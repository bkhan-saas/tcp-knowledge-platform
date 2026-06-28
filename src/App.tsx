import { useState } from 'react'
import { SetupWizard } from './components/tcp/SetupWizard'
import { KnowledgeExplorer } from './components/tcp/KnowledgeExplorer'
import { AgentsConsole } from './components/tcp/AgentsConsole'
import { LiveResolution } from './components/tcp/LiveResolution'
import { Escalations } from './components/tcp/Escalations'

type Screen = 'setup' | 'knowledge' | 'agents' | 'live' | 'escalations'

const NAV: { id: Screen; label: string; icon: string }[] = [
  { id: 'setup',       label: 'Setup',            icon: '⚙️' },
  { id: 'knowledge',   label: 'Knowledge',         icon: '📚' },
  { id: 'agents',      label: 'Agents',            icon: '🤖' },
  { id: 'live',        label: 'Live Resolution',   icon: '⚡' },
  { id: 'escalations', label: 'Escalations',       icon: '⚠️' },
]

export default function App() {
  const [active, setActive] = useState<Screen>('setup')

  return (
    <div className="flex h-screen overflow-hidden bg-white">
      {/* Sidebar */}
      <aside className="w-56 border-r border-gray-200 flex flex-col bg-gray-50 flex-shrink-0">
        {/* Brand */}
        <div className="px-4 py-5 border-b border-gray-200">
          <div className="font-bold text-gray-900 text-base leading-tight">TCP</div>
          <div className="text-xs text-gray-400 mt-0.5">Knowledge Platform</div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 overflow-y-auto">
          {NAV.map(n => (
            <button key={n.id} onClick={() => setActive(n.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors
                ${active === n.id
                  ? 'bg-blue-600 text-white font-medium'
                  : 'text-gray-600 hover:bg-gray-100'}`}>
              <span>{n.icon}</span>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-gray-200 text-xs text-gray-400">
          Demo mode · Simulator active
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        {active === 'setup'       && <SetupWizard />}
        {active === 'knowledge'   && <KnowledgeExplorer />}
        {active === 'agents'      && <AgentsConsole />}
        {active === 'live'        && <LiveResolution />}
        {active === 'escalations' && <Escalations />}
      </main>
    </div>
  )
}
