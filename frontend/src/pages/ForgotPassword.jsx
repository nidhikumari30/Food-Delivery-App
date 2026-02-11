import { useState } from "react"
import { IoIosArrowRoundBack } from "react-icons/io"
import { useNavigate } from "react-router-dom"
import axios from "axios"

const API = "http://localhost:5000/api/auth"

function ForgotPassword() {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [email, setEmail] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleSendOtp = async () => {
    if (!email.trim()) {
      setError("Please enter your email")
      return
    }
    setError("")
    setSuccess("")
    setLoading(true)
    try {
      await axios.post(`${API}/send-otp`, { email: email.trim() })
      setSuccess("OTP sent to your email. Check inbox.")
      setStep(2)
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send OTP")
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      setError("Please enter OTP")
      return
    }
    setError("")
    setLoading(true)
    try {
      await axios.post(`${API}/verify-otp`, { email: email.trim(), otp: otp.trim() })
      setSuccess("OTP verified.")
      setStep(3)
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired OTP")
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async () => {
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters")
      return
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match")
      return
    }
    setError("")
    setLoading(true)
    try {
      await axios.post(`${API}/reset-password`, {
        email: email.trim(),
        newPassword,
        confirmPassword,
      })
      setSuccess("Password reset successfully. Redirecting to sign in...")
      setTimeout(() => navigate("/signin"), 1500)
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex w-full items-center justify-center min-h-screen p-4 sm:p-6 bg-[var(--primary-light)]">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-md p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-1.5 rounded-lg hover:bg-gray-100 text-[var(--primary)] transition"
            aria-label="Go back"
          >
            <IoIosArrowRoundBack size={28} />
          </button>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Forgot Password
          </h1>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-3 rounded-lg bg-green-100 text-green-700 text-sm">
            {success}
          </div>
        )}

        {step === 1 && (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button
              type="button"
              disabled={loading}
              className="w-full font-semibold py-3.5 rounded-xl btn-primary text-white disabled:opacity-50 transition"
              onClick={handleSendOtp}
            >
              {loading ? "Sending…" : "Send OTP"}
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">OTP</label>
              <input
                type="text"
                placeholder="6-digit code"
                maxLength={6}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
            </div>
            <button
              type="button"
              disabled={loading}
              className="w-full font-semibold py-3.5 rounded-xl btn-primary text-white disabled:opacity-50 transition"
              onClick={handleVerifyOtp}
            >
              {loading ? "Verifying…" : "Verify OTP"}
            </button>
          </>
        )}

        {step === 3 && (
          <>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
              <input
                type="password"
                placeholder="Min 6 characters"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Confirm Password</label>
              <input
                type="password"
                placeholder="Confirm password"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-[var(--primary)] focus:border-transparent"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>
            <button
              type="button"
              disabled={loading}
              className="w-full font-semibold py-3.5 rounded-xl btn-primary text-white disabled:opacity-50 transition"
              onClick={handleResetPassword}
            >
              {loading ? "Resetting…" : "Reset Password"}
            </button>
          </>
        )}

      </div>
    </div>
  )
}

export default ForgotPassword
