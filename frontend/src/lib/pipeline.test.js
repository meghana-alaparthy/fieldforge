import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createEventBus,
  retrieve,
  draftPlan,
  runPipeline,
  MAX_ATTEMPTS,
} from './pipeline.js'

function baseRequest(overrides = {}) {
  return {
    title: 'Pump vibration high',
    site: 'Warehouse B',
    category: 'inspection',
    priority: 'high',
    description: 'Centrifugal pump motor is vibrating and leaking at the seal',
    requester: 'Dana',
    ...overrides,
  }
}

test('retrieve finds the pump guide for a pump request', () => {
  const matches = retrieve(baseRequest())
  assert.equal(matches[0].title, 'Pump inspection checklist')
})

test('draftPlan is grounded in matched entries only', () => {
  const draft = draftPlan(baseRequest({
    title: 'Replace HVAC filter',
    description: 'Airflow is weak at the vents, filter looks clogged',
    category: 'repair',
  }))
  assert.ok(draft.plan.includes('HVAC filter replacement'))
  assert.ok(draft.plan.includes('airflow arrow'))
  assert.deepEqual(draft.sourceTitles, ['HVAC filter replacement'])
})

test('unknown request falls back to the general site-visit entry', () => {
  const draft = draftPlan(baseRequest({
    title: 'Check the fence line',
    description: 'Walk the boundary and note any damage',
    category: 'survey',
  }))
  assert.ok(draft.plan.includes('general site-visit'))
  assert.deepEqual(draft.sourceTitles, ['General site visit'])
})

test('runPipeline ends NOTIFIED with a full timeline', () => {
  const bus = createEventBus()
  const seen = []
  bus.subscribe('request.submitted', (e) => seen.push(e.type))
  bus.subscribe('request.notified', (e) => seen.push(e.type))
  const result = runPipeline(bus, baseRequest(), () => {})
  assert.equal(result.status, 'NOTIFIED')
  assert.ok(result.plan.includes('Pump inspection checklist'))
  assert.deepEqual(seen, ['request.submitted', 'request.notified'])
  assert.equal(bus.eventsOfType('request.queued').length, 1)
  assert.equal(bus.deadLetterEvents().length, 0)
})

test('transient failures retry and still succeed', () => {
  const bus = createEventBus()
  const result = runPipeline(bus, baseRequest(), () => {}, 2)
  assert.equal(result.status, 'NOTIFIED')
  const retries = result.timeline.filter((t) => t.note.includes('retrying')).length
  assert.equal(retries, 2)
})

test('persistent failure marks the request FAILED after three attempts', () => {
  const bus = createEventBus()
  const result = runPipeline(bus, baseRequest(), () => {}, 10)
  assert.equal(result.status, 'FAILED')
  assert.equal(bus.eventsOfType('request.failed').length, 1)
  assert.equal(MAX_ATTEMPTS, 3)
})

test('a throwing handler goes to the dead-letter list', () => {
  const bus = createEventBus()
  const seen = []
  bus.subscribe('request.queued', () => { throw new Error('boom') })
  bus.subscribe('request.queued', () => seen.push('ran'))
  bus.publish({ type: 'request.queued', requestId: 'x' })
  assert.deepEqual(seen, ['ran'])
  assert.equal(bus.deadLetterEvents().length, 1)
})
