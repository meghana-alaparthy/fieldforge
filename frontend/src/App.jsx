import { useEffect, useState } from 'react'
import RequestForm from './components/RequestForm.jsx'
import RequestList from './components/RequestList.jsx'
import RequestDetail from './components/RequestDetail.jsx'
import { seedRequests } from './data/seed.js'
import { createEventBus, runPipeline } from './lib/pipeline.js'

const API_BASE = '/api/requests'
const bus = createEventBus()

async function backendUp() {
  try {
    const res = await fetch(API_BASE)
    return res.ok
  } catch {
    return false
  }
}

export default function App() {
  const [requests, setRequests] = useState(() => {
    try {
      const saved = localStorage.getItem('fieldforge-requests')
      return saved ? JSON.parse(saved) : seedRequests
    } catch {
      return seedRequests
    }
  })
  const [selectedId, setSelectedId] = useState(seedRequests[0].id)
  const [filter, setFilter] = useState('all')
  const [mode, setMode] = useState('local')

  useEffect(() => {
    localStorage.setItem('fieldforge-requests', JSON.stringify(requests))
  }, [requests])

  useEffect(() => {
    backendUp().then((up) => {
      if (!up) return
      setMode('server')
      fetch(API_BASE)
        .then((r) => r.json())
        .then((serverRequests) => {
          if (Array.isArray(serverRequests) && serverRequests.length > 0) {
            setRequests(serverRequests)
          }
        })
        .catch(() => setMode('local'))
    })
  }, [])

  function upsert(updated) {
    setRequests((prev) => {
      const exists = prev.some((r) => r.id === updated.id)
      return exists
        ? prev.map((r) => (r.id === updated.id ? { ...updated } : r))
        : [updated, ...prev]
    })
  }

  async function submit(form) {
    if (mode === 'server') {
      try {
        const res = await fetch(API_BASE, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        })
        if (!res.ok) throw new Error('server rejected the request')
        const saved = await res.json()
        upsert(saved)
        setSelectedId(saved.id)
        return
      } catch {
        setMode('local')
      }
    }
    const request = { ...form, timeline: [] }
    setSelectedId(request.id ?? null)
    runPipeline(bus, request, (updated) => {
      upsert({ ...updated })
      setSelectedId(updated.id)
    })
  }

  const selected = requests.find((r) => r.id === selectedId) ?? requests[0]
  const visible = filter === 'all' ? requests : requests.filter((r) => r.status === filter)
  const counts = requests.reduce((acc, r) => {
    acc[r.status] = (acc[r.status] || 0) + 1
    return acc
  }, {})

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>FieldForge</h1>
          <p className="subtitle">Serverless GenAI field portal — submit a job, get a grounded plan, watch it move through the pipeline.</p>
        </div>
        <span className={`mode ${mode}`}>{mode === 'server' ? 'Connected to server' : 'Local demo mode'}</span>
      </header>

      <main className="layout">
        <section className="left">
          <RequestForm onSubmit={submit} />
          <div className="filters">
            <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
              All ({requests.length})
            </button>
            {['SUBMITTED', 'QUEUED', 'PROCESSING', 'PLAN_READY', 'NOTIFIED', 'FAILED'].map((s) => (
              <button key={s} className={filter === s ? 'active' : ''} onClick={() => setFilter(s)}>
                {s} ({counts[s] || 0})
              </button>
            ))}
          </div>
          <RequestList requests={visible} selectedId={selected?.id} onSelect={setSelectedId} />
        </section>
        <section className="right">
          {selected ? <RequestDetail request={selected} /> : <p className="empty">No requests yet. Submit one to get started.</p>}
        </section>
      </main>

      <footer className="footer">
        <p>Pipeline: submit → queue → process → notify, with up to 3 processing retries. Plans are drafted from a seeded field guide — no external model calls.</p>
      </footer>
    </div>
  )
}
