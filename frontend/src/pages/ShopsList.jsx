import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import Nav from "../components/Nav"
import { shopsApi } from "../api/axios"
import { IoRestaurantOutline } from "react-icons/io5"


export default function ShopsList() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    shopsApi
      .get("/")
      .then((res) => setShops(res.data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load shops"))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Restaurants</h1>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center text-gray-500 border border-gray-200">
            <IoRestaurantOutline size={48} className="mx-auto mb-4 opacity-50" />
            <p>No restaurants yet. Check back later.</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {shops.map((shop) => (
              <Link
                key={shop._id}
                to={`/user/shop/${shop._id}`}
                className="block bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition"
              >
                <div className="aspect-[16/10] bg-gray-100">
                  {shop.image ? (
                    <img src={shop.image} alt={shop.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400 text-5xl">🍴</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800">{shop.name}</h3>
                  <p className="text-sm text-gray-500 truncate">{shop.description || shop.address || "Order now"}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
