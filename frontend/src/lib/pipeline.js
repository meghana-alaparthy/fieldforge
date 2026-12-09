// Local pipeline: mirrors the Java backend so the UI runs end to end
// without the server. Same event names, same stages, same retry rules:
// submit -> queue -> process -> notify, up to 3 processing attempts.

import { KNOWLEDGE_BASE } from '../data/seed.js'

export const MAX_ATTEMPTS = 3

export function createEventBus() {
  const subscribers = new Map()
  const published = []
  const deadLetter = []
  return {
    publish(event) {
      published.push(event)
      for (const handler of subscribers.get(event.type) ?? []) {
        try {
          handler(event)
        } catch {
          deadLetter.push(event)
        }
      }
    },
    subscribe(type, handler) {
      if (!subscribers.has(type)) subscribers.set(type, [])
      subscribers.get(type).push(handler)
    },
    publishedEvents: () => [...published],
    deadLetterEvents: () => [...deadLetter],
    eventsOfType: (type) => published.filter((e) => e.type === type),
  }
}

// Keyword-overlap retrieval over the seeded knowledge base.
export function retrieve(request) {
  const text = [request.title, request.description, request.category]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  const scored = KNOWLEDGE_BASE.filter((e) => e.id !== 'kb-general-site-visit')
    .map((entry) => ({
      entry,
      score: entry.keywords.filter((k) => text.includes(k)).length,
    }))
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((s) => s.entry)
  if (scored.length > 0) return scored
  return KNOWLEDGE_BASE.filter((e) => e.id === 'kb-general-site-visit')
}

export function draftPlan(request) {
  const matches = retrieve(request)
  let plan = `Plan for "${request.title}"`
  if (request.site) plan += ` at ${request.site}`
  plan += '.\n\n'
  if (matches.length === 1 && matches[0].id === 'kb-general-site-visit') {
    plan += 'No close match was found in the field guide, so this follows the general site-visit checklist.\n\n'
  }
  let step = 1
  for (const entry of matches) {
    plan += `From "${entry.title}":\n`
    for (const s of entry.steps) plan += `${step++}. ${s}\n`
    plan += '\n'
  }
  plan += `Category: ${request.category} | Priority: ${request.priority}.`
  return { plan: plan.trim(), sourceTitles: matches.map((m) => m.title) }
}

function newId() {
  return Math.random().toString(36).slice(2, 10)
}

function stamp(request, stage, note) {
  request.timeline.push({ stage, note, at: new Date().toISOString() })
}

// Runs one request through the pipeline on the given bus. `onUpdate` is
// called after every stage so the UI can re-render the timeline live.
// `failAttempts` forces that many transient processing failures (tests).
export function runPipeline(bus, request, onUpdate, failAttempts = 0) {
  request.id = request.id ?? newId()
  request.status = 'SUBMITTED'
  request.createdAt = request.createdAt ?? new Date().toISOString()
  request.timeline = request.timeline ?? []
  stamp(request, 'SUBMITTED', 'Request received')
  bus.publish({ type: 'request.submitted', requestId: request.id })

  request.status = 'QUEUED'
  stamp(request, 'QUEUED', 'Placed on the processing queue')
  bus.publish({ type: 'request.queued', requestId: request.id })
  onUpdate(request)

  let attempt = 0
  let remainingFailures = failAttempts
  while (attempt < MAX_ATTEMPTS) {
    attempt++
    request.status = 'PROCESSING'
    stamp(request, 'PROCESSING', `Processing, attempt ${attempt} of ${MAX_ATTEMPTS}`)
    onUpdate(request)
    try {
      if (remainingFailures > 0) {
        remainingFailures--
        throw new Error('simulated transient failure')
      }
      const draft = draftPlan(request)
      request.plan = draft.plan
      request.sources = draft.sourceTitles
      request.status = 'PLAN_READY'
      stamp(request, 'PLAN_READY', 'Assistant drafted a plan from the field guide')
      bus.publish({ type: 'request.processed', requestId: request.id })
      onUpdate(request)

      const note = `Notification sent to ${request.requester}: plan ready for "${request.title}"`
      request.status = 'NOTIFIED'
      stamp(request, 'NOTIFIED', note)
      bus.publish({ type: 'request.notified', requestId: request.id })
      onUpdate(request)
      return request
    } catch (err) {
      stamp(request, 'PROCESSING', `Attempt ${attempt} failed (${err.message}), retrying`)
      if (attempt >= MAX_ATTEMPTS) {
        request.status = 'FAILED'
        stamp(request, 'FAILED', `Processing failed after ${MAX_ATTEMPTS} attempts`)
        bus.publish({ type: 'request.failed', requestId: request.id, reason: err.message })
        onUpdate(request)
      }
    }
  }
  return request
}
