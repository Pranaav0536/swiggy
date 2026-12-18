import { useEffect, useState } from 'react'
import {
  BarChart3,
  ClipboardList,
  Download,
  FileSpreadsheet,
  Lightbulb,
  MessageSquareText,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Dropdown,
  Input,
  Notification,
  StatusBadge,
  Table,
} from '../components/ui'
import {
  CSV_TEMPLATE,
  INTERVIEW_GUIDE,
  SURVEY_QUESTIONS,
  aggregateResearchCounts,
  parseResearchCsv,
} from '../data/researchSchema'

const STORAGE_KEY = 'foodtrust_campus_research_v1'

const INITIAL_FORM = {
  ordering_frequency: '',
  typical_budget: '',
  discovery_method: '',
  selection_factors: [],
  rating_trust_hygiene: '',
  hygiene_check_frequency: '',
  quality_incident: '',
  complaint_resolution: '',
  safety_info_interest: '',
  feature_preferences: [],
  qualitative_note: '',
}

const INITIAL_INSIGHT = {
  observed_behaviour: '',
  unmet_need: '',
  supporting_evidence: '',
  product_implication: '',
  priority: 'P0',
}

function loadStoredResearch() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { responses: [], observations: [], insights: [] }
    const parsed = JSON.parse(raw)
    return {
      responses: Array.isArray(parsed.responses) ? parsed.responses : [],
      observations: Array.isArray(parsed.observations) ? parsed.observations : [],
      insights: Array.isArray(parsed.insights) ? parsed.insights : [],
    }
  } catch {
    return { responses: [], observations: [], insights: [] }
  }
}

