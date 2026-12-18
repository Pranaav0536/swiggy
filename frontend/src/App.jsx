import { ArrowRight, BarChart3, BookOpen, Shield, ShieldCheck, Store } from 'lucide-react'
import { Link, Route, Routes } from 'react-router-dom'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, StatusBadge } from './components/ui'
import { AdminLayout, RestaurantLayout, StudentLayout } from './layouts'
import { DesignSystemPage } from './pages/DesignSystemPage'

function RoleLandingPage() {
  const portals = [
    {
      title: 'Student Experience',
      description: 'Discover affordable campus restaurants, view FoodTrust safety info, and track complaints.',
      to: '/student',
      icon: ShieldCheck,
      badge: 'Consumer App',
      accent: 'bg-[#FFE9D6] text-[#FC8019]',
    },
    {
      title: 'Restaurant Partner Portal',
      description: 'Monitor recurring quality alerts, respond to feedback, and upload corrective-action evidence.',
      to: '/restaurant',
      icon: Store,
      badge: 'Partner SaaS',
      accent: 'bg-[#DDF4E8] text-[#1E9E63]',
    },
    {
      title: 'Swiggy Admin Governance',
      description: 'Review complaint evidence, AI triage signals, verification records, and audit trails.',
      to: '/admin',
      icon: Shield,
      badge: 'Governance',
      accent: 'bg-[#DCEEFF] text-[#0F2F28]',
    },
    {
      title: 'UI Design System',
      description: 'Explore all reusable FoodTrust components, badges, tables, modals, and layouts.',
      to: '/design-system',
      icon: BarChart3,
      badge: 'Layer 2',
      accent: 'bg-gray-100 text-[#0F2F28]',
    },
  ]

  return (
    <StudentLayout>
      <div className="space-y-8">
        <div className="rounded-3xl bg-[#DDF4E8] p-8 md:p-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1E9E63]">
            Swiggy Food for Thought 2.0
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F2F28] md:text-5xl">
            Affordable food. Informed choices. Better standards.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#0F2F28]/80">
            Select a FoodTrust workspace below to preview the Student, Restaurant Partner, and Swiggy
            Admin layouts.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/student">
              <Button icon={ArrowRight}>Launch Student View</Button>
            </Link>
            <Link to="/design-system">
              <Button variant="outline" icon={BookOpen}>
                Inspect UI Design System
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {portals.map((portal) => {
            const Icon = portal.icon
            return (
              <Link key={portal.to} to={portal.to} className="block">
                <Card hover className="h-full">
                  <CardHeader>
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${portal.accent}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-semibold text-gray-600">
                      {portal.badge}
                    </span>
                  </CardHeader>
                  <CardContent>
                    <CardTitle>{portal.title}</CardTitle>
                    <CardDescription className="mt-1.5">{portal.description}</CardDescription>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </StudentLayout>
  )
}

function WorkspacePlaceholder({ title, subtitle, status }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{subtitle}</CardDescription>
        </div>
        <StatusBadge status={status} />
      </CardHeader>
      <CardContent>
        <p className="text-sm text-gray-600">
          Layout and navigation shell ready. Full feature modules will be built in upcoming layers.
        </p>
      </CardContent>
    </Card>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RoleLandingPage />} />
      <Route
        path="/design-system"
        element={
          <StudentLayout>
            <DesignSystemPage />
          </StudentLayout>
        }
      />

      <Route path="/student" element={<StudentLayout />}>
        <Route
          index
          element={
            <WorkspacePlaceholder
              title="Student Restaurant Discovery"
              subtitle="Layer 4 will implement affordable meal discovery, FoodTrust transparency panels, and complaint submission."
              status="verified"
            />
          }
        />
        <Route
          path="complaints"
          element={
            <WorkspacePlaceholder
              title="Student Complaint Tracking"
              subtitle="Track submitted food-quality complaints and resolution updates."
              status="in_review"
            />
          }
        />
      </Route>

      <Route path="/restaurant" element={<RestaurantLayout />}>
        <Route
          index
          element={
            <WorkspacePlaceholder
              title="Restaurant Improvement Overview"
              subtitle="Layer 7 will implement complaint analytics, recurring issue alerts, and corrective-action uploads."
              status="verified"
            />
          }
        />
        <Route
          path="complaints"
          element={
            <WorkspacePlaceholder
              title="Restaurant Complaints"
              subtitle="View and respond to customer quality reports."
              status="pending"
            />
          }
        />
        <Route
          path="alerts"
          element={
            <WorkspacePlaceholder
              title="Recurring Issue Alerts"
              subtitle="AI-detected recurring complaint patterns."
              status="not_verified"
            />
          }
        />
        <Route
          path="actions"
          element={
            <WorkspacePlaceholder
              title="Corrective Actions"
              subtitle="Submit corrective-action plans and evidence."
              status="in_review"
            />
          }
        />
        <Route
          path="trends"
          element={
            <WorkspacePlaceholder
              title="Improvement Trends"
              subtitle="Track post-action complaint reduction."
              status="resolved"
            />
          }
        />
      </Route>

      <Route path="/admin" element={<AdminLayout />}>
        <Route
          index
          element={
            <WorkspacePlaceholder
              title="Admin Complaint Review Queue"
              subtitle="Layer 8 will implement evidence-first human review, AI triage inspection, and audit history."
              status="in_review"
            />
          }
        />
        <Route
          path="verifications"
          element={
            <WorkspacePlaceholder
              title="Verification Records"
              subtitle="Manage FSSAI licence & official hygiene rating records."
              status="verified"
            />
          }
        />
        <Route
          path="corrective-actions"
          element={
            <WorkspacePlaceholder
              title="Corrective-Action Reviews"
              subtitle="Approve or reject partner corrective-action evidence."
              status="pending"
            />
          }
        />
        <Route
          path="audit"
          element={
            <WorkspacePlaceholder
              title="Audit History"
              subtitle="Immutable log of reviewer decisions."
              status="resolved"
            />
          }
        />
        <Route
          path="analytics"
          element={
            <WorkspacePlaceholder
              title="Pilot & Business Impact Analytics"
              subtitle="Layer 10 will implement campus pilot metrics and business case KPIs."
              status="in_review"
            />
          }
        />
        <Route
          path="mcp"
          element={
            <WorkspacePlaceholder
              title="Swiggy MCP Integration"
              subtitle="Layer 9 will integrate available Swiggy MCP capabilities."
              status="unable_to_verify"
            />
          }
        />
      </Route>

      <Route
        path="/research"
        element={
          <StudentLayout>
            <WorkspacePlaceholder
              title="Campus Research & Validation"
              subtitle="Layer 3 will implement the student survey, interview guide, and research dashboard."
              status="in_review"
            />
          </StudentLayout>
        }
      />
    </Routes>
  )
}
