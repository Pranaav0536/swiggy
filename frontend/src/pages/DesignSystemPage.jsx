import { useState } from 'react'
import { CheckCircle2, Search, ShieldCheck, Sparkles, Store } from 'lucide-react'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Dropdown,
  Input,
  LoadingSpinner,
  Modal,
  Notification,
  SkeletonCard,
  StatusBadge,
  Table,
} from '../components/ui'

const SAMPLE_COLUMNS = [
  { key: 'restaurant', label: 'Restaurant' },
  { key: 'category', label: 'Category' },
  {
    key: 'status',
    label: 'Verification Status',
    render: (row) => <StatusBadge status={row.status} />,
  },
  {
    key: 'priority',
    label: 'Review Priority',
    render: (row) => <StatusBadge status={row.priority} />,
  },
]

const SAMPLE_ROWS = [
  {
    id: 1,
    restaurant: 'Campus Spice Bowl',
    category: 'Packaging',
    status: 'verified',
    priority: 'low',
  },
  {
    id: 2,
    restaurant: 'Hostel Night Canteen',
    category: 'Food Quality',
    status: 'not_verified',
    priority: 'medium',
  },
  {
    id: 3,
    restaurant: 'Metro Biryani Point',
    category: 'Suspected Hygiene',
    status: 'unable_to_verify',
    priority: 'high',
  },
]

export function DesignSystemPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('food_quality')
  const [modalOpen, setModalOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [showBanner, setShowBanner] = useState(true)
  const [confirmedText, setConfirmedText] = useState('')

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-[#DDF4E8] p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#1E9E63]">
              <Sparkles className="h-3.5 w-3.5" />
              Layer 2 — UI Design System
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#0F2F28]">
              FoodTrust Component Library
            </h1>
            <p className="mt-1 text-sm text-[#0F2F28]/80">
              Reusable Swiggy-inspired consumer &amp; SaaS dashboard components built with Tailwind CSS.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setModalOpen(true)} icon={ShieldCheck}>
              Open Modal
            </Button>
            <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
              Open Confirm Dialog
            </Button>
          </div>
        </div>
      </div>

      {showBanner && (
        <Notification
          type="success"
          title="Design System Active"
          message="All brand tokens (#FC8019, #0F2F28, #1E9E63, #DDF4E8, #DCEEFF, #FFE9D6) are configured."
          onDismiss={() => setShowBanner(false)}
        />
      )}

      {confirmedText && (
        <Notification
          type="info"
          title="Action Confirmed"
          message={confirmedText}
          onDismiss={() => setConfirmedText('')}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Buttons &amp; Actions</CardTitle>
              <CardDescription>Primary, secondary, success, outline, ghost, danger</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2.5">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="success" icon={CheckCircle2}>
              Verified
            </Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button loading>Loading</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Status Badges</CardTitle>
              <CardDescription>FoodTrust verification &amp; review statuses</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <StatusBadge status="verified" />
            <StatusBadge status="not_verified" />
            <StatusBadge status="unable_to_verify" />
            <StatusBadge status="unavailable" />
            <StatusBadge status="expired" />
            <StatusBadge status="pending" />
            <StatusBadge status="in_review" />
            <StatusBadge status="resolved" />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Inputs &amp; Dropdowns</CardTitle>
            <CardDescription>Form controls with validation and helper text</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <Input
            label="Search Affordable Restaurants"
            placeholder="Search meals under ₹150..."
            icon={Search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            helperText="Filter by restaurant name, dish, or campus zone"
          />
          <Dropdown
            label="Complaint Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={[
              { value: 'food_quality', label: 'Food quality' },
              { value: 'packaging', label: 'Packaging' },
              { value: 'foreign_object', label: 'Foreign object' },
              { value: 'suspected_hygiene', label: 'Suspected hygiene issue' },
            ]}
          />
        </CardContent>
        <CardFooter>
          <span className="text-xs text-gray-500">Current category: {category}</span>
          <Button size="sm" variant="outline" onClick={() => setSearch('')}>
            Reset
          </Button>
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Data Table</CardTitle>
            <CardDescription>Responsive table with custom status badge cells</CardDescription>
          </div>
          <Store className="h-5 w-5 text-[#FC8019]" />
        </CardHeader>
        <CardContent>
          <Table columns={SAMPLE_COLUMNS} data={SAMPLE_ROWS} />
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Loading Indicator</CardTitle>
          </CardHeader>
          <CardContent className="py-6">
            <LoadingSpinner size="lg" label="Loading FoodTrust records..." />
          </CardContent>
        </Card>
        <SkeletonCard />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="FoodTrust Verification Details"
        description="FSSAI licence status is tracked separately from hygiene inspection records."
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Close
            </Button>
            <Button onClick={() => setModalOpen(false)}>Got it</Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-gray-600">
          This reusable modal supports keyboard Escape closing, custom sizes, and action footers.
        </p>
      </Modal>

      <ConfirmDialog
        isOpen={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          setConfirmedText('Confirmation dialog action was executed.')
        }}
        title="Confirm Review Action"
        message="Human review is required before recording an administrative decision. Continue?"
        confirmLabel="Confirm"
      />
    </div>
  )
}
