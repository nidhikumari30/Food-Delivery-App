import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import Nav from "../components/Nav"
import { ordersApi } from "../api/axios"
import { useSelector } from "react-redux"
import { IoCartOutline, IoTimeOutline } from "react-icons/io5"

const statusColors = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-blue-100 text-blue-800",
  preparing: "bg-purple-100 text-purple-800",
  out_for_delivery: "bg-orange-100 text-orange-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
}

export default function MyOrders() {
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!user) {
      navigate("/signin")
      return
    }
    ordersApi
      .get("/my-orders")
      .then((res) => setOrders(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load orders"))
      .finally(() => setLoading(false))
  }, [user, navigate])

  if (!user) return null

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">My Orders</h1>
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
            <IoCartOutline size={48} className="mx-auto mb-4 opacity-50" />
            <p>No orders yet.</p>
            <button
              type="button"
              onClick={() => navigate("/user/dashboard")}
              className="mt-4 px-4 py-2.5 rounded-xl btn-primary text-white font-semibold"
            >
              Order food
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm cursor-pointer hover:shadow-md transition"
                onClick={() => navigate(`/user/order/${order._id}/track`)}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <p className="font-semibold text-gray-800">
                      {order.shopId?.name || "Shop"}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-1">
                      <IoTimeOutline size={12} />
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full capitalize ${statusColors[order.status] || "bg-gray-100"}`}>
                    {order.status.replace(/_/g, " ")}
                  </span>
                </div>
                <p className="text-sm text-gray-600">
                  {order.items?.length} item(s) · ₹{order.totalAmount}
                </p>
                {order.deliveryAddress && (
                  <p className="text-xs text-gray-500 mt-1 truncate">{order.deliveryAddress}</p>
                )}
                <p className="text-xs mt-2 font-medium text-[var(--primary)]">Tap to track</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
