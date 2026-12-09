import { useState } from 'react'
import { CATEGORIES, PRIORITIES } from '../data/seed.js'

export default function RequestForm({ onSubmit }) {
  const [form, setForm] = useState({
    title: '',
    site: '',
    category: 'inspection',
    priority: 'medium',
    description: '',
    requester: '',
  })

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function submit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    onSubmit(form)
    setForm({ title: '', site: '', category: 'inspection', priority: 'medium', description: '', requester: '' })
  }

  return (
    <form className="card form" onSubmit={submit}>
      <h2>New field request</h2>
      <label>
        Title
        <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Pump vibration high on Line 2" required />
      </label>
      <div className="row">
        <label>
          Site
          <input value={form.site} onChange={(e) => set('site', e.target.value)} placeholder="e.g. Warehouse B" />
        </label>
        <label>
          Requested by
          <input value={form.requester} onChange={(e) => set('requester', e.target.value)} placeholder="Your name" />
        </label>
      </div>
      <div className="row">
        <label>
          Category
          <select value={form.category} onChange={(e) => set('category', e.target.value)}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>
          Priority
          <select value={form.priority} onChange={(e) => set('priority', e.target.value)}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </label>
      </div>
      <label>
        Description
        <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} placeholder="What is happening on site? The more detail, the better the plan." />
      </label>
      <button type="submit" className="primary">Submit request</button>
    </form>
  )
}
