import { useEffect, useState } from 'react'
import { Layers, Search } from 'lucide-react'
import { apiFetch } from '../api/client'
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
} from '../components/ui'

export function AdminMcpPage() {
  const [status, setStatus] = useState(null)
  const [orderId, setOrderId] = useState('SWG-994120')
  const [orderResult, setOrderResult] = useState(null)

  useEffect(() => {
    let active = true
    apiFetch('/mcp/status')
      .then((data) => {
        if (active) setStatus(data)
      })
      .catch(() => {
        if (active) {
          setStatus({
            live_mcp_available: false,
            mode: 'simulated_adapter',
            simulated: true,
            limitation:
              'Backend offline or no live Swiggy MCP server connected; simulated adapter mode.',
          })
        }
      })
    return () => {
      active = false
    }
  }, [])

  async function handleVerifyOrder(e) {
    e.preventDefault()
    if (!orderId.trim()) return
    try {
      const data = await apiFetch(`/mcp/verify-order/${encodeURIComponent(orderId.trim())}`)
      setOrderResult(data)
    } catch {
      setOrderResult({
        order_id: orderId.trim().toUpperCase(),
        simulated: true,
        order_found: orderId.trim().toUpperCase().startsWith('SWG-'),
        disclaimer: 'Simulated adapter response (backend offline).',
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div>
            <div className="flex items-center gap-2">
              <Layers className="h-5 w-5 text-[#FC8019]" />
              <CardTitle>Swiggy MCP Integration Adapter</CardTitle>
            </div>
            <CardDescription>
              Modular adapter for Swiggy MCP capabilities with transparent simulation labelling
            </CardDescription>
          </div>
          <StatusBadge
            status={status?.live_mcp_available ? 'verified' : 'unable_to_verify'}
            label={status?.live_mcp_available ? 'Live MCP' : 'Simulated Adapter'}
          />
        </CardHeader>
        <CardContent className="space-y-4">
          <Notification
            type="info"
            title="Environment Limitation Documented"
            message={
              status?.limitation ||
              'No live Swiggy MCP server is connected in this environment.'
            }
          />
          {status?.capabilities && (
            <div className="flex flex-wrap gap-2">
              {status.capabilities.map((cap) => (
                <span
                  key={cap}
                  className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-[#0F2F28]"
                >
                  {cap}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Test Simulated Order Verification</CardTitle>
            <CardDescription>
              Verifies order ID format via the Swiggy MCP adapter (clearly labelled simulated)
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleVerifyOrder} className="flex flex-col gap-3 sm:flex-row">
            <Input
              icon={Search}
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Enter Order ID (e.g. SWG-994120)"
            />
            <Button type="submit" className="shrink-0">
              Verify via Adapter
            </Button>
          </form>
          {orderResult && (
            <pre className="overflow-x-auto rounded-xl bg-gray-50 p-4 text-xs text-gray-700">
              {JSON.stringify(orderResult, null, 2)}
            </pre>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
