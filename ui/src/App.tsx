import { useEffect, useState } from 'react'
import { sendToJuce, onMessageFromJuce, type JuceMessage } from './juce-bridge'
import './App.css'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Parameter {
  id: string
  name: string
  value: number   // 0.0 – 1.0 normalised
  min: number
  max: number
  unit: string
}

// ─── Default parameters (replaced at runtime by JUCE) ────────────────────────

const DEFAULT_PARAMS: Parameter[] = [
  { id: 'gain',    name: 'Gain',    value: 0.75, min: 0, max: 1,   unit: '' },
  { id: 'freq',    name: 'Freq',    value: 0.5,  min: 20, max: 20000, unit: 'Hz' },
  { id: 'q',       name: 'Q',       value: 0.3,  min: 0.1, max: 10, unit: '' },
  { id: 'mix',     name: 'Mix',     value: 1.0,  min: 0, max: 1,   unit: '' },
]

// ─── Knob component ───────────────────────────────────────────────────────────

function Knob({ param, onChange }: { param: Parameter; onChange: (id: string, value: number) => void }) {
  const pct = ((param.value - param.min) / (param.max - param.min)) * 100
  const angle = -135 + (pct / 100) * 270   // -135° to +135°

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    onChange(param.id, Number(e.target.value))
  }

  return (
    <div className="knob-wrapper">
      <div
        className="knob"
        style={{ transform: `rotate(${angle}deg)` }}
        aria-label={param.name}
      >
        <div className="knob-indicator" />
      </div>
      <input
        type="range"
        min={param.min}
        max={param.max}
        step={(param.max - param.min) / 1000}
        value={param.value}
        onChange={handleChange}
        aria-label={param.name}
        className="knob-range"
      />
      <span className="knob-label">{param.name}</span>
      <span className="knob-value">
        {param.max > 100
          ? Math.round(param.value)
          : param.value.toFixed(2)}
        {param.unit && ` ${param.unit}`}
      </span>
    </div>
  )
}

// ─── App ──────────────────────────────────────────────────────────────────────

function App() {
  const [params, setParams] = useState<Parameter[]>(DEFAULT_PARAMS)

  // Listen for parameter updates pushed from JUCE
  useEffect(() => {
    return onMessageFromJuce((msg: JuceMessage) => {
      if (msg.type === 'paramUpdate') {
        const { id, value } = msg.payload as { id: string; value: number }
        setParams((prev) =>
          prev.map((p) => (p.id === id ? { ...p, value } : p))
        )
      }

      if (msg.type === 'allParams') {
        setParams(msg.payload as Parameter[])
      }
    })
  }, [])

  // Request current parameter state on mount
  useEffect(() => {
    sendToJuce({ type: 'requestParams' })
  }, [])

  function handleParamChange(id: string, value: number) {
    setParams((prev) => prev.map((p) => (p.id === id ? { ...p, value } : p)))
    sendToJuce({ type: 'paramChange', payload: { id, value } })
  }

  return (
    <div className="plugin-container">
      <header className="plugin-header">
        <h1 className="plugin-title">My VST Plugin</h1>
      </header>

      <main className="plugin-body">
        <div className="knob-row">
          {params.map((p) => (
            <Knob key={p.id} param={p} onChange={handleParamChange} />
          ))}
        </div>
      </main>
    </div>
  )
}

export default App
