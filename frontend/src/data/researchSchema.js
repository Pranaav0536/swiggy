export const SURVEY_QUESTIONS = [
  {
    id: 'ordering_frequency',
    label: 'How often do you order meals through food delivery apps during a typical academic week?',
    type: 'single',
    options: [
      'Rarely (<1/week)',
      '1-2 times/week',
      '3-5 times/week',
      '6+ times/week',
    ],
  },
  {
    id: 'typical_budget',
    label: 'What is your typical budget per meal when ordering food online?',
    type: 'single',
    options: ['Under ₹100', '₹100-₹150', '₹151-₹250', 'Above ₹250'],
  },
  {
    id: 'discovery_method',
    label: 'How do you usually discover restaurants when ordering everyday meals?',
    type: 'single',
    options: [
      'App search & budget filters',
      'Friend/hostel recommendations',
      'Previously ordered list',
      'Discounts & offers tab',
    ],
  },
  {
    id: 'selection_factors',
    label: 'Which factors influence your choice when picking a restaurant? (Select all that apply)',
    type: 'multi',
    options: [
      'Price & discounts',
      'Delivery time',
      'Star rating',
      'Portion size',
      'Hygiene / cleanliness info',
      'Past experience',
    ],
  },
  {
    id: 'rating_trust_hygiene',
    label:
      'To what extent do you feel existing star ratings tell you about a restaurant’s kitchen hygiene and food safety?',
    type: 'single',
    options: ['Not at all', 'Slightly', 'Moderately', 'Very much', 'Unsure'],
  },
  {
    id: 'hygiene_check_frequency',
    label:
      'Before placing an order, how often do you check whether a restaurant has a valid FSSAI licence or hygiene rating?',
    type: 'single',
    options: ['Never', 'Rarely', 'Sometimes', 'Often', 'Always'],
  },
  {
    id: 'quality_incident',
    label:
      'In the past 3 months, have you experienced any food-quality or packaging issue with a delivery order?',
    type: 'single',
    options: [
      'No issues',
      'Packaging leak / tampering',
      'Stale or spoiled food',
      'Foreign object',
      'Suspected hygiene issue',
    ],
  },
  {
    id: 'complaint_resolution',
    label:
      'If you reported a food-quality issue, how satisfied were you with the resolution process?',
    type: 'single',
    options: [
      'Not applicable',
      'Very dissatisfied',
      'Dissatisfied',
      'Neutral',
      'Satisfied',
    ],
  },
  {
    id: 'safety_info_interest',
    label:
      'How useful would verified, clearly sourced food-safety information be when choosing an affordable restaurant?',
    type: 'single',
    options: ['Not useful', 'Slightly useful', 'Moderately useful', 'Very useful', 'Essential'],
  },
  {
    id: 'feature_preferences',
    label: 'Which of the following features, if any, would you find most helpful? (Select all that apply)',
    type: 'multi',
    options: [
      'FSSAI & hygiene badge',
      'Verified improvement history',
      'Photo-supported reporting',
      'Complaint status tracking',
      'Affordable + verified filter',
    ],
  },
]

export const INTERVIEW_GUIDE = [
  {
    id: 'routine',
    topic: 'Routine & Budget',
    prompt:
      'Walk me through the last time you ordered an affordable meal on campus. How did you pick the place?',
  },
  {
    id: 'uncertainty',
    topic: 'Uncertainty & Trade-offs',
    prompt:
      'When ordering from a budget restaurant you have not tried before, what questions or concerns, if any, come to mind?',
  },
  {
    id: 'incidents',
    topic: 'Past Incidents',
    prompt:
      'Tell me about a time an order did not meet your expectations in terms of quality, packaging, or hygiene. What did you do next?',
  },
  {
    id: 'feedback_loop',
    topic: 'Post-Complaint Feedback',
    prompt:
      'Did you feel your feedback led to any visible change at the restaurant, or did you simply stop ordering there?',
  },
  {
    id: 'trust_signals',
    topic: 'Transparency Expectations',
    prompt:
      'What kind of food-safety information would you actually trust, and what would make you skeptical?',
  },
]

export const CSV_TEMPLATE = [
  'respondent_id,ordering_frequency,typical_budget,discovery_method,selection_factors,rating_trust_hygiene,hygiene_check_frequency,quality_incident,complaint_resolution,safety_info_interest,feature_preferences,qualitative_note',
  'R-001,3-5 times/week,₹100-₹150,App search & budget filters,Price & discounts;Star rating;Hygiene / cleanliness info,Slightly,Rarely,Packaging leak / tampering,Neutral,Very useful,FSSAI & hygiene badge;Affordable + verified filter,"Sample format row - replace with genuine survey data"',
].join('\n')

function splitCsvLine(line) {
  const result = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

export function parseResearchCsv(csvText) {
  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
  if (lines.length < 2) {
    throw new Error('CSV must include a header row and at least one response row.')
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase())
  const records = []

  for (let i = 1; i < lines.length; i += 1) {
    const cols = splitCsvLine(lines[i])
    const row = {}
    headers.forEach((h, idx) => {
      row[h] = cols[idx] || ''
    })

    records.push({
      id: row.respondent_id || `CSV-${Date.now()}-${i}`,
      ordering_frequency: row.ordering_frequency || 'Unspecified',
      typical_budget: row.typical_budget || 'Unspecified',
      discovery_method: row.discovery_method || 'Unspecified',
      selection_factors: row.selection_factors
        ? row.selection_factors.split(';').map((s) => s.trim()).filter(Boolean)
        : [],
      rating_trust_hygiene: row.rating_trust_hygiene || 'Unspecified',
      hygiene_check_frequency: row.hygiene_check_frequency || 'Unspecified',
      quality_incident: row.quality_incident || 'Unspecified',
      complaint_resolution: row.complaint_resolution || 'Not applicable',
      safety_info_interest: row.safety_info_interest || 'Unspecified',
      feature_preferences: row.feature_preferences
        ? row.feature_preferences.split(';').map((s) => s.trim()).filter(Boolean)
        : [],
      qualitative_note: row.qualitative_note || '',
      source: 'csv_import',
      created_at: new Date().toISOString(),
    })
  }

  return records
}

export function aggregateResearchCounts(responses, field, isArray = false) {
  const counts = {}
  responses.forEach((item) => {
    const val = item[field]
    if (isArray && Array.isArray(val)) {
      val.forEach((entry) => {
        if (entry) counts[entry] = (counts[entry] || 0) + 1
      })
    } else if (val && val !== 'Unspecified') {
      counts[val] = (counts[val] || 0) + 1
    }
  })

  return Object.entries(counts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
}
