// Field knowledge base. Mirrors the backend seed data in
// backend/src/main/java/com/fieldforge/service/KnowledgeBase.java.
// The assistant only ever answers from these entries.

export const KNOWLEDGE_BASE = [
  {
    id: 'kb-pump-inspection',
    title: 'Pump inspection checklist',
    keywords: ['pump', 'motor', 'vibration', 'leak', 'pressure', 'inspection'],
    summary: 'Routine inspection for centrifugal pumps and motors.',
    steps: [
      'Check for leaks around seals and flanges, and note any drips.',
      'Measure vibration and bearing temperature against the last reading.',
      'Verify suction and discharge pressure are within the normal range.',
      'Listen for unusual noise and check the coupling guard is in place.',
      'Log readings and flag anything outside the normal range for follow-up.',
    ],
  },
  {
    id: 'kb-hvac-filter',
    title: 'HVAC filter replacement',
    keywords: ['hvac', 'filter', 'air', 'vent', 'airflow', 'coil'],
    summary: 'Replacing air filters and checking airflow on HVAC units.',
    steps: [
      'Shut the unit down and note the filter size and type before removing it.',
      'Inspect the old filter for dust load and any damage to the frame.',
      'Fit the new filter with the airflow arrow pointing the right way.',
      'Restart the unit and check airflow at the nearest vent.',
      'Record the change date so the next replacement is scheduled on time.',
    ],
  },
  {
    id: 'kb-solar-cleaning',
    title: 'Solar panel cleaning and check',
    keywords: ['solar', 'panel', 'inverter', 'cleaning', 'output'],
    summary: 'Cleaning solar panels and verifying inverter output.',
    steps: [
      'Check inverter output against the expected yield for the time of day.',
      'Clean panels with water and a soft brush; never use abrasive tools.',
      'Look for cracked glass, loose mounts, or damaged wiring.',
      'Clear debris and vegetation shading any part of the array.',
      'Re-check output after cleaning and record the before/after numbers.',
    ],
  },
  {
    id: 'kb-concrete-crack',
    title: 'Concrete crack assessment',
    keywords: ['concrete', 'crack', 'foundation', 'wall', 'structural'],
    summary: 'Assessing cracks in concrete walls, floors, and foundations.',
    steps: [
      'Measure the crack width and length, and photograph it with a scale.',
      'Note whether the crack is vertical, horizontal, or diagonal.',
      'Check for water seepage, displacement, or fresh dust along the crack.',
      'Compare with any earlier records to see if it has grown.',
      'Flag cracks wider than 3 mm or showing movement for a structural review.',
    ],
  },
  {
    id: 'kb-electrical-panel',
    title: 'Electrical panel safety check',
    keywords: ['electrical', 'panel', 'breaker', 'wiring', 'voltage', 'safety'],
    summary: 'Safety inspection for electrical distribution panels.',
    steps: [
      'Only a qualified person opens a live panel; de-energize where possible.',
      'Check breakers are labelled and none are tripped or discoloured.',
      'Look for burnt smells, scorch marks, or loose wiring.',
      'Verify the panel cover and dead-front are secure after inspection.',
      'Record any breaker that trips repeatedly and raise it for repair.',
    ],
  },
  {
    id: 'kb-general-site-visit',
    title: 'General site visit',
    keywords: ['visit', 'site', 'survey', 'general', 'assessment'],
    summary: 'Fallback guidance for a general site visit or survey.',
    steps: [
      'Confirm the site contact and access arrangements before travelling.',
      'Walk the site and photograph anything relevant to the request.',
      'Note safety hazards and any equipment that needs attention.',
      'Write up findings the same day while details are fresh.',
      'Share the summary with the requester and agree next steps.',
    ],
  },
]

export const CATEGORIES = ['inspection', 'repair', 'installation', 'survey']
export const PRIORITIES = ['low', 'medium', 'high', 'urgent']

export const STAGES = ['SUBMITTED', 'QUEUED', 'PROCESSING', 'PLAN_READY', 'NOTIFIED']

export const seedRequests = [
  {
    id: 'a1b2c3d4',
    title: 'Pump vibration high on Line 2',
    site: 'Warehouse B',
    category: 'inspection',
    priority: 'high',
    description: 'Centrifugal pump motor is vibrating more than usual and leaking at the seal.',
    requester: 'Dana',
    status: 'NOTIFIED',
    createdAt: '2026-12-08T08:15:00Z',
    plan: null,
    sources: ['Pump inspection checklist'],
    timeline: [
      { stage: 'SUBMITTED', note: 'Request received', at: '2026-12-08T08:15:00Z' },
      { stage: 'QUEUED', note: 'Placed on the processing queue', at: '2026-12-08T08:15:01Z' },
      { stage: 'PROCESSING', note: 'Processing, attempt 1 of 3', at: '2026-12-08T08:15:02Z' },
      { stage: 'PLAN_READY', note: 'Assistant drafted a plan from the field guide', at: '2026-12-08T08:15:03Z' },
      { stage: 'NOTIFIED', note: 'Notification sent to Dana: plan ready for "Pump vibration high on Line 2"', at: '2026-12-08T08:15:04Z' },
    ],
  },
  {
    id: 'e5f6g7h8',
    title: 'Replace HVAC filters, 3rd floor',
    site: 'Office Tower',
    category: 'repair',
    priority: 'medium',
    description: 'Airflow is weak at the vents on the third floor; filters look clogged.',
    requester: 'Ravi',
    status: 'PLAN_READY',
    createdAt: '2026-12-08T09:40:00Z',
    plan: null,
    sources: ['HVAC filter replacement'],
    timeline: [
      { stage: 'SUBMITTED', note: 'Request received', at: '2026-12-08T09:40:00Z' },
      { stage: 'QUEUED', note: 'Placed on the processing queue', at: '2026-12-08T09:40:01Z' },
      { stage: 'PROCESSING', note: 'Processing, attempt 1 of 3', at: '2026-12-08T09:40:02Z' },
      { stage: 'PLAN_READY', note: 'Assistant drafted a plan from the field guide', at: '2026-12-08T09:40:03Z' },
    ],
  },
  {
    id: 'i9j0k1l2',
    title: 'Crack in the loading dock wall',
    site: 'Depot East',
    category: 'survey',
    priority: 'urgent',
    description: 'Diagonal crack running down the concrete wall by the loading dock, about 2 mm wide.',
    requester: 'Priya',
    status: 'QUEUED',
    createdAt: '2026-12-08T10:05:00Z',
    plan: null,
    sources: [],
    timeline: [
      { stage: 'SUBMITTED', note: 'Request received', at: '2026-12-08T10:05:00Z' },
      { stage: 'QUEUED', note: 'Placed on the processing queue', at: '2026-12-08T10:05:01Z' },
    ],
  },
]
