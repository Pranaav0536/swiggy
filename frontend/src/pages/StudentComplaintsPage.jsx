import { useEffect, useState } from 'react'
import { ArrowLeft, Camera, CheckCircle2, ClipboardList, Send } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchComplaints, fetchRestaurants, submitComplaintForm } from '../api/client'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dropdown,
  Input,
  Notification,
  StatusBadge,
} from '../components/ui'
import {
  COMPLAINT_CATEGORIES,
  INITIAL_COMPLAINTS,
  RESTAURANTS as FALLBACK_RESTAURANTS,
} from '../data/studentMockData'

const COMPLAINTS_STORAGE_KEY = 'foodtrust_student_complaints_v1'
const ORDERS_STORAGE_KEY = 'foodtrust_student_orders_v1'

function loadComplaints() {
  try {
    const raw = localStorage.getItem(COMPLAINTS_STORAGE_KEY)
    if (!raw) return INITIAL_COMPLAINTS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_COMPLAINTS
  } catch {
    return INITIAL_COMPLAINTS
  }
}

function loadRecentOrders() {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function StudentComplaintsPage() {
  const [searchParams] = useSearchParams()
  const preselectedRest = searchParams.get('restaurantId') || FALLBACK_RESTAURANTS[0].id

  const [restaurants, setRestaurants] = useState(FALLBACK_RESTAURANTS)
  const [complaints, setComplaints] = useState(loadComplaints)
  const [recentOrders] = useState(loadRecentOrders)
  const [restaurantId, setRestaurantId] = useState(preselectedRest)
  const [orderId, setOrderId] = useState('')
  const [category, setCategory] = useState('FOOD_QUALITY')
  const [description, setDescription] = useState('')
  const [photoFile, setPhotoFile] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [photoName, setPhotoName] = useState('')
  const [banner, setBanner] = useState(null)

  useEffect(() => {
    let active = true
    fetchRestaurants()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) setRestaurants(data)
      })
      .catch(() => {})
    fetchComplaints()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) setComplaints(data)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(COMPLAINTS_STORAGE_KEY, JSON.stringify(complaints))
    } catch {
      // Ignore storage quota errors
    }
  }, [complaints])

  function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setPhotoFile(file)
    setPhotoName(file.name)
    const reader = new FileReader()
    reader.onload = (ev) => setPhotoPreview(ev.target?.result || null)
    reader.readAsDataURL(file)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!orderId.trim() || !description.trim()) {
      setBanner({
        type: 'warning',
        title: 'Missing Information',
        message: 'Please enter an Order ID and a description of the issue.',
      })
      return
    }

    let createdComplaint
    try {
      createdComplaint = await submitComplaintForm({
        restaurantId,
        orderId: orderId.trim().toUpperCase(),
        category,
        description: description.trim(),
        photoFile,
      })
    } catch {
      const rest = restaurants.find((r) => r.id === restaurantId)
      createdComplaint = {
        id: `CMP-2026-${Math.floor(1100 + Math.random() * 8900)}`,
        restaurantId,
        restaurantName: rest?.name || 'Unknown Restaurant',
        orderId: orderId.trim().toUpperCase(),
        category,
        description: description.trim(),
        photoName: photoName || null,
        status: 'pending',
        createdAt: new Date().toISOString(),
        updates: [
          {
            date: new Date().toISOString().slice(0, 10),
            note: 'Complaint submitted locally (backend offline).',
          },
        ],
      }
    }

    setComplaints((prev) => [createdComplaint, ...prev])
    setOrderId('')
    setDescription('')
    setPhotoFile(null)
    setPhotoPreview(null)
    setPhotoName('')
    setBanner({
      type: 'success',
      title: `Complaint Submitted (${createdComplaint.id})`,
      message: 'Your report is now visible in the Complaint Tracking list below.',
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/student"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FC8019] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Discovery
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-[#0F2F28] sm:text-3xl">
            Food Quality Reporting &amp; Tracking
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Submit quality, packaging, foreign-object, or hygiene reports and track resolution steps.
          </p>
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

      <div className="grid gap-8 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Submit a Complaint</CardTitle>
                <CardDescription>All reports undergo human review before partner action</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Dropdown
                  label="Restaurant"
                  value={restaurantId}
                  onChange={(e) => setRestaurantId(e.target.value)}
                  options={restaurants.map((r) => ({ value: r.id, label: r.name }))}
                />

                <div>
                  <Input
                    label="Order ID"
                    placeholder="e.g., SWG-994120"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                  />
                  {recentOrders.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {recentOrders.slice(0, 3).map((ord) => (
                        <button
                          key={ord.orderId}
                          type="button"
                          onClick={() => {
                            setOrderId(ord.orderId)
                            setRestaurantId(ord.restaurantId)
                          }}
                          className="rounded-lg bg-[#DCEEFF] px-2 py-0.5 text-[11px] font-medium text-[#0F2F28] hover:bg-[#c5e2ff]"
                        >
                          Use {ord.orderId}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <Dropdown
                  label="Complaint Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  options={COMPLAINT_CATEGORIES}
                />

                <Input
                  label="Description"
                  multiline
                  rows={4}
                  placeholder="Describe what happened (e.g., container seal broken, stale rice, foreign object)..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-[#0F2F28]">
                    Photograph Evidence (Optional)
                  </label>
                  <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gray-300 bg-gray-50/70 px-4 py-3 text-xs font-medium text-gray-600 transition-colors hover:border-[#FC8019] hover:bg-[#FFE9D6]/20">
                    <Camera className="h-4 w-4 text-[#FC8019]" />
                    {photoName || 'Upload photo (JPG, PNG)'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoChange}
                    />
                  </label>
                  {photoPreview && (
                    <img
                      src={photoPreview}
                      alt="Complaint evidence preview"
                      className="mt-2 h-28 w-full rounded-xl object-cover"
                    />
                  )}
                </div>

                <Button type="submit" icon={Send} className="w-full">
                  Submit Report
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-3">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-[#FC8019]" />
            <h2 className="text-lg font-bold text-[#0F2F28]">
              Submitted Complaints ({complaints.length})
            </h2>
          </div>

          {complaints.map((cmp) => (
            <Card key={cmp.id}>
              <CardHeader>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#0F2F28]">{cmp.id}</span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs font-medium text-gray-500">Order {cmp.orderId}</span>
                    <span className="text-xs text-gray-400">•</span>
                    <span className="text-xs text-gray-500">
                      {new Date(cmp.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <CardTitle className="mt-1">{cmp.restaurantName}</CardTitle>
                </div>
                <StatusBadge status={cmp.status} />
              </CardHeader>

              <CardContent className="space-y-3">
                <span className="inline-block rounded-lg bg-[#FFE9D6] px-2.5 py-0.5 text-xs font-semibold text-[#FC8019]">
                  {COMPLAINT_CATEGORIES.find((c) => c.value === cmp.category)?.label || cmp.category}
                </span>
                <p className="text-sm text-[#0F2F28]">{cmp.description}</p>
                {cmp.photoName && (
                  <p className="text-xs text-gray-500">Attached evidence: {cmp.photoName}</p>
                )}

                <div className="rounded-xl bg-gray-50 p-3.5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                    Resolution Updates
                  </p>
                  <ul className="mt-2 space-y-2">
                    {cmp.updates.map((upd, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-gray-700">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#1E9E63]" />
                        <span>
                          <strong className="text-[#0F2F28]">{upd.date}:</strong> {upd.note}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
