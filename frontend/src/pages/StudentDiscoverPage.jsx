import { useEffect, useMemo, useState } from 'react'
import { Clock, MapPin, Search, ShieldCheck, Star } from 'lucide-react'
import { Link } from 'react-router-dom'
import { fetchRestaurants } from '../api/client'
import { Button, Card, CardContent, Input, StatusBadge } from '../components/ui'
import { RESTAURANTS as FALLBACK_RESTAURANTS } from '../data/studentMockData'

const BUDGET_FILTERS = [
  { id: 'all', label: 'All Budgets', maxPrice: Infinity },
  { id: 'under_100', label: 'Under ₹100', maxPrice: 100 },
  { id: 'under_150', label: 'Under ₹150', maxPrice: 150 },
]

export function StudentDiscoverPage() {
  const [restaurants, setRestaurants] = useState(FALLBACK_RESTAURANTS)
  const [query, setQuery] = useState('')
  const [budgetFilter, setBudgetFilter] = useState('all')
  const [verifiedOnly, setVerifiedOnly] = useState(false)

  useEffect(() => {
    let active = true
    fetchRestaurants()
      .then((data) => {
        if (active && Array.isArray(data) && data.length > 0) {
          setRestaurants(data)
        }
      })
      .catch(() => {
        // Fallback to local dataset when backend is offline
      })
    return () => {
      active = false
    }
  }, [])

  const filtered = useMemo(() => {
    const budget = BUDGET_FILTERS.find((b) => b.id === budgetFilter) || BUDGET_FILTERS[0]
    const q = query.trim().toLowerCase()

    return restaurants.filter((r) => {
      const matchesQuery =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.area.toLowerCase().includes(q)
      const matchesBudget = r.priceForOne <= budget.maxPrice
      const matchesVerified = !verifiedOnly || r.fssaiStatus === 'verified'
      return matchesQuery && matchesBudget && matchesVerified
    })
  }, [restaurants, query, budgetFilter, verifiedOnly])

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-[#FFE9D6]/65 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#FC8019]">
              <MapPin className="h-3.5 w-3.5" />
              Campus Delivery Zone
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2F28] sm:text-4xl">
              Affordable meals, verified food standards.
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#0F2F28]/80">
              Compare budget-friendly campus restaurants with transparent FSSAI status, hygiene
              inspection records, and verified partner improvements.
            </p>
          </div>
          <Link to="/student/complaints">
            <Button variant="secondary">Report / Track Complaint</Button>
          </Link>
        </div>

        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search restaurants, thalis, dosa, biryani..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {BUDGET_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setBudgetFilter(f.id)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                  budgetFilter === f.id
                    ? 'bg-[#FC8019] text-white'
                    : 'bg-white text-[#0F2F28] hover:bg-gray-50'
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setVerifiedOnly((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                verifiedOnly
                  ? 'border-[#1E9E63] bg-[#DDF4E8] text-[#1E9E63]'
                  : 'border-gray-200 bg-white text-[#0F2F28] hover:bg-gray-50'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              FSSAI Verified Only
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-base font-semibold text-[#0F2F28]">
            No restaurants match your current filters
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Try clearing your search or expanding your budget filter.
          </p>
          <div className="mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setQuery('')
                setBudgetFilter('all')
                setVerifiedOnly(false)
              }}
            >
              Reset Filters
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((rest) => (
            <Link key={rest.id} to={`/student/restaurants/${rest.id}`} className="block">
              <Card hover padding="p-0" className="h-full overflow-hidden">
                <div className="relative h-44 w-full bg-gray-100">
                  <img
                    src={rest.image}
                    alt={rest.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute top-3 left-3">
                    <StatusBadge status={rest.fssaiStatus} />
                  </div>
                  <div className="absolute right-3 bottom-3 rounded-lg bg-[#0F2F28]/85 px-2.5 py-1 text-xs font-semibold text-white">
                    ₹{rest.priceForOne} for one
                  </div>
                </div>

                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-[#0F2F28]">{rest.name}</h2>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#DDF4E8] px-2 py-0.5 text-xs font-bold text-[#1E9E63]">
                      <Star className="h-3.5 w-3.5 fill-current" />
                      {rest.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-gray-500">{rest.cuisine}</p>

                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-600">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#FC8019]" />
                      {rest.deliveryTime}
                    </span>
                    <span>{rest.area}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
