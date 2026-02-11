import { useState, useEffect } from "react"
import { useNavigate, Link } from "react-router-dom"
import Nav from "../components/Nav"
import { shopsApi } from "../api/axios"
import { IoAddCircleOutline, IoRestaurantOutline, IoReceiptOutline } from "react-icons/io5"


export default function MyShops() {
  const navigate = useNavigate()
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    shopsApi
      .get("/owner/mine")
      .then((res) => setShops(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load shops"))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">My shops</h1>
          <Link
            to="/owner/shop/create"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-primary text-white font-medium"
          >
            <IoAddCircleOutline size={20} />
            Add shop
          </Link>
        </div>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center text-gray-500 border border-gray-200">
            <IoRestaurantOutline size={48} className="mx-auto mb-4 opacity-50" />
            <p>No shops yet.</p>
            <Link
              to="/owner/shop/create"
              className="mt-4 inline-block px-4 py-2.5 rounded-xl btn-primary text-white font-semibold"
            >
              Create your first shop
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {shops.map((shop) => (
              <div
                key={shop._id}
                className="bg-white rounded-xl border border-gray-200 p-4 flex flex-col sm:flex-row sm:items-center gap-4"
              >
                <div className="w-20 h-20 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                  {shop.image ? (
                    <img src={shop.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">🍴</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-800">{shop.name}</h3>
                  <p className="text-sm text-gray-500 truncate">{shop.description || shop.address || "—"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    to={`/owner/shop/${shop._id}/items`}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Menu
                  </Link>
                  <Link
                    to={`/owner/shop/${shop._id}/orders`}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    <IoReceiptOutline size={18} />
                    Orders
                  </Link>
                  <Link
                    to={`/owner/shop/${shop._id}/add-item`}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl btn-primary text-white text-sm font-medium"
                  >
                    <IoAddCircleOutline size={18} />
                    Add item
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
