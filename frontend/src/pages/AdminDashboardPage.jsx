import { useEffect, useState } from 'react'
import {
  CheckCircle2,
  ClipboardCheck,
  History,
  LogIn,
  Shield,
  Sparkles,
  XCircle,
} from 'lucide-react'
import {
  fetchAdminReviews,
  fetchComplaints,
  fetchCorrectiveActions,
  fetchRestaurants,
  loginUser,
  submitComplaintReview,
  submitCorrectiveActionReview,
} from '../api/client'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Modal,
  Notification,
  StatusBadge,
  Table,
} from '../components/ui'
import { INITIAL_COMPLAINTS, RESTAURANTS } from '../data/studentMockData'

export function AdminDashboardPage({ section = 'queue' }) {
  const [adminUser, setAdminUser] = useState(null)
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS)
  const [restaurants, setRestaurants] = useState(RESTAURANTS)
  const [actions, setActions] = useState([])
  const [auditLogs, setAuditLogs] = useState([])
  const [selectedComplaint, setSelectedComplaint] = useState(null)
  const [reviewNotes, setReviewNotes] = useState('')
  const [confirmAction, setConfirmAction] = useState(null)
  const [banner, setBanner] = useState(null)

  useEffect(() => {
    let active = true
    Promise.all([
      fetchComplaints().catch(() => null),
      fetchRestaurants().catch(() => null),
      fetchCorrectiveActions().catch(() => null),
      fetchAdminReviews().catch(() => null),
    ]).then(([cmpData, restData, actData, revData]) => {
      if (!active) return
      if (Array.isArray(cmpData)) setComplaints(cmpData)
      if (Array.isArray(restData)) setRestaurants(restData)
      if (Array.isArray(actData)) setActions(actData)
      if (Array.isArray(revData)) setAuditLogs(revData)
    })
    return () => {
      active = false
    }
  }, [])

  async function handleDemoAdminLogin() {
    try {
      const res = await loginUser('admin@swiggy.com', 'admin123')
      setAdminUser(res.user)
      const [cmpData, actData, revData] = await Promise.all([
        fetchComplaints().catch(() => null),
        fetchCorrectiveActions().catch(() => null),
        fetchAdminReviews().catch(() => null),
      ])
      if (Array.isArray(cmpData)) setComplaints(cmpData)
      if (Array.isArray(actData)) setActions(actData)
      if (Array.isArray(revData)) setAuditLogs(revData)
      setBanner({
        type: 'success',
        title: `Signed in as ${res.user.full_name}`,
        message: 'Authorized for evidence review, corrective-action approval, and audit logging.',
      })
    } catch (err) {
      setBanner({
        type: 'warning',
        title: 'Backend Offline',
        message: `Running in local preview mode (${err.message}).`,
      })
    }
  }

  async function handleComplaintDecision(newStatus, decisionLabel) {
    if (!selectedComplaint) return
    try {
      await submitComplaintReview(selectedComplaint.id, {
        decision: decisionLabel,
        notes: reviewNotes || 'Reviewed evidence and AI triage signals.',
        newStatus,
      })
      setComplaints((prev) =>
        prev.map((c) => (c.id === selectedComplaint.id ? { ...c, status: newStatus } : c)),
      )
      setBanner({
        type: 'success',
        title: `Complaint ${selectedComplaint.id} Updated`,
        message: `Marked as ${newStatus} (${decisionLabel}).`,
      })
      setSelectedComplaint(null)
      setReviewNotes('')
    } catch (err) {
      setBanner({
        type: 'warning',
        title: 'Admin Sign-In Required',
        message: err.message,
      })
    }
  }

  async function handleCorrectiveActionDecision() {
    if (!confirmAction) return
    const { actionCode, newStatus } = confirmAction
    try {
      const updated = await submitCorrectiveActionReview(actionCode, {
        decision: newStatus === 'approved' ? 'approved_corrective_action' : 'rejected_evidence',
        notes: `Reviewer marked ${actionCode} as ${newStatus}.`,
        newStatus,
      })
      setActions((prev) => prev.map((a) => (a.id === actionCode ? updated : a)))
      setBanner({
        type: 'success',
        title: `Corrective Action ${actionCode} ${newStatus}`,
        message: 'Audit history updated.',
      })
    } catch (err) {
      setBanner({
        type: 'warning',
        title: 'Admin Sign-In Required',
        message: err.message,
      })
    } finally {
      setConfirmAction(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-[#0F2F28] p-6 text-white">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#DDF4E8]">
            <Shield className="h-3.5 w-3.5" />
            Human-in-the-Loop Governance
          </span>
          <h1 className="mt-2 text-2xl font-bold">Swiggy Quality &amp; Verification Desk</h1>
          <p className="text-sm text-gray-300">
            Active view: <span className="font-semibold capitalize text-white">{section}</span> —
            AI signals assist triage; reviewers examine evidence before taking action.
          </p>
        </div>
        {!adminUser && (
          <Button icon={LogIn} onClick={handleDemoAdminLogin}>
            Sign In as Demo Admin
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

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Complaint Review Queue</CardTitle>
            <CardDescription>
              Click any complaint to inspect customer evidence, AI explanation, and duplicate reports
            </CardDescription>
          </div>
          <ClipboardCheck className="h-5 w-5 text-[#FC8019]" />
        </CardHeader>
        <CardContent>
          <Table
            onRowClick={(row) => setSelectedComplaint(row)}
            columns={[
              { key: 'id', label: 'Complaint ID' },
              { key: 'restaurantName', label: 'Restaurant' },
              { key: 'category', label: 'Category' },
              {
                key: 'priority',
                label: 'AI Priority',
                render: (row) => (
                  <StatusBadge status={row.aiAnalysis?.priorityRecommendation || 'medium'} />
                ),
              },
              {
                key: 'status',
                label: 'Status',
                render: (row) => <StatusBadge status={row.status} />,
              },
            ]}
            data={complaints}
          />
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Corrective-Action Reviews</CardTitle>
              <CardDescription>Approve or reject partner improvement evidence</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {actions.length === 0 ? (
              <p className="text-sm text-gray-500">
                Sign in as Demo Admin to load pending partner corrective actions.
              </p>
            ) : (
              actions.map((act) => (
                <div key={act.id} className="rounded-2xl border border-gray-100 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F2F28]">
                      {act.id} · {act.restaurantName}
                    </span>
                    <StatusBadge status={act.status} />
                  </div>
                  <p className="mt-1.5 text-sm font-semibold text-[#0F2F28]">{act.issueSummary}</p>
                  <p className="mt-1 text-xs text-gray-600">{act.actionTaken}</p>
                  {act.status === 'pending' && (
                    <div className="mt-3 flex gap-2">
                      <Button
                        size="sm"
                        variant="success"
                        icon={CheckCircle2}
                        onClick={() =>
                          setConfirmAction({ actionCode: act.id, newStatus: 'approved' })
                        }
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        icon={XCircle}
                        onClick={() =>
                          setConfirmAction({ actionCode: act.id, newStatus: 'rejected' })
                        }
                      >
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Verification Records Overview</CardTitle>
              <CardDescription>FSSAI &amp; hygiene status across campus partners</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <Table
              columns={[
                { key: 'name', label: 'Restaurant' },
                {
                  key: 'fssaiStatus',
                  label: 'FSSAI',
                  render: (row) => <StatusBadge status={row.fssaiStatus} />,
                },
                {
                  key: 'hygieneStatus',
                  label: 'Hygiene',
                  render: (row) => <StatusBadge status={row.hygieneStatus} />,
                },
              ]}
              data={restaurants}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Audit History</CardTitle>
            <CardDescription>Immutable log of human reviewer decisions</CardDescription>
          </div>
          <History className="h-5 w-5 text-[#0F2F28]" />
        </CardHeader>
        <CardContent>
          <Table
            emptyMessage="Sign in as Demo Admin to view audit history."
            columns={[
              { key: 'decision', label: 'Decision' },
              { key: 'complaintCode', label: 'Complaint' },
              { key: 'correctiveActionCode', label: 'Action' },
              { key: 'reviewerEmail', label: 'Reviewer' },
              { key: 'notes', label: 'Notes' },
            ]}
            data={auditLogs}
          />
        </CardContent>
      </Card>

      <Modal
        isOpen={Boolean(selectedComplaint)}
        onClose={() => setSelectedComplaint(null)}
        size="lg"
        title={
          selectedComplaint
            ? `Review Case ${selectedComplaint.id} — ${selectedComplaint.restaurantName}`
            : ''
        }
        description="Examine customer evidence and AI triage signals before recording a decision."
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedComplaint(null)}>
              Close
            </Button>
            <Button
              variant="secondary"
              onClick={() => handleComplaintDecision('in_review', 'escalated_for_partner_followup')}
            >
              Mark In Review
            </Button>
            <Button
              variant="success"
              onClick={() => handleComplaintDecision('resolved', 'resolved_after_review')}
            >
              Resolve Case
            </Button>
          </>
        }
      >
        {selectedComplaint && (
          <div className="space-y-4">
            <div className="rounded-xl bg-gray-50 p-4">
              <p className="text-xs font-semibold uppercase text-gray-500">Customer Report</p>
              <p className="mt-1 text-sm text-[#0F2F28]">{selectedComplaint.description}</p>
              {selectedComplaint.photoName && (
                <p className="mt-2 text-xs font-medium text-[#FC8019]">
                  Attached Evidence: {selectedComplaint.photoName}
                </p>
              )}
            </div>

            {selectedComplaint.aiAnalysis && (
              <div className="rounded-xl border border-[#0F2F28]/10 bg-[#DCEEFF]/50 p-4">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#0F2F28]">
                  <Sparkles className="h-4 w-4 text-[#FC8019]" />
                  AI Triage Analysis (Advisory Only)
                </div>
                <p className="mt-1 text-xs text-[#0F2F28]">
                  Predicted: <strong>{selectedComplaint.aiAnalysis.predictedCategory}</strong> (
                  {Math.round((selectedComplaint.aiAnalysis.confidence || 0) * 100)}% confidence)
                </p>
                <p className="mt-1 text-xs text-gray-700">
                  {selectedComplaint.aiAnalysis.explanation}
                </p>
                {selectedComplaint.aiAnalysis.similarComplaintIds?.length > 0 && (
                  <p className="mt-2 text-xs font-medium text-[#FC8019]">
                    Similar / Potential Duplicate Reports:{' '}
                    {selectedComplaint.aiAnalysis.similarComplaintIds
                      .map((s) => `${s.complaint_code} (${Math.round(s.similarity_score * 100)}%)`)
                      .join(', ')}
                  </p>
                )}
              </div>
            )}

            <Input
              label="Reviewer Notes"
              multiline
              rows={2}
              placeholder="Document evidence examination and rationale..."
              value={reviewNotes}
              onChange={(e) => setReviewNotes(e.target.value)}
            />
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleCorrectiveActionDecision}
        variant={confirmAction?.newStatus === 'rejected' ? 'danger' : 'primary'}
        title="Confirm Corrective-Action Review"
        message={`Mark corrective action ${confirmAction?.actionCode} as ${confirmAction?.newStatus}?`}
        confirmLabel="Confirm Decision"
      />
    </div>
  )
}
