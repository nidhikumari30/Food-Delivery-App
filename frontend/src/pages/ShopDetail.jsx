import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Nav from "../components/Nav"
import FoodCard from "../components/FoodCard"
import { shopsApi, itemsApi } from "../api/axios"
import { useSelector } from "react-redux"
import { IoCartOutline, IoArrowBack } from "react-icons/io5"


export default function ShopDetail() {
  const { shopId } = useParams()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const { items: cartItems, shopId: cartShopId } = useSelector((state) => state.cart)
  const [shop, setShop] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    shopsApi
      .get(`/${shopId}`)
      .then((res) => setShop(res.data))
      .catch((err) => setError(err.response?.data?.message || "Shop not found"))
  }, [shopId])

  useEffect(() => {
    itemsApi
      .get(`/shop/${shopId}/items`)
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [shopId])

  const cartCount = cartShopId === shopId ? cartItems.reduce((s, i) => s + i.quantity, 0) : 0

  if (!user) {
    navigate("/signin")
    return null
  }

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <button
          type="button"
          onClick={() => navigate("/user/dashboard")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <IoArrowBack size={20} />
          Back to restaurants
        </button>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        {shop && (
          <>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-6 flex flex-col md:flex-row">
              <div className="md:w-1/3 aspect-video md:aspect-square bg-gray-100">
                {shop.image ? (
                  <img src={shop.image} alt={shop.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">🍴</div>
                )}
              </div>
              <div className="p-6 flex-1">
                <h1 className="text-2xl font-bold text-gray-800">{shop.name}</h1>
                <p className="text-gray-600 mt-1">{shop.description || "Order delicious food"}</p>
                {shop.address && (
                  <p className="text-sm text-gray-500 mt-2">{shop.address}</p>
                )}
                <div className="mt-4 flex gap-3">
                  {cartCount > 0 && (
                    <button
                      type="button"
                      onClick={() => navigate("/user/cart")}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-primary text-white font-medium"
                    >
                      <IoCartOutline size={20} />
                      Cart ({cartCount})
                    </button>
                  )}
                </div>
              </div>
            </div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Menu</h2>
            {loading ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-48 rounded-xl bg-gray-200 animate-pulse" />
                ))}
              </div>
            ) : items.length === 0 ? (
              <div className="bg-white rounded-xl p-8 text-center text-gray-500 border border-gray-200">
                No items in menu yet.
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <FoodCard
                    key={item._id}
                    item={item}
                    shopId={shop._id}
                    shopName={shop.name}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
