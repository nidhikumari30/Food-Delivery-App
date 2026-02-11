import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Nav from "../components/Nav"
import { ordersApi, shopsApi } from "../api/axios"
import { IoArrowBack, IoTimeOutline } from "react-icons/io5"

const statusOptions = [
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
]
const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  out_for_delivery: "bg-orange-100 text-orange-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
}

export default function OwnerOrders() {
  const { shopId } = useParams()
  const navigate = useNavigate()
  const [shop, setShop] = useState(null)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [updating, setUpdating] = useState(null)

  useEffect(() => {
    shopsApi
      .get(`/${shopId}`)
      .then((res) => setShop(res.data))
      .catch(() => setShop(null))
  }, [shopId])

  const loadOrders = () => {
    ordersApi
      .get(`/shop/${shopId}`)
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load orders"))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadOrders()
  }, [shopId])

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdating(orderId)
    try {
      await ordersApi.patch(`/${orderId}/status`, { status: newStatus })
      loadOrders()
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status")
    } finally {
      setUpdating(null)
    }
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-[var(--primary-light)]">
        <Nav />
        <div className="max-w-4xl mx-auto px-4 py-8">Shop not found.</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <button
          type="button"
          onClick={() => navigate("/owner/shops")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <IoArrowBack size={20} />
          Back to shops
        </button>
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Orders</h1>
        <p className="text-gray-500 text-sm mb-6">{shop.name}</p>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center text-gray-500 border border-gray-200">
            <IoTimeOutline size={48} className="mx-auto mb-4 opacity-50" />
            <p>No orders yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm"
              >
                <div className="flex flex-wrap justify-between items-start gap-3 mb-3">
                  <div>
                    <p className="font-semibold text-gray-800">
                      Order #{order._id?.slice(-6)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {order.userId?.fullName} · {order.userId?.email}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <IoTimeOutline size={12} />
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColors[order.status] || "bg-gray-100"}`}>
                    {order.status.replace(/_/g, " ")}
                  </span>
                </div>
                <div className="text-sm text-gray-600 mb-3">
                  {order.items?.map((i) => `${i.name} x${i.quantity}`).join(", ")}
                </div>
                <p className="text-sm font-semibold text-[var(--primary)] mb-3">
                  ₹{order.totalAmount}
                  {order.deliveryAddress && (
                    <span className="block text-gray-500 font-normal mt-1">{order.deliveryAddress}</span>
                  )}
                </p>
                {order.status !== "delivered" && order.status !== "cancelled" && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
                    {statusOptions
                      .filter((s) => s.value !== order.status)
                      .map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={updating === order._id}
                          onClick={() => handleStatusChange(order._id, opt.value)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                        >
                          {updating === order._id ? "..." : opt.label}
                        </button>
                      ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
