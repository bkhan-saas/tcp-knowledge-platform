import { useState } from 'react'

const PRODUCTS = [
  'TimeClock Plus','Humanity Schedule','Aladtec','InstaSub','ScheduleAnywhere','WhenToWork',
]

const STEPS = ['Products','Connection','Taxonomy','Confidence','Go Live']

export function SetupWizard() {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<string[]>(['Humanity Schedule'])
  const [connection, setConnection] = useState<'simulator'|'salesforce'>('simulator')
  const [threshold, setThreshold] = useState(75)
  const [done, setDone] = useState(false)

  function toggle(p: string) {
    setSelected(s => s.includes(p) ? s.filter(x => x !== p) : [...s, p])
  }

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <div className="text-5xl">✅</div>
        <h2 className="text-2xl font-semibold text-gray-800">You're live in demo mode!</h2>
        <p className="text-gray-500 text-center max-w-md">
          The simulator connector is active. Use <strong>Live Resolution</strong> in the sidebar to run sample inquiries end-to-end.
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto py-10 px-4">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-10">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-semibold
              ${i < step ? 'bg-blue-600 text-white' : i === step ? 'bg-blue-100 text-blue-700 border-2 border-blue-600' : 'bg-gray-100 text-gray-400'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`text-sm hidden sm:block ${i === step ? 'font-semibold text-blue-700' : 'text-gray-400'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 ${i < step ? 'bg-blue-600' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      {/* Step 0 — Pick products */}
      {step === 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-1">Which TCP products do you support?</h2>
          <p className="text-gray-500 mb-6 text-sm">Select all that apply. You can change this later.</p>
          <div className="grid grid-cols-2 gap-3">
            {PRODUCTS.map(p => (
              <button key={p} onClick={() => toggle(p)}
                className={`rounded-xl border p-4 text-left transition-all
                  ${selected.includes(p) ? 'border-blue-500 bg-blue-50 text-blue-800 font-medium' : 'border-gray-200 hover:border-gray-300 text-gray-700'}`}>
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 1 — Connection */}
      {step === 1 && (
        <div>
          <h2 className="text-xl font-semibold mb-1">Choose your channel connector</h2>
          <p className="text-gray-500 mb-6 text-sm">The Simulator is preselected — it works out of the box with no credentials.</p>
          <div className="flex flex-col gap-3">
            {(['simulator','salesforce'] as const).map(k => (
              <button key={k} onClick={() => setConnection(k)}
                className={`rounded-xl border p-4 text-left transition-all
                  ${connection === k ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'}`}>
                <div className="font-semibold capitalize">{k === 'simulator' ? '🧪 Demo Simulator' : '☁️ Salesforce'}</div>
                <div className="text-sm text-gray-500 mt-1">
                  {k === 'simulator' ? 'Preloaded sample inquiries — no setup needed.' : 'Pulls live Cases via OAuth. Requires credentials in the next section.'}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 2 — Taxonomy */}
      {step === 2 && (
        <div>
          <h2 className="text-xl font-semibold mb-1">Confirm product taxonomy</h2>
          <p className="text-gray-500 mb-6 text-sm">Your knowledge base is organized by Product → Module → Feature. Here's what's preloaded for your selected products.</p>
          <div className="bg-gray-50 rounded-xl border border-gray-200 divide-y">
            {selected.map(p => (
              <div key={p} className="px-4 py-3">
                <div className="font-semibold text-gray-800">{p}</div>
                <div className="text-sm text-gray-500 mt-1">
                  {p === 'Humanity Schedule'
                    ? 'Modules: Get Started, Configuration, Scheduling, Mobile, Reports, Billing, Clock In/Out, FAQ, Integrations'
                    : 'Default modules will be seeded on first ingest.'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Step 3 — Confidence */}
      {step === 3 && (
        <div>
          <h2 className="text-xl font-semibold mb-1">Set auto-reply confidence threshold</h2>
          <p className="text-gray-500 mb-6 text-sm">
            When the AI's confidence is below this level, the inquiry is escalated to a human agent instead of being sent automatically.
          </p>
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-6">
            <div className="flex justify-between mb-2 text-sm font-medium">
              <span>More escalations</span>
              <span className="text-blue-700 text-xl font-bold">{threshold}%</span>
              <span>More auto-replies</span>
            </div>
            <input type="range" min={50} max={95} step={5} value={threshold}
              onChange={e => setThreshold(Number(e.target.value))}
              className="w-full accent-blue-600" />
            <p className="text-xs text-gray-400 mt-3 text-center">
              {threshold >= 85 ? 'Conservative — most responses reviewed by humans.' :
               threshold >= 70 ? 'Balanced — recommended for most teams.' :
               'Aggressive — more auto-replies, less human review.'}
            </p>
          </div>
        </div>
      )}

      {/* Step 4 — Go live */}
      {step === 4 && (
        <div>
          <h2 className="text-xl font-semibold mb-1">Ready to go</h2>
          <p className="text-gray-500 mb-6 text-sm">Here's a summary of your setup. Click the button below to activate demo mode.</p>
          <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 space-y-3 text-sm">
            <div><span className="text-gray-500 w-32 inline-block">Products:</span> <span className="font-medium">{selected.join(', ')}</span></div>
            <div><span className="text-gray-500 w-32 inline-block">Connector:</span> <span className="font-medium capitalize">{connection}</span></div>
            <div><span className="text-gray-500 w-32 inline-block">Threshold:</span> <span className="font-medium">{threshold}% confidence</span></div>
            <div><span className="text-gray-500 w-32 inline-block">Mode:</span> <span className="font-medium text-green-600">Demo / Simulator</span></div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex justify-between mt-8">
        <button onClick={() => setStep(s => s - 1)} disabled={step === 0}
          className="px-5 py-2 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-30 transition-all">
          Back
        </button>
        {step < STEPS.length - 1
          ? <button onClick={() => setStep(s => s + 1)}
              className="px-5 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 transition-all">
              Continue
            </button>
          : <button onClick={() => setDone(true)}
              className="px-6 py-2 rounded-lg bg-green-600 text-white font-semibold hover:bg-green-700 transition-all">
              Go Live in Demo Mode 🚀
            </button>
        }
      </div>
    </div>
  )
}
