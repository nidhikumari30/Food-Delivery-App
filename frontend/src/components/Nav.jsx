import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useDispatch, useSelector } from "react-redux"
import axios from "axios"
import { logout as logoutAction } from "../store/slices/authSlice"
import { IoMenu, IoClose, IoPersonCircleOutline, IoRestaurantOutline, IoCartOutline, IoLogOutOutline } from "react-icons/io5"

const API = "http://localhost:5000/api/auth"

export default function Nav() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const cartItems = useSelector((state) => state.cart?.items || [])
  const cartCount = user?.role === "user" ? cartItems.reduce((s, i) => s + i.quantity, 0) : 0
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await axios.get(`${API}/signout`, { withCredentials: true })
      dispatch(logoutAction())
      navigate("/signin")
    } catch (err) {
      dispatch(logoutAction())
      navigate("/signin")
    }
    setMenuOpen(false)
  }

  const primaryColor = "var(--primary)"
  const navLinks = [
    { to: "/", label: "Home", icon: IoRestaurantOutline },
    ...(user?.role === "owner" ? [{ to: "/owner/dashboard", label: "Dashboard", icon: IoRestaurantOutline }] : []),
    ...(user?.role === "user" ? [
      { to: "/user/dashboard", label: "Dashboard", icon: IoRestaurantOutline },
      { to: "/user/shops", label: "Restaurants", icon: IoRestaurantOutline },
      { to: "/user/cart", label: cartCount ? `Cart (${cartCount})` : "Cart", icon: IoCartOutline },
      { to: "/user/orders", label: "Orders", icon: IoCartOutline },
    ] : []),
  ]

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl" style={{ color: primaryColor }}>
          <span className="text-2xl">🍔</span>
          <span>FoodHub</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="text-gray-600 hover:text-gray-900 font-medium transition flex items-center gap-1.5"
            >
              <Icon size={18} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2 text-gray-600">
                {user.avatar ? (
                  <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <IoPersonCircleOutline size={28} className="text-gray-400" />
                )}
                <span className="text-sm font-medium truncate max-w-[120px]">{user.fullName}</span>
              </div>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-gray-600 hover:bg-gray-100 transition"
              >
                <IoLogOutOutline size={18} />
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link
                to="/signin"
                className="px-4 py-2 rounded-lg font-medium text-gray-600 hover:bg-gray-100 transition"
              >
                Sign in
              </Link>
              <Link
                to="/signup"
                className="px-4 py-2 rounded-xl btn-primary text-white font-semibold transition hover:opacity-90"
              >
                Sign up
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <IoClose size={24} /> : <IoMenu size={24} />}
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white py-3 px-4 space-y-2">
          {navLinks.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="block py-2 text-gray-600 font-medium"
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </Link>
          ))}
          {user ? (
            <button
              onClick={handleSignOut}
              className="block w-full text-left py-2 text-gray-600 font-medium"
            >
              Sign out
            </button>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link to="/signin" className="flex-1 py-2.5 text-center rounded-xl border-2 border-gray-200 font-medium text-gray-700" onClick={() => setMenuOpen(false)}>
                Sign in
              </Link>
              <Link to="/signup" className="flex-1 py-2.5 text-center rounded-xl btn-primary text-white font-semibold" onClick={() => setMenuOpen(false)}>
                Sign up
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
