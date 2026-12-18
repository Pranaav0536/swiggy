import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  LogIn,
  MessageSquare,
  Send,
  ShieldCheck,
  TrendingDown,
  Wrench,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  fetchComplaints,
  fetchCorrectiveActions,
  fetchRecurringAlerts,
  loginUser,
  postComplaintResponse,
  submitCorrectiveAction,
} from '../api/client'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Notification,
  StatusBadge,
  Table,
} from '../components/ui'

const PRACTICAL_SUGGESTIONS = {
  PACKAGING:
    'Switch to heat-sealed or double-lock spill-proof containers for gravies and add tamper-evident stickers.',
  FOOD_QUALITY:
    'Add pre-dispatch temperature checks and separate hot/cold items in insulated pouches.',
  FOREIGN_OBJECT:
    'Enforce hairnet/glove checks at plating stations and inspect dry-ingredient sieves daily.',
  SUSPECTED_HYGIENE:
    'Conduct immediate cold-chain & prep-surface sanitization audit and log batch timestamps.',
}

const FALLBACK_PARTNER_COMPLAINTS = [
  {
    id: 'CMP-2026-1042',
    restaurantId: 'rest-1',
    restaurantName: 'Campus Spice Bowl',
    orderId: 'SWG-994120',
    category: 'PACKAGING',
    description: 'Gravy container lid was slightly loose on arrival; small leak inside bag.',
    status: 'resolved',
    createdAt: '2026-10-10T13:20:00Z',
    updates: [{ date: '2026-10-12', note: 'Corrective action verified.' }],
  },
]

const FALLBACK_ACTIONS = [
  {
    id: 'IMP-101',
    restaurantId: 'rest-1',
    restaurantName: 'Campus Spice Bowl',
    issueSummary: 'Recurring gravy leakage in budget thali boxes',
    actionTaken: 'Switched to heat-sealed spill-proof containers; verified via partner photo audit.',
    evidenceFileName: 'sealed_containers_audit.jpg',
    status: 'approved',
    verifiedAt: '2026-10-12',
  },
]

