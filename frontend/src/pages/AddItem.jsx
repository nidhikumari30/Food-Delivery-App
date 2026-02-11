import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Nav from "../components/Nav"
import { shopsApi, itemsApi } from "../api/axios"
import { IoArrowBack } from "react-icons/io5"


export default function AddItem() {
  const { shopId } = useParams()
  const navigate = useNavigate()
  const [shop, setShop] = useState(null)
  const [form, setForm] = useState({ name: "", description: "", price: "", category: "general" })
  const [image, setImage] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    shopsApi
      .get(`/${shopId}`)
      .then((res) => setShop(res.data))
      .catch(() => setShop(null))
  }, [shopId])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || form.price === "" || Number(form.price) < 0) {
      setError("Name and valid price are required")
      return
    }
    setError("")
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append("name", form.name.trim())
      fd.append("description", form.description.trim())
      fd.append("price", Number(form.price))
      fd.append("category", form.category)
      if (image) fd.append("image", image)
      await itemsApi.post(`/shop/${shopId}/items`, fd)
      navigate(`/owner/shop/${shopId}/items`)
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add item")
    } finally {
      setLoading(false)
    }
  }

  if (!shop) {
    return (
      <div className="min-h-screen bg-[#fff9f6]">
        <Nav />
        <div className="max-w-lg mx-auto px-4 py-8">Shop not found.</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fff9f6]">
      <Nav />
      <div className="max-w-lg mx-auto px-4 py-8">
        <button
          type="button"
          onClick={() => navigate(`/owner/shop/${shopId}/items`)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <IoArrowBack size={20} />
          Back to {shop.name}
        </button>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Add food item</h1>
        <p className="text-gray-500 text-sm mb-6">{shop.name}</p>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Item name *</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Margherita Pizza"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Short description"
              rows={2}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
            <input
              type="number"
              name="price"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="0"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            >
              <option value="general">General</option>
              <option value="starter">Starter</option>
              <option value="main">Main</option>
              <option value="dessert">Dessert</option>
              <option value="beverage">Beverage</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImage(e.target.files?.[0] || null)}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-medium file:bg-[var(--primary)] file:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl btn-primary text-white font-semibold disabled:opacity-50"
          >
            {loading ? "Adding..." : "Add item"}
          </button>
        </form>
      </div>
    </div>
  )
}
