import { useEffect, useState } from 'react'
import { ArrowLeft, Clock, MapPin, ShoppingBag, Star } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { fetchRestaurantById } from '../api/client'
import { FoodTrustPanel } from '../components/student/FoodTrustPanel'
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Notification,
} from '../components/ui'
import { RESTAURANTS as FALLBACK_RESTAURANTS } from '../data/studentMockData'

const ORDERS_STORAGE_KEY = 'foodtrust_student_orders_v1'

export function StudentRestaurantDetailPage() {
  const { id } = useParams()
  const [restaurant, setRestaurant] = useState(
    () => FALLBACK_RESTAURANTS.find((r) => r.id === id) || null,
  )
  const [recentOrder, setRecentOrder] = useState(null)

  useEffect(() => {
    let active = true
    fetchRestaurantById(id)
      .then((data) => {
        if (active && data) setRestaurant(data)
      })
      .catch(() => {
        // Fallback to local dataset when backend is offline
      })
    return () => {
      active = false
    }
  }, [id])

  if (!restaurant) {
    return (
      <Card className="py-12 text-center">
        <p className="text-base font-semibold text-[#0F2F28]">Restaurant not found</p>
        <div className="mt-4">
          <Link to="/student">
            <Button variant="outline">Back to Discovery</Button>
          </Link>
        </div>
      </Card>
    )
  }

  function handleSimulateOrder(item) {
    const orderId = `SWG-${Math.floor(100000 + Math.random() * 900000)}`
    const orderRecord = {
      orderId,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      itemName: item.name,
      price: item.price,
      placedAt: new Date().toISOString(),
    }
    try {
      const existing = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]')
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([orderRecord, ...existing].slice(0, 10)))
    } catch {
      // Ignore storage errors
    }
    setRecentOrder(orderRecord)
  }

  return (
    <div className="space-y-6">
      <Link
        to="/student"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FC8019] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Restaurants
      </Link>

      <div className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-xs">
        <div className="grid md:grid-cols-3">
          <div className="h-56 md:h-auto">
            <img
              src={restaurant.image}
              alt={restaurant.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="p-6 md:col-span-2 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold text-[#0F2F28] sm:text-3xl">{restaurant.name}</h1>
                <p className="mt-1 text-sm text-gray-500">{restaurant.cuisine}</p>
              </div>
              <div className="flex items-center gap-1.5 rounded-xl bg-[#DDF4E8] px-3 py-1.5 text-sm font-bold text-[#1E9E63]">
                <Star className="h-4 w-4 fill-current" />
                {restaurant.rating} ({restaurant.ratingCount})
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-[#FC8019]" />
                {restaurant.area}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#FC8019]" />
                {restaurant.deliveryTime}
              </span>
              <span className="font-semibold text-[#0F2F28]">
                ₹{restaurant.priceForOne} average for one
              </span>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={`/student/complaints?restaurantId=${restaurant.id}`}>
                <Button variant="outline" size="sm">
                  Report Quality Issue
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {recentOrder && (
        <Notification
          type="success"
          title={`Simulated Order Placed: ${recentOrder.orderId}`}
          message={`${recentOrder.itemName} (₹${recentOrder.price}) from ${recentOrder.restaurantName}. You can use Order ID ${recentOrder.orderId} to test complaint submission.`}
          onDismiss={() => setRecentOrder(null)}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Campus Menu</CardTitle>
                <CardDescription>Simulate an order to generate a trackable Order ID</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {restaurant.menu.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-gray-100 p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-block h-3 w-3 rounded-xs border ${
                          item.veg
                            ? 'border-[#1E9E63] bg-[#DDF4E8]'
                            : 'border-red-600 bg-red-100'
                        }`}
                        title={item.veg ? 'Veg' : 'Non-Veg'}
                      />
                      <span className="text-sm font-semibold text-[#0F2F28]">{item.name}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                      <span className="font-semibold text-[#0F2F28]">₹{item.price}</span>
                      {item.tag && (
                        <span className="rounded-full bg-[#FFE9D6] px-2 py-0.5 text-[11px] font-medium text-[#FC8019]">
                          {item.tag}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    icon={ShoppingBag}
                    onClick={() => handleSimulateOrder(item)}
                  >
                    Order
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          <FoodTrustPanel restaurant={restaurant} />
        </div>
      </div>
    </div>
  )
}
