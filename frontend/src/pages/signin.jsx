import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { useDispatch } from "react-redux"
import { setUser } from "../store/slices/authSlice"

const API = "http://localhost:5000/api/auth"
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || ""

function Signin() {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({ email: "", password: "" })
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
                setError(err.response?.data?.message || "Google sign-in failed")
              } finally {
                setLoading(false)
              }
            },
          })
          const el = document.getElementById("googleSignInButton")
          if (el) window.google.accounts.id.renderButton(el, { theme: "outline", size: "large", width: el.offsetWidth, text: "continue_with" })
        }
      }
      document.head.appendChild(s)
      return () => {}
    } else if (GOOGLE_CLIENT_ID && window.google?.accounts?.id) {
      const el = document.getElementById("googleSignInButton")
      if (el) window.google.accounts.id.renderButton(el, { theme: "outline", size: "large", width: el.offsetWidth, text: "continue_with" })
    }
  }, [GOOGLE_CLIENT_ID, dispatch, navigate])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const response = await axios.post(`${API}/signin`, formData, { withCredentials: true })
      dispatch(setUser(response.data))
      navigate("/")
    } catch (err) {
      setError(err.response?.data?.message || "Sign in failed. Please try again.")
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
            Sign in to order delicious food
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">
            {error}
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <input
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Your password"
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

          <div className="text-right">
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="text-sm font-medium text-[var(--primary)] hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl btn-primary text-white text-base font-semibold shadow-lg hover:shadow-xl transition disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign In"}
          </button>

          {GOOGLE_CLIENT_ID ? (
            <div id="googleSignInButton" className="w-full mt-3 flex justify-center min-h-[44px]" />
          ) : (
            <p className="text-center text-gray-400 text-xs mt-3">Add VITE_GOOGLE_CLIENT_ID for Google sign-in</p>
          )}

          <p className="text-center text-sm text-gray-500 pt-2">
            New here?{" "}
            <button type="button" onClick={() => navigate("/signup")} className="font-semibold text-[var(--primary)] hover:underline">
              Sign Up
            </button>
          </p>
        </form>
      </div>
    </div>
  )
}

export default Signin
