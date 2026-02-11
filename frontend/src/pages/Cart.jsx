import { useState } from "react"
import { useNavigate } from "react-router-dom"
import Nav from "../components/Nav"
import { useSelector, useDispatch } from "react-redux"
import { removeFromCart, updateQuantity, clearCart } from "../store/slices/cartSlice"
import { ordersApi } from "../api/axios"
import { IoTrashOutline, IoAdd, IoRemove } from "react-icons/io5"

const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js"

export default function Cart() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { items, shopId, shopName } = useSelector((state) => state.cart)
  const [deliveryAddress, setDeliveryAddress] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0)

  const loadRazorpay = () => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve()
        return
      }
      const script = document.createElement("script")
      script.src = RAZORPAY_SCRIPT
      script.onload = () => resolve()
      script.onerror = () => resolve()
      document.body.appendChild(script)
    })
  }

  const handleCheckout = async () => {
    if (!user) {
      navigate("/signin")
      return
    }
    if (!items.length || !shopId) {
      setError("Cart is empty")
      return
    }
    if (!deliveryAddress.trim()) {
      setError("Please enter your delivery address")
      return
    }
    setError("")
    setLoading(true)
    try {
      const payload = {
        shopId,
        items: items.map(({ itemId, name, price, quantity }) => ({ itemId, name, price, quantity })),
        deliveryAddress,
      }
      const { data } = await ordersApi.post("/", payload)
      const { order, razorpayOrderId, amount, currency, keyId } = data
      if (!razorpayOrderId || !keyId) {
        dispatch(clearCart())
        navigate("/user/orders")
        return
      }
      await loadRazorpay()
      const options = {
        key: keyId,
        amount,
        currency: currency || "INR",
        order_id: razorpayOrderId,
        name: "FoodHub",
        description: `Order from ${shopName}`,
        handler: async (response) => {
          try {
            await ordersApi.post("/verify-payment", {
              orderId: order._id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })
            dispatch(clearCart())
            navigate("/user/orders")
          } catch (err) {
            setError(err.response?.data?.message || "Payment verification failed")
          }
        },
        prefill: { email: user.email, name: user.fullName },
      }
      const rzp = new window.Razorpay(options)
      rzp.on("payment.failed", () => setError("Payment failed"))
      rzp.open()
    } catch (err) {
      setError(err.response?.data?.message || "Checkout failed")
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    navigate("/signin")
    return null
  }

  if (!items.length) {
    return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 text-center">
          <p className="text-gray-600 mb-4">Your cart is empty.</p>
            <button
              type="button"
              onClick={() => navigate("/user/dashboard")}
              className="px-4 py-2.5 rounded-xl btn-primary text-white font-semibold"
            >
            Browse restaurants
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Cart</h1>
        <p className="text-gray-500 text-sm mb-6">{shopName}</p>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        <div className="bg-white rounded-xl border border-gray-200 divide-y divide-gray-200">
          {items.map((item) => (
            <div key={item.itemId} className="p-4 flex gap-4">
              <div className="w-16 h-16 rounded-lg bg-gray-100 overflow-hidden flex-shrink-0">
                {item.image ? (
                  <img src={item.image} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-800 truncate">{item.name}</h3>
                <p className="text-sm font-semibold text-[var(--primary)]">₹{item.price}</p>
                <div className="flex items-center gap-2 mt-1">
                  <button
                    type="button"
                    onClick={() => dispatch(updateQuantity({ itemId: item.itemId, quantity: item.quantity - 1 }))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    <IoRemove size={16} />
                  </button>
                  <span className="w-8 text-center font-medium">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => dispatch(updateQuantity({ itemId: item.itemId, quantity: item.quantity + 1 }))}
                    className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    <IoAdd size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(removeFromCart(item.itemId))}
                    className="ml-2 text-red-500 hover:text-red-700 p-1"
                    title="Remove"
                  >
                    <IoTrashOutline size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">Delivery address</label>
          <textarea
            placeholder="Enter delivery address"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#ff4d2d]"
            rows={2}
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
          />
        </div>
        <div className="mt-6 flex items-center justify-between">
          <p className="text-lg font-bold text-gray-800">Total: ₹{total}</p>
          <button
            type="button"
            disabled={loading}
            onClick={handleCheckout}
            className="px-6 py-3 rounded-xl btn-primary text-white font-semibold disabled:opacity-50"
          >
            {loading ? "Processing..." : "Place order"}
          </button>
        </div>
      </div>
    </div>
  )
}
