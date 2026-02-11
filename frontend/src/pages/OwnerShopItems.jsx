import { useState, useEffect } from "react"
import { useParams, useNavigate, Link } from "react-router-dom"
import Nav from "../components/Nav"
import { shopsApi, itemsApi } from "../api/axios"
import { IoAddCircleOutline, IoArrowBack, IoTrashOutline, IoReceiptOutline } from "react-icons/io5"


export default function OwnerShopItems() {
  const { shopId } = useParams()
  const navigate = useNavigate()
  const [shop, setShop] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const loadShop = () => {
    shopsApi.get(`/${shopId}`).then((res) => setShop(res.data)).catch(() => setShop(null))
  }
  const loadItems = () => {
    itemsApi
      .get(`/shop/${shopId}/items`)
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadShop()
    loadItems()
  }, [shopId])

  const handleDelete = async (itemId) => {
    if (!window.confirm("Delete this item?")) return
    try {
      await itemsApi.delete(`/${itemId}`)
      loadItems()
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete")
    }
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-[#fff9f6]">
        <Nav />
        <div className="max-w-4xl mx-auto px-4 py-8">Shop not found.</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fff9f6]">
      <Nav />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          type="button"
          onClick={() => navigate("/owner/dashboard")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <IoArrowBack size={20} />
          Back
        </button>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h1 className="text-2xl font-bold text-gray-800">{shop.name} – Menu</h1>
          <div className="flex gap-2">
            <Link
              to={`/owner/shop/${shopId}/orders`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-[var(--primary)] text-[var(--primary)] font-medium hover:bg-[var(--primary-light)]"
            >
              <IoReceiptOutline size={20} />
              Orders
            </Link>
            <Link
              to={`/owner/shop/${shopId}/add-item`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl btn-primary text-white font-medium"
            >
              <IoAddCircleOutline size={20} />
              Add item
            </Link>
          </div>
        </div>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-40 rounded-xl bg-gray-200 animate-pulse" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center text-gray-500 border border-gray-200">
            <p>No items yet.</p>
            <Link
              to={`/owner/shop/${shopId}/add-item`}
              className="mt-4 inline-block px-4 py-2.5 rounded-xl btn-primary text-white font-semibold"
            >
              Add first item
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-gray-100">
                  {item.image ? (
                    <img src={item.image} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">🍽️</div>
                  )}
                </div>
                <div className="p-3 flex-1">
                  <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
                  <p className="text-sm font-semibold text-[var(--primary)]">₹{item.price}</p>
                </div>
                <div className="p-2 border-t border-gray-100 flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleDelete(item._id)}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 text-red-600 hover:bg-red-50 rounded-lg text-sm"
                  >
                    <IoTrashOutline size={16} />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
