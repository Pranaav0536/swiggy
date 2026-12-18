import { useEffect, useState } from 'react'
import { Link, Route, Routes } from 'react-router-dom'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

function HomePage() {
  const [health, setHealth] = useState({ status: 'checking', data: null, error: null })

  useEffect(() => {
    let active = true
    fetch(`${API_BASE_URL}/api/health`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (active) setHealth({ status: 'connected', data, error: null })
      })
      .catch((err) => {
        if (active) setHealth({ status: 'offline', data: null, error: err.message })
      })
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="min-h-screen bg-white text-[#0F2F28]">
      <header className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FC8019] font-bold text-white">
              FT
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-[#0F2F28]">FoodTrust</span>
              <span className="ml-2 rounded-full bg-[#FFE9D6] px-2.5 py-0.5 text-xs font-medium text-[#FC8019]">
                Swiggy Food for Thought 2.0
              </span>
            </div>
          </div>
          <nav className="flex items-center gap-4 text-sm font-medium">
            <Link to="/" className="text-[#FC8019]">Home</Link>
            <Link to="/status" className="text-gray-600 hover:text-[#0F2F28]">System Status</Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-14">
        <div className="rounded-3xl bg-[#DDF4E8] p-8 md:p-12">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1E9E63]">
            Layer 1 — Project Foundation
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0F2F28] md:text-5xl">
            Affordable food. Informed choices. Better standards.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#0F2F28]/80">
            FoodTrust is a food-transparency and restaurant-improvement feature for college students
            using Swiggy.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase text-[#FC8019]">Pillar 1</div>
              <div className="mt-1 font-semibold text-[#0F2F28]">Verified Food Transparency</div>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase text-[#1E9E63]">Pillar 2</div>
              <div className="mt-1 font-semibold text-[#0F2F28]">AI Food Quality Intelligence</div>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-xs">
              <div className="text-xs font-semibold uppercase text-[#0F2F28]">Pillar 3</div>
              <div className="mt-1 font-semibold text-[#0F2F28]">Restaurant Improvement</div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-[#0F2F28]">Backend Health Check</h2>
              <p className="text-sm text-gray-500">Endpoint: {API_BASE_URL}/api/health</p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                health.status === 'connected'
                  ? 'bg-[#DDF4E8] text-[#1E9E63]'
                  : health.status === 'checking'
                    ? 'bg-[#DCEEFF] text-[#0F2F28]'
                    : 'bg-[#FFE9D6] text-[#FC8019]'
              }`}
            >
              {health.status === 'connected'
                ? 'Backend Connected'
                : health.status === 'checking'
                  ? 'Checking...'
                  : `Backend Offline (${health.error})`}
            </span>
          </div>
          {health.data && (
            <pre className="mt-4 overflow-x-auto rounded-xl bg-gray-50 p-4 text-xs text-gray-700">
              {JSON.stringify(health.data, null, 2)}
            </pre>
          )}
        </div>
      </main>
    </div>
  )
}

function StatusPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14">
      <Link to="/" className="text-sm font-medium text-[#FC8019] hover:underline">
        &larr; Back to Home
      </Link>
      <h1 className="mt-4 text-2xl font-bold text-[#0F2F28]">FoodTrust System Status</h1>
      <p className="mt-2 text-sm text-gray-600">
        React + Vite + Tailwind CSS + React Router foundation is active.
      </p>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/status" element={<StatusPage />} />
    </Routes>
  )
}
