import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import Nav from "../components/Nav"
import { ordersApi } from "../api/axios"
import { io } from "socket.io-client"
import { useSelector } from "react-redux"
import { IoArrowBack } from "react-icons/io5"

const SOCKET_URL = "http://localhost:5000"
const MAP_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

export default function OrderTracking() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const [order, setOrder] = useState(null)
  const [location, setLocation] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const mapRef = useRef(null)
  const markerRef = useRef(null)
  const socketRef = useRef(null)

  useEffect(() => {
    if (!user) {
      navigate("/signin")
      return
    }
    ordersApi
      .get(`/${orderId}`)
      .then((res) => {
        setOrder(res.data)
        if (res.data.deliveryLocation) {
          setLocation(res.data.deliveryLocation)
        }
      })
      .catch((err) => setError(err.response?.data?.message || "Order not found"))
      .finally(() => setLoading(false))
  }, [orderId, user, navigate])

  useEffect(() => {
    if (!orderId || !order) return
    const socket = io(SOCKET_URL, { withCredentials: true })
    socketRef.current = socket
    socket.emit("join_order", orderId)
    socket.on("delivery_location", (data) => {
      setLocation({ lat: data.lat, lng: data.lng })
    })
    return () => {
      socket.emit("leave_order", orderId)
      socket.disconnect()
    }
  }, [orderId, order])

  useEffect(() => {
    if (!MAP_KEY || !location) return
    if (!window.google) {
      const s = document.createElement("script")
      s.src = `https://maps.googleapis.com/maps/api/js?key=${MAP_KEY}`
      s.async = true
      s.onload = () => initMap()
      document.head.appendChild(s)
      return () => {}
    }
    initMap()
    function initMap() {
      if (!mapRef.current || !window.google) return
      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: location.lat, lng: location.lng },
        zoom: 15,
      })
      const marker = new window.google.maps.Marker({
        position: { lat: location.lat, lng: location.lng },
        map,
        title: "Delivery",
      })
      markerRef.current = marker
    }
  }, [MAP_KEY, location])

  useEffect(() => {
    if (location && markerRef.current && window.google) {
      markerRef.current.setPosition({ lat: location.lat, lng: location.lng })
    }
  }, [location])

  if (!user) return null

  return (
    <div className="min-h-screen bg-[var(--primary-light)]">
      <Nav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <button
          type="button"
          onClick={() => navigate("/user/orders")}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
        >
          <IoArrowBack size={20} />
          Back to orders
        </button>
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Order tracking</h1>
        {error && (
          <div className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm">{error}</div>
        )}
        {loading ? (
          <div className="h-64 rounded-xl bg-gray-200 animate-pulse" />
        ) : order ? (
          <>
            <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6">
              <p className="font-semibold text-gray-800">
                Order #{order._id?.slice(-6)} · {order.shopId?.name}
              </p>
              <p className="text-sm text-gray-500 capitalize mt-1">
                Status: {order.status?.replace(/_/g, " ")}
              </p>
              <p className="text-sm text-gray-600 mt-1">₹{order.totalAmount}</p>
            </div>
            {location ? (
              <>
                {MAP_KEY ? (
                  <div
                    ref={mapRef}
                    className="w-full h-80 rounded-xl border border-gray-200 overflow-hidden bg-gray-100"
                  />
                ) : (
                  <div className="w-full h-48 rounded-xl border border-gray-200 bg-gray-100 flex items-center justify-center text-gray-500">
                    <p>Add VITE_GOOGLE_MAPS_API_KEY in .env for live map</p>
                    <p className="mt-2 text-sm">Location: {location.lat.toFixed(4)}, {location.lng.toFixed(4)}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="w-full h-48 rounded-xl border border-gray-200 bg-gray-100 flex items-center justify-center text-gray-500">
                Live location will appear when delivery is out for delivery.
              </div>
            )}
          </>
        ) : null}
      </div>
    </div>
  )
}
