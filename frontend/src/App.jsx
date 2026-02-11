import { useEffect } from "react"
import { Routes, Route, Navigate } from "react-router-dom"
import axios from "axios"
import { useDispatch } from "react-redux"
import { setUser, setLoading } from "./store/slices/authSlice"
import Nav from "./components/Nav"
import ProtectedRoute from "./components/ProtectedRoute"
import Signin from "./pages/signin"
import Signup from "./pages/signup"
import ForgotPassword from "./pages/ForgotPassword"
import Home from "./pages/Home"
import OwnerDashboard from "./pages/OwnerDashboard"
import UserDashboard from "./pages/UserDashboard"
import ShopsList from "./pages/ShopsList"
import ShopDetail from "./pages/ShopDetail"
import Cart from "./pages/Cart"
import MyOrders from "./pages/MyOrders"
import CreateShop from "./pages/CreateShop"
import MyShops from "./pages/MyShops"
import AddItem from "./pages/AddItem"
import OwnerShopItems from "./pages/OwnerShopItems"
import OwnerOrders from "./pages/OwnerOrders"
import OrderTracking from "./pages/OrderTracking"

const API = "http://localhost:5000/api/auth"

function App() {
  const dispatch = useDispatch()

  useEffect(() => {
    const fetchUser = async () => {
      dispatch(setLoading(true))
      try {
        const res = await axios.get(`${API}/me`, { withCredentials: true })
        dispatch(setUser(res.data))
      } catch {
        dispatch(setUser(null))
      } finally {
        dispatch(setLoading(false))
      }
    }
    fetchUser()
  }, [dispatch])

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Routes>
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route
          path="/"
          element={
            <>
              <Nav />
              <Home />
            </>
          }
        />
        <Route path="/home" element={<Navigate to="/" replace />} />
        <Route path="/owner/dashboard" element={<ProtectedRoute requireRole="owner"><><Nav /><OwnerDashboard /></></ProtectedRoute>} />
        <Route path="/owner/shop/create" element={<ProtectedRoute requireRole="owner"><><Nav /><CreateShop /></></ProtectedRoute>} />
        <Route path="/owner/shops" element={<ProtectedRoute requireRole="owner"><><Nav /><MyShops /></></ProtectedRoute>} />
        <Route path="/owner/shop/:shopId/items" element={<ProtectedRoute requireRole="owner"><><Nav /><OwnerShopItems /></></ProtectedRoute>} />
        <Route path="/owner/shop/:shopId/add-item" element={<ProtectedRoute requireRole="owner"><><Nav /><AddItem /></></ProtectedRoute>} />
        <Route path="/owner/shop/:shopId/orders" element={<ProtectedRoute requireRole="owner"><><Nav /><OwnerOrders /></></ProtectedRoute>} />
        <Route path="/user/dashboard" element={<ProtectedRoute requireRole="user"><><Nav /><UserDashboard /></></ProtectedRoute>} />
        <Route path="/user/shops" element={<ProtectedRoute requireRole="user"><><Nav /><ShopsList /></></ProtectedRoute>} />
        <Route path="/user/shop/:shopId" element={<ProtectedRoute requireRole="user"><><Nav /><ShopDetail /></></ProtectedRoute>} />
        <Route path="/user/cart" element={<ProtectedRoute requireRole="user"><><Nav /><Cart /></></ProtectedRoute>} />
        <Route path="/user/orders" element={<ProtectedRoute requireRole="user"><><Nav /><MyOrders /></></ProtectedRoute>} />
        <Route path="/user/order/:orderId/track" element={<ProtectedRoute requireRole="user"><><Nav /><OrderTracking /></></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
