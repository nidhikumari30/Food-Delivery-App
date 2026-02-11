import { Link } from "react-router-dom"
import Nav from "../components/Nav"
import { IoRestaurantOutline, IoCartOutline, IoReceiptOutline } from "react-icons/io5"
import { useSelector } from "react-redux"


export default function UserDashboard() {
  const { items, shopName } = useSelector((state) => state.cart)
  const cartCount = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
        <p className="text-gray-600 mb-8">Browse restaurants, add to cart, and order food.</p>
        <div className="grid gap-4 md:grid-cols-3">
          <Link
            to="/user/shops"
            className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[var(--primary-light)]">
              <IoRestaurantOutline size={24} className="text-[var(--primary)]" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Restaurants</h3>
              <p className="text-sm text-gray-500">Browse & order</p>
            </div>
          </Link>
          <Link
            to="/user/cart"
            className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-full flex items-center justify-center relative bg-[var(--primary-light)]">
              <IoCartOutline size={24} className="text-[var(--primary)]" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">Cart</h3>
              <p className="text-sm text-gray-500">{cartCount ? `${cartCount} item(s)` : "View cart"}</p>
            </div>
          </Link>
          <Link
            to="/user/orders"
            className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition flex items-center gap-4"
          >
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[var(--primary-light)]">
              <IoReceiptOutline size={24} className="text-[var(--primary)]" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-800">My Orders</h3>
              <p className="text-sm text-gray-500">Order history</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
}