export function RestaurantDashboardPage({ section = 'overview' }) {
  const [partnerUser, setPartnerUser] = useState(null)
  const [complaints, setComplaints] = useState(FALLBACK_PARTNER_COMPLAINTS)
  const [alerts, setAlerts] = useState([])
  const [actions, setActions] = useState(FALLBACK_ACTIONS)
  const [selectedComplaintId, setSelectedComplaintId] = useState('')
  const [responseText, setResponseText] = useState('')
  const [issueSummary, setIssueSummary] = useState('')
  const [actionTaken, setActionTaken] = useState('')
  const [evidenceName, setEvidenceName] = useState('')
  const [banner, setBanner] = useState(null)

  const loadPartnerData = useCallback(async () => {
    try {
      const [cmpData, alertData, actData] = await Promise.all([
        fetchComplaints(),
        fetchRecurringAlerts('rest-1'),
        fetchCorrectiveActions(),
      ])
      if (Array.isArray(cmpData)) setComplaints(cmpData)
      if (Array.isArray(alertData)) setAlerts(alertData)
      if (Array.isArray(actData)) setActions(actData)
    } catch {
      // Keep fallback data when backend is offline or unauthenticated
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([
      fetchComplaints().catch(() => null),
      fetchRecurringAlerts('rest-1').catch(() => null),
      fetchCorrectiveActions().catch(() => null),
    ]).then(([cmpData, alertData, actData]) => {
      if (!active) return
      if (Array.isArray(cmpData)) setComplaints(cmpData)
      if (Array.isArray(alertData)) setAlerts(alertData)
      if (Array.isArray(actData)) setActions(actData)
    })
    return () => {
      active = false
    }
  }, [])

  async function handleDemoPartnerLogin() {
    try {
      const res = await loginUser('partner@campusspice.in', 'partner123')
      setPartnerUser(res.user)
      setBanner({
        type: 'success',
        title: `Signed in as ${res.user.full_name}`,
        message: 'Scoped to Campus Spice Bowl (rest-1) records only.',
      })
      await loadPartnerData()
    } catch (err) {
      setBanner({
        type: 'warning',
        title: 'Backend Offline',
        message: `Using local preview mode (${err.message}). Start FastAPI to sync live DB.`,
      })
    }
  }

  async function handleSendResponse(e) {
    e.preventDefault()
    const targetId = selectedComplaintId || complaints[0]?.id
    if (!targetId || !responseText.trim()) return

    try {
      const updated = await postComplaintResponse(targetId, responseText.trim())
      setComplaints((prev) => prev.map((c) => (c.id === targetId ? updated : c)))
      setResponseText('')
      setBanner({
        type: 'success',
        title: 'Partner Response Sent',
        message: `Response added to ${targetId}.`,
      })
    } catch (err) {
      setBanner({
        type: 'warning',
        title: 'Sign-In Required for Live Sync',
        message: err.message,
      })
    }
  }

  async function handleSubmitCorrectiveAction(e) {
    e.preventDefault()
    if (!issueSummary.trim() || !actionTaken.trim()) {
      setBanner({
        type: 'warning',
        title: 'Missing Fields',
        message: 'Please describe both the issue summary and corrective action taken.',
      })
      return
    }

    try {
      const created = await submitCorrectiveAction({
        issueSummary: issueSummary.trim(),
        actionTaken: actionTaken.trim(),
        evidenceFileName: evidenceName || null,
      })
      setActions((prev) => [created, ...prev])
    } catch {
      setActions((prev) => [
        {
          id: `IMP-${Math.floor(200 + Math.random() * 700)}`,
          restaurantId: 'rest-1',
          restaurantName: 'Campus Spice Bowl',
          issueSummary: issueSummary.trim(),
          actionTaken: actionTaken.trim(),
          evidenceFileName: evidenceName || null,
          status: 'pending',
          verifiedAt: null,
        },
        ...prev,
      ])
    }
    setIssueSummary('')
    setActionTaken('')
    setEvidenceName('')
    setBanner({
      type: 'success',
      title: 'Corrective Action Submitted',
      message: 'Submitted to Swiggy Quality Review Desk for verification.',
    })
  }

  const categoryBreakdown = useMemo(() => {
    const counts = {}
    complaints.forEach((c) => {
      counts[c.category] = (counts[c.category] || 0) + 1
    })
    return Object.entries(counts).map(([name, count]) => ({ name, count }))
  }, [complaints])

  const trendData = useMemo(() => {
    const byMonth = {}
    complaints.forEach((c) => {
      const month = (c.createdAt || '').slice(0, 7) || '2026-11'
      byMonth[month] = (byMonth[month] || 0) + 1
    })
    return Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count }))
  }, [complaints])

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-white p-6 shadow-xs">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DDF4E8] px-3 py-1 text-xs font-semibold text-[#1E9E63]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Campus Spice Bowl (Partner Scoped)
          </span>
          <h1 className="mt-2 text-2xl font-bold text-[#0F2F28]">
            Restaurant Quality &amp; Improvement Hub
          </h1>
          <p className="text-sm text-gray-500">
            Section: <span className="font-semibold capitalize text-[#0F2F28]">{section}</span>
          </p>
        </div>
        {!partnerUser && (
          <Button icon={LogIn} onClick={handleDemoPartnerLogin}>
            Sign In as Demo Partner
          </Button>
        )}
      </div>

      {banner && (
        <Notification
          type={banner.type}
          title={banner.title}
          message={banner.message}
          onDismiss={() => setBanner(null)}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardDescription>Total Complaints</CardDescription>
          <p className="mt-1 text-3xl font-bold text-[#0F2F28]">{complaints.length}</p>
        </Card>
        <Card>
          <CardDescription>Recurring Issue Alerts</CardDescription>
          <p className="mt-1 text-3xl font-bold text-[#FC8019]">{alerts.length}</p>
        </Card>
        <Card>
          <CardDescription>Verified Improvements</CardDescription>
          <p className="mt-1 text-3xl font-bold text-[#1E9E63]">
            {actions.filter((a) => a.status === 'approved').length}
          </p>
        </Card>
        <Card>
          <CardDescription>Pending Actions</CardDescription>
          <p className="mt-1 text-3xl font-bold text-[#0F2F28]">
            {actions.filter((a) => a.status === 'pending').length}
          </p>
        </Card>
      </div>

      {alerts.length > 0 && (
        <Card className="border-[#FC8019]/30 bg-[#FFE9D6]/40">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#FC8019]" />
              <CardTitle>AI-Detected Recurring Issue Alerts</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {alerts.map((al, idx) => (
              <div key={idx} className="rounded-2xl bg-white p-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F2F28]">
                    {al.category} ({al.count} reports in {al.windowDays} days)
                  </span>
                  <StatusBadge status={al.severity === 'critical' ? 'high' : 'medium'} />
                </div>
                <p className="mt-1 text-xs text-gray-600">{al.recommendation}</p>
                <p className="mt-2 rounded-xl bg-[#DDF4E8]/50 p-2.5 text-xs font-medium text-[#0F2F28]">
                  <strong>Suggested Improvement:</strong>{' '}
                  {PRACTICAL_SUGGESTIONS[al.category] ||
                    'Review kitchen dispatch checklist and packaging.'}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Complaint Category Breakdown</CardTitle>
              <CardDescription>Distribution across FoodTrust categories</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#FC8019" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Complaint Trends</CardTitle>
              <CardDescription>Monthly volume for your kitchen</CardDescription>
            </div>
            <TrendingDown className="h-5 w-5 text-[#1E9E63]" />
          </CardHeader>
          <CardContent className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#1E9E63"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Customer Feedback &amp; Complaints</CardTitle>
            <CardDescription>Respond directly to quality reports</CardDescription>
          </div>
          <MessageSquare className="h-5 w-5 text-[#FC8019]" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              { key: 'orderId', label: 'Order' },
              { key: 'category', label: 'Category' },
              { key: 'description', label: 'Feedback' },
              {
                key: 'status',
                label: 'Status',
                render: (row) => <StatusBadge status={row.status} />,
              },
            ]}
            data={complaints}
            onRowClick={(row) => setSelectedComplaintId(row.id)}
          />

          <form onSubmit={handleSendResponse} className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder={`Respond to ${selectedComplaintId || complaints[0]?.id || 'complaint'}...`}
              value={responseText}
              onChange={(e) => setResponseText(e.target.value)}
            />
            <Button type="submit" icon={Send} className="shrink-0">
              Send Response
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Submit Corrective Action</CardTitle>
              <CardDescription>Document kitchen or packaging improvements with evidence</CardDescription>
            </div>
            <Wrench className="h-5 w-5 text-[#1E9E63]" />
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitCorrectiveAction} className="space-y-4">
              <Input
                label="Issue Summary"
                placeholder="e.g., Recurring gravy leakage in thali boxes"
                value={issueSummary}
                onChange={(e) => setIssueSummary(e.target.value)}
              />
              <Input
                label="Corrective Action Taken"
                multiline
                rows={3}
                placeholder="Describe the operational or packaging fix implemented..."
                value={actionTaken}
                onChange={(e) => setActionTaken(e.target.value)}
              />
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-xs font-medium text-gray-600 hover:border-[#1E9E63]">
                <Camera className="h-4 w-4 text-[#1E9E63]" />
                {evidenceName || 'Upload corrective-action evidence photo'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setEvidenceName(e.target.files?.[0]?.name || '')}
                />
              </label>
              <Button type="submit" variant="success" icon={CheckCircle2}>
                Submit for Verification
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Improvement History</CardTitle>
              <CardDescription>Verified and pending corrective actions</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {actions.map((act) => (
              <div key={act.id} className="rounded-2xl border border-gray-100 p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#0F2F28]">{act.id}</span>
                  <StatusBadge status={act.status} />
                </div>
                <p className="mt-1.5 text-sm font-semibold text-[#0F2F28]">{act.issueSummary}</p>
                <p className="mt-1 text-xs text-gray-600">{act.actionTaken}</p>
                {act.evidenceFileName && (
                  <p className="mt-1.5 text-[11px] text-gray-500">
                    Evidence: {act.evidenceFileName}
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
