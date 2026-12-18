import { Calendar, CheckCircle2, Info, ShieldCheck, Wrench } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, StatusBadge } from '../ui'

export function FoodTrustPanel({ restaurant }) {
  if (!restaurant) return null

  return (
    <Card className="border-[#1E9E63]/20 bg-white">
      <CardHeader>
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#1E9E63]" />
            <CardTitle>FoodTrust Transparency Panel</CardTitle>
          </div>
          <CardDescription>
            Independently sourced registration, hygiene, and improvement records
          </CardDescription>
        </div>
        <StatusBadge status={restaurant.fssaiStatus} />
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              FSSAI Licence Status
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <StatusBadge status={restaurant.fssaiStatus} />
            </div>
            <p className="mt-2 text-xs text-gray-600">
              Licence ID: <span className="font-mono font-medium">{restaurant.fssaiNumber}</span>
            </p>
          </div>

          <div className="rounded-2xl bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
              Official Hygiene Inspection
            </p>
            <div className="mt-2">
              <StatusBadge status={restaurant.hygieneStatus} />
            </div>
            <p className="mt-2 text-xs text-gray-600">
              {restaurant.hygieneRating || 'No official hygiene inspection rating available'}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#0F2F28]/10 bg-[#DCEEFF]/50 p-3 text-xs text-[#0F2F28]">
          <Info className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            A valid FSSAI licence confirms food-business registration only and is{' '}
            <strong>not</strong> proof of a recent kitchen hygiene inspection.
          </p>
        </div>

        <div className="grid gap-3 text-xs text-gray-600 sm:grid-cols-2">
          <div>
            <span className="font-semibold text-[#0F2F28]">Verification Source:</span>{' '}
            {restaurant.verificationSource}
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-gray-400" />
            <span className="font-semibold text-[#0F2F28]">Last Verified:</span>{' '}
            {restaurant.lastVerifiedDate}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Food-Safety Credentials
          </p>
          {restaurant.credentials.length === 0 ? (
            <p className="mt-1.5 text-xs text-gray-500">No verified credentials listed yet.</p>
          ) : (
            <div className="mt-2 flex flex-wrap gap-2">
              {restaurant.credentials.map((cred) => (
                <span
                  key={cred}
                  className="inline-flex items-center gap-1 rounded-full bg-[#DDF4E8] px-3 py-1 text-xs font-medium text-[#0F2F28]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#1E9E63]" />
                  {cred}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
            Verified Improvement Records
          </p>
          {restaurant.improvementRecords.length === 0 ? (
            <p className="mt-1.5 text-xs text-gray-500">
              No verified corrective-action records on file.
            </p>
          ) : (
            <div className="mt-2 space-y-2">
              {restaurant.improvementRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-[#1E9E63]/20 bg-[#DDF4E8]/35 p-3"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#1E9E63]">
                      <Wrench className="h-3.5 w-3.5" />
                      {rec.id}
                    </span>
                    <span className="text-gray-500">{rec.date}</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[#0F2F28]">Issue: {rec.issue}</p>
                  <p className="mt-0.5 text-xs text-gray-600">Action: {rec.action}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
