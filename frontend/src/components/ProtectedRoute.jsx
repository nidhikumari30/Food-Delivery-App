import { Navigate } from "react-router-dom"
import { useSelector } from "react-redux"

export default function ProtectedRoute({ children, requireRole }) {
  const { user, loading } = useSelector((state) => state.auth)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--primary-light)]">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/signin" replace />
  }

  if (requireRole && user.role !== requireRole) {
    if (user.role === "owner") return <Navigate to="/owner/dashboard" replace />
    if (user.role === "user") return <Navigate to="/user/dashboard" replace />
    return <Navigate to="/" replace />
  }

  return children
}
