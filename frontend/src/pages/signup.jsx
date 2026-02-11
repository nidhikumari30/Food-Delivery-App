import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { useDispatch } from "react-redux"
import { setUser } from "../store/slices/authSlice"

const API = "http://localhost:5000/api/auth"
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ""

function Signup() {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
  })
  const [role, setRole] = useState("user")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !window.google) {
      const s = document.createElement("script")
      s.src = "https://accounts.google.com/gsi/client"
      s.async = true
      s.onload = () => {
        if (window.google?.accounts?.id) {
          window.google.accounts.id.initialize({
            client_id: GOOGLE_CLIENT_ID,
            callback: async (res) => {
              if (!res?.credential) return
              setError("")
              setLoading(true)
              try {
                const { data } = await axios.post(`${API}/google`, { credential: res.credential }, { withCredentials: true })
                dispatch(setUser(data))
                navigate("/")
              } catch (err) {
                setError(err.response?.data?.message || "Google sign-up failed")
              } finally {
                setLoading(false)
              }
            },
          })
          const el = document.getElementById("googleSignUpButton")
          if (el) window.google.accounts.id.renderButton(el, { theme: "outline", size: "large", width: el.offsetWidth, text: "signup_with" })
        }
      }
      document.head.appendChild(s)
      return () => {}
    } else if (GOOGLE_CLIENT_ID && window.google?.accounts?.id) {
      const el = document.getElementById("googleSignUpButton")
      if (el) window.google.accounts.id.renderButton(el, { theme: "outline", size: "large", width: el.offsetWidth, text: "signup_with" })
    }
  }, [GOOGLE_CLIENT_ID, dispatch, navigate])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    const roleMap = { user: "user", owner: "owner", deliveryBoy: "deliveryboy" }
    try {
      const response = await axios.post(
        `${API}/signup`,
        { ...formData, role: roleMap[role] },
        { withCredentials: true }
      )
      dispatch(setUser(response.data))
      navigate("/")
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error
      if (msg) setError(msg)
      else if (err.response) setError(`Error ${err.response.status}. Please check your details.`)
      else setError("Cannot reach server. Is the backend running on http://localhost:5000?")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 sm:p-6 bg-[var(--primary-light)]">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-xl border border-gray-100">
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-1">
            FoodHub
          </h1>
          <p className="text-sm text-gray-500">
            Create your account for delicious food deliveries
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1.5">
              Full Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1.5">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
            />
          </div>

          <div>
            <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-1.5">
              Mobile
            </label>
            <input
              id="mobile"
              name="mobile"
              type="tel"
              placeholder="10-digit number"
              value={formData.mobile}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Min 6 characters"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 pr-12 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              I am a
            </label>
            <div className="grid grid-cols-3 gap-2">
              {["user", "owner", "deliveryBoy"].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`py-2.5 px-3 rounded-xl text-sm font-medium transition border-2 ${
                    role === r
                      ? "btn-primary border-[var(--primary)] text-white"
                      : "border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {r === "deliveryBoy" ? "Delivery" : r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl btn-primary text-white text-base font-semibold shadow-lg hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account…" : "Sign Up"}
          </button>

          {GOOGLE_CLIENT_ID ? (
            <div id="googleSignUpButton" className="w-full mt-3 flex justify-center min-h-[44px]" />
          ) : (
            <p className="text-center text-gray-400 text-xs mt-3">Add VITE_GOOGLE_CLIENT_ID for Google sign-up</p>
          )}

          <p className="text-center text-sm text-gray-500 pt-2">
            Already have an account?{" "}
            <button type="button" onClick={() => navigate("/signin")} className="font-semibold text-[var(--primary)] hover:underline">
              Sign In
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Signup