export function ResearchPage() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [data, setData] = useState(loadStoredResearch)
  const [surveyForm, setSurveyForm] = useState(INITIAL_FORM)
  const [interviewTopic, setInterviewTopic] = useState(INTERVIEW_GUIDE[0].topic)
  const [interviewParticipant, setInterviewParticipant] = useState('')
  const [interviewNote, setInterviewNote] = useState('')
  const [insightForm, setInsightForm] = useState(INITIAL_INSIGHT)
  const [banner, setBanner] = useState(null)
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    } catch {
      // Ignore storage quota errors
    }
  }, [data])

  const selectionData = aggregateResearchCounts(data.responses, 'selection_factors', true)
  const qualityIncidentData = aggregateResearchCounts(data.responses, 'quality_incident')
  const trustData = aggregateResearchCounts(data.responses, 'rating_trust_hygiene')
  const featureData = aggregateResearchCounts(data.responses, 'feature_preferences', true)
  const safetyInterestData = aggregateResearchCounts(data.responses, 'safety_info_interest')

  const allObservations = [
    ...data.observations,
    ...data.responses
      .filter((r) => r.qualitative_note)
      .map((r) => ({
        id: `note-${r.id}`,
        topic: 'Survey Note',
        participant: r.id,
        note: r.qualitative_note,
        created_at: r.created_at,
      })),
  ]

  function handleMultiToggle(field, option) {
    setSurveyForm((prev) => {
      const exists = prev[field].includes(option)
      return {
        ...prev,
        [field]: exists
          ? prev[field].filter((item) => item !== option)
          : [...prev[field], option],
      }
    })
  }

  function handleSurveySubmit(e) {
    e.preventDefault()
    if (!surveyForm.ordering_frequency || !surveyForm.typical_budget) {
      setBanner({
        type: 'warning',
        title: 'Incomplete Survey',
        message: 'Please answer at least ordering frequency and typical meal budget before submitting.',
      })
      return
    }

    const newResponse = {
      ...surveyForm,
      id: `S-${String(data.responses.length + 1).padStart(3, '0')}`,
      source: 'direct_entry',
      created_at: new Date().toISOString(),
    }

    setData((prev) => ({
      ...prev,
      responses: [newResponse, ...prev.responses],
    }))
    setSurveyForm(INITIAL_FORM)
    setBanner({
      type: 'success',
      title: 'Survey Response Recorded',
      message: `Response ${newResponse.id} added to the campus research dataset.`,
    })
    setActiveTab('dashboard')
  }

  function handleCsvUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (event) => {
      try {
        const parsed = parseResearchCsv(String(event.target?.result || ''))
        setData((prev) => ({
          ...prev,
          responses: [...parsed, ...prev.responses],
        }))
        setBanner({
          type: 'success',
          title: 'CSV Imported',
          message: `Imported ${parsed.length} genuine survey response(s) from ${file.name}.`,
        })
      } catch (err) {
        setBanner({
          type: 'error',
          title: 'CSV Import Failed',
          message: err.message,
        })
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleDownloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'foodtrust_campus_survey_template.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  function handleAddObservation(e) {
    e.preventDefault()
    if (!interviewNote.trim()) return
    const entry = {
      id: `INT-${Date.now()}`,
      topic: interviewTopic,
      participant: interviewParticipant.trim() || 'Anonymous Student',
      note: interviewNote.trim(),
      created_at: new Date().toISOString(),
    }
    setData((prev) => ({
      ...prev,
      observations: [entry, ...prev.observations],
    }))
    setInterviewParticipant('')
    setInterviewNote('')
    setBanner({
      type: 'success',
      title: 'Interview Observation Saved',
      message: 'Qualitative note added to the research dashboard.',
    })
  }

  function handleAddInsight(e) {
    e.preventDefault()
    if (!insightForm.observed_behaviour.trim() || !insightForm.unmet_need.trim()) {
      setBanner({
        type: 'warning',
        title: 'Missing Fields',
        message: 'Please enter both Observed Behaviour and Unmet Need.',
      })
      return
    }
    const entry = {
      id: `INS-${Date.now()}`,
      ...insightForm,
      created_at: new Date().toISOString(),
    }
    setData((prev) => ({
      ...prev,
      insights: [...prev.insights, entry],
    }))
    setInsightForm(INITIAL_INSIGHT)
    setBanner({
      type: 'success',
      title: 'Insight Added',
      message: 'Product priority updated from research insight.',
    })
  }

  function handlePriorityChange(id, nextPriority) {
    setData((prev) => ({
      ...prev,
      insights: prev.insights.map((ins) =>
        ins.id === id ? { ...ins, priority: nextPriority } : ins,
      ),
    }))
  }

  function handleClearAll() {
    setData({ responses: [], observations: [], insights: [] })
    setClearConfirmOpen(false)
    setBanner({
      type: 'info',
      title: 'Research Data Cleared',
      message: 'All locally stored survey responses, interview notes, and insights were cleared.',
    })
  }

  const tabs = [
    { id: 'dashboard', label: 'Research Dashboard', icon: BarChart3 },
    { id: 'survey', label: 'Student Survey', icon: ClipboardList },
    { id: 'interviews', label: 'Interview Guide', icon: MessageSquareText },
    { id: 'insights', label: 'Insight Analysis', icon: Lightbulb },
  ]

  const sortedInsights = [...data.insights].sort((a, b) => a.priority.localeCompare(b.priority))

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-[#DDF4E8] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1E9E63]">
              <FileSpreadsheet className="h-3.5 w-3.5" />
              Layer 3 — Campus Primary Research
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2F28] sm:text-3xl">
              Campus Research &amp; Validation Hub
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-[#0F2F28]/80">
              Collect genuine student survey responses, import CSV datasets, log 1-on-1 interviews,
              and synthesize insights into FoodTrust product priorities.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" icon={Download} onClick={handleDownloadTemplate}>
              CSV Template
            </Button>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#FC8019] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#e57112]">
              <Upload className="h-4 w-4" />
              Import CSV
              <input type="file" accept=".csv,text/csv" className="hidden" onChange={handleCsvUpload} />
            </label>
            {(data.responses.length > 0 ||
              data.observations.length > 0 ||
              data.insights.length > 0) && (
              <Button
                variant="ghost"
                size="sm"
                icon={Trash2}
                onClick={() => setClearConfirmOpen(true)}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#0F2F28] text-white'
                    : 'bg-white/80 text-[#0F2F28] hover:bg-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {banner && (
        <Notification
          type={banner.type}
          title={banner.title}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardDescription>Total Survey Respondents</CardDescription>
              <p className="mt-1 text-3xl font-bold text-[#0F2F28]">{data.responses.length}</p>
              <p className="mt-1 text-xs text-gray-500">Genuine entries &amp; CSV imports</p>
            </Card>
            <Card>
              <CardDescription>Qualitative Observations</CardDescription>
              <p className="mt-1 text-3xl font-bold text-[#FC8019]">{allObservations.length}</p>
              <p className="mt-1 text-xs text-gray-500">Interview &amp; open-ended notes</p>
            </Card>
            <Card>
              <CardDescription>Synthesized Insights</CardDescription>
              <p className="mt-1 text-3xl font-bold text-[#1E9E63]">{data.insights.length}</p>
              <p className="mt-1 text-xs text-gray-500">Mapped to product priorities</p>
            </Card>
            <Card>
              <CardDescription>Data Integrity Mode</CardDescription>
              <div className="mt-2">
                <StatusBadge status="verified" label="Genuine Research Only" />
              </div>
              <p className="mt-2 text-xs text-gray-500">No simulated responses included</p>
            </Card>
          </div>

          {data.responses.length === 0 ? (
            <Card className="border-dashed border-gray-200 bg-gray-50/50 text-center" padding="p-10">
              <p className="text-base font-semibold text-[#0F2F28]">
                No campus survey responses recorded yet
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm text-gray-500">
                Use the <strong>Student Survey</strong> tab to record genuine student responses or
                click <strong>Import CSV</strong> to upload collected campus survey data.
              </p>
              <div className="mt-5 flex justify-center gap-3">
                <Button onClick={() => setActiveTab('survey')}>Open Student Survey</Button>
                <Button variant="outline" onClick={handleDownloadTemplate}>
                  Download CSV Template
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-6 lg:grid-cols-2">
              <ResearchBarCard
                title="Restaurant Selection Factors"
                description="What students weigh when picking an affordable restaurant"
                data={selectionData}
                color="#FC8019"
              />
              <ResearchBarCard
                title="Common Food-Quality Problems"
                description="Reported issues in the last 3 months"
                data={qualityIncidentData}
                color="#0F2F28"
              />
              <ResearchBarCard
                title="Trust in Existing Star Ratings for Hygiene"
                description="Whether star ratings reflect kitchen hygiene"
                data={trustData}
                color="#1E9E63"
              />
              <ResearchBarCard
                title="Feature Preferences"
                description="Most requested FoodTrust capabilities"
                data={featureData}
                color="#FC8019"
              />
            </div>
          )}

          {safetyInterestData.length > 0 && (
            <ResearchBarCard
              title="Interest in Verified Food-Safety Information"
              description="Usefulness of FSSAI, hygiene, and improvement history when ordering"
              data={safetyInterestData}
              color="#1E9E63"
            />
          )}

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Qualitative Observations</CardTitle>
                <CardDescription>Notes from student interviews and open-ended responses</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {allObservations.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No qualitative observations logged yet. Add notes in the Interview Guide tab.
                </p>
              ) : (
                <ul className="space-y-3">
                  {allObservations.map((obs) => (
                    <li
                      key={obs.id}
                      className="rounded-xl border border-gray-100 bg-gray-50/70 p-4"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-gray-500">
                        <span className="font-semibold text-[#0F2F28]">
                          {obs.topic} · {obs.participant}
                        </span>
                        <span>{new Date(obs.created_at).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-1.5 text-sm text-[#0F2F28]">{obs.note}</p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'survey' && (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Student Campus Survey (Non-Leading)</CardTitle>
              <CardDescription>
                Captures discovery behaviour, affordability, trust, incidents, and feature preferences.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSurveySubmit} className="space-y-6">
              {SURVEY_QUESTIONS.map((q, idx) => (
                <div key={q.id} className="rounded-2xl border border-gray-100 p-4">
                  <p className="text-sm font-semibold text-[#0F2F28]">
                    {idx + 1}. {q.label}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {q.options.map((opt) => {
                      const selected =
                        q.type === 'multi'
                          ? surveyForm[q.id].includes(opt)
                          : surveyForm[q.id] === opt
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            q.type === 'multi'
                              ? handleMultiToggle(q.id, opt)
                              : setSurveyForm((prev) => ({ ...prev, [q.id]: opt }))
                          }
                          className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                            selected
                              ? 'border-[#FC8019] bg-[#FFE9D6] text-[#0F2F28]'
                              : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              <Input
                label="Additional Qualitative Observation (Optional)"
                multiline
                rows={3}
                placeholder="Any specific experience or comment shared by the student..."
                value={surveyForm.qualitative_note}
                onChange={(e) =>
                  setSurveyForm((prev) => ({ ...prev, qualitative_note: e.target.value }))
                }
              />

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setSurveyForm(INITIAL_FORM)}>
                  Reset Form
                </Button>
                <Button type="submit" icon={Plus}>
                  Save Survey Response
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'interviews' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Semi-Structured Student Interview Guide</CardTitle>
                <CardDescription>
                  Neutral prompts to explore real student experiences and unmet needs
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {INTERVIEW_GUIDE.map((item, idx) => (
                <div key={item.id} className="rounded-xl bg-[#DCEEFF]/45 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0F2F28]">
                    {idx + 1}. {item.topic}
                  </p>
                  <p className="mt-1 text-sm text-[#0F2F28]/90">&ldquo;{item.prompt}&rdquo;</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Log Interview Observation</CardTitle>
                <CardDescription>
                  Record genuine qualitative findings from campus interviews
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddObservation} className="space-y-4">
                <Dropdown
                  label="Interview Topic"
                  value={interviewTopic}
                  onChange={(e) => setInterviewTopic(e.target.value)}
                  options={INTERVIEW_GUIDE.map((g) => g.topic)}
                />
                <Input
                  label="Participant Label (No PII)"
                  placeholder="e.g., 2nd-year Hostel Student #4"
                  value={interviewParticipant}
                  onChange={(e) => setInterviewParticipant(e.target.value)}
                />
                <Input
                  label="Observed Experience / Quote"
                  multiline
                  rows={4}
                  placeholder="Summarize what the student shared without leading interpretation..."
                  value={interviewNote}
                  onChange={(e) => setInterviewNote(e.target.value)}
                />
                <Button type="submit" icon={Plus}>
                  Add Qualitative Observation
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'insights' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Synthesize Research Insight</CardTitle>
                <CardDescription>
                  Connect observed campus behaviour and evidence directly to FoodTrust product priorities
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddInsight} className="grid gap-4 md:grid-cols-2">
                <Input
                  label="Observed Behaviour"
                  placeholder="What did students actually do or report?"
                  value={insightForm.observed_behaviour}
                  onChange={(e) =>
                    setInsightForm((prev) => ({ ...prev, observed_behaviour: e.target.value }))
                  }
                />
                <Input
                  label="Unmet Need"
                  placeholder="What gap or friction remains unresolved?"
                  value={insightForm.unmet_need}
                  onChange={(e) =>
                    setInsightForm((prev) => ({ ...prev, unmet_need: e.target.value }))
                  }
                />
                <Input
                  label="Supporting Evidence"
                  placeholder="e.g., 14/20 respondents or Interview #3"
                  value={insightForm.supporting_evidence}
                  onChange={(e) =>
                    setInsightForm((prev) => ({ ...prev, supporting_evidence: e.target.value }))
                  }
                />
                <Input
                  label="Product Implication"
                  placeholder="How should FoodTrust prioritize or design for this?"
                  value={insightForm.product_implication}
                  onChange={(e) =>
                    setInsightForm((prev) => ({ ...prev, product_implication: e.target.value }))
                  }
                />
                <Dropdown
                  label="Product Priority"
                  value={insightForm.priority}
                  onChange={(e) =>
                    setInsightForm((prev) => ({ ...prev, priority: e.target.value }))
                  }
                  options={[
                    { value: 'P0', label: 'P0 — Critical MVP Priority' },
                    { value: 'P1', label: 'P1 — High Value' },
                    { value: 'P2', label: 'P2 — Future Enhancement' },
                  ]}
                />
                <div className="flex items-end">
                  <Button type="submit" icon={Plus}>
                    Add Insight to Priority Matrix
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Research-Driven Product Priorities</CardTitle>
                <CardDescription>
                  Ranked by priority so genuine campus findings shape what FoodTrust builds first
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <Table
                emptyMessage="No insights synthesized yet. Add your first research insight above."
                columns={[
                  {
                    key: 'priority',
                    label: 'Priority',
                    render: (row) => (
                      <select
                        value={row.priority}
                        onChange={(e) => handlePriorityChange(row.id, e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-2 py-1 text-xs font-semibold text-[#0F2F28]"
                      >
                        <option value="P0">P0</option>
                        <option value="P1">P1</option>
                        <option value="P2">P2</option>
                      </select>
                    ),
                  },
                  { key: 'observed_behaviour', label: 'Observed Behaviour' },
                  { key: 'unmet_need', label: 'Unmet Need' },
                  { key: 'supporting_evidence', label: 'Supporting Evidence' },
                  { key: 'product_implication', label: 'Product Implication' },
                ]}
                data={sortedInsights}
              />
            </CardContent>
          </Card>
        </div>
      )}

      <ConfirmDialog
        isOpen={clearConfirmOpen}
        onClose={() => setClearConfirmOpen(false)}
        onConfirm={handleClearAll}
        variant="danger"
        title="Clear Campus Research Data"
        message="This will remove all locally stored survey responses, interview notes, and insights. Continue?"
        confirmLabel="Clear Data"
      />
    </div>
  )
}

function ResearchBarCard({ title, description, data, color }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-400">No responses for this metric yet.</p>
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ top: 8, right: 12, left: -16, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#0F2F28' }}
                  interval={0}
                  angle={-12}
                  textAnchor="end"
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#6b7280' }} />
                <Tooltip />
                <Bar dataKey="count" fill={color} radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
