import { Link } from "react-router-dom"
import { useSelector } from "react-redux"
import { IoRestaurantOutline, IoCartOutline, IoStarOutline } from "react-icons/io5"

export default function Home() {
  const { user } = useSelector((state) => state.auth)

  return (
    <div className="min-h-screen bg-gradient-to-b from-[var(--primary-light)] to-white">
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-20 text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-3 sm:mb-4 leading-tight">
          Order <span className="text-[var(--primary)]">delicious food</span>
          <br className="sm:hidden" /> in minutes
        </h1>
        <p className="text-gray-600 text-base sm:text-lg max-w-xl mx-auto mb-6 sm:mb-8 px-2">
          Browse restaurants, add to cart, and get your food delivered to your doorstep.
        </p>
        <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
          {!user ? (
            <>
              <Link
                to="/signup"
                className="px-5 sm:px-6 py-3 rounded-xl btn-primary text-white font-semibold shadow-lg hover:shadow-xl transition text-sm sm:text-base"
              >
                Get started
              </Link>
              <Link
                to="/signin"
                className="px-5 sm:px-6 py-3 rounded-xl font-semibold border-2 border-[var(--primary)] text-[var(--primary)] bg-white hover:bg-[var(--primary-light)] transition text-sm sm:text-base"
              >
                Sign in
              </Link>
            </>
          ) : (
            <>
              {user.role === "user" && (
                <Link
                  to="/user/dashboard"
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-xl btn-primary text-white font-semibold shadow-lg hover:shadow-xl transition"
                >
                  <IoCartOutline size={22} />
                  Browse & order
                </Link>
              )}
              {user.role === "owner" && (
                <Link
                  to="/owner/dashboard"
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-xl btn-primary text-white font-semibold shadow-lg hover:shadow-xl transition"
                >
                  <IoRestaurantOutline size={22} />
                  Owner dashboard
                </Link>
              )}
            </>
          )}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg border border-gray-100 text-center hover:shadow-xl transition">
            <div className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center bg-[var(--primary-light)]">
              <IoRestaurantOutline size={24} className="text-[var(--primary)]" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">Multiple restaurants</h3>
            <p className="text-gray-600 text-sm">Choose from a variety of cuisines and restaurants near you.</p>
          </div>
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg border border-gray-100 text-center hover:shadow-xl transition">
            <div className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center bg-[var(--primary-light)]">
              <IoCartOutline size={24} className="text-[var(--primary)]" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">Easy ordering</h3>
            <p className="text-gray-600 text-sm">Add to cart, checkout with Razorpay, and track your order live.</p>
          </div>
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg border border-gray-100 text-center hover:shadow-xl transition sm:col-span-2 md:col-span-1">
            <div className="w-12 h-12 rounded-full mx-auto mb-4 flex items-center justify-center bg-[var(--primary-light)]">
              <IoStarOutline size={24} className="text-[var(--primary)]" />
            </div>
            <h3 className="font-semibold text-gray-800 mb-2">Fast delivery</h3>
            <p className="text-gray-600 text-sm">Real-time map tracking so you know exactly when your food arrives.</p>
          </div>
        </div>
      </section>
    </div>
  )
}
