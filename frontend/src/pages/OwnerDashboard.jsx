import { Link } from "react-router-dom"
import Nav from "../components/Nav"
import { IoAddCircleOutline, IoRestaurantOutline, IoReceiptOutline } from "react-icons/io5"


export default function OwnerDashboard() {
  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Owner Dashboard</h1>
        <p className="text-gray-600 mb-8">Manage your restaurant, menu, and orders.</p>
        <div className="flex flex-wrap gap-4">
          <Link
            to="/owner/shop/create"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl btn-primary text-white font-medium"
          >
            <IoAddCircleOutline size={20} />
            Create shop
          </Link>
          <Link
            to="/owner/shops"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-medium border-2 border-[var(--primary)] text-[var(--primary)] hover:bg-[var(--primary-light)] transition"
          >
            <IoRestaurantOutline size={20} />
            My shops
          </Link>
        </div>
        <p className="text-sm text-gray-500 mt-6">Go to My shops → select a shop → Menu or Orders</p>
      </div>
    </div>
  )
}
