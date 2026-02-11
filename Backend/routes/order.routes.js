import express from "express"
import {
  createOrder,
  verifyPayment,
  getMyOrders,
  getOrderById,
  getOrdersByShop,
  updateOrderStatus,
  updateDeliveryLocation,
} from "../controllers/order.controllers.js"
import { protectRoute, restrictTo } from "../middleware/auth.js"

const orderRouter = express.Router()

orderRouter.use(protectRoute)

orderRouter.post("/", restrictTo("user"), createOrder)
orderRouter.post("/verify-payment", restrictTo("user"), verifyPayment)
orderRouter.get("/my-orders", restrictTo("user"), getMyOrders)
orderRouter.get("/shop/:shopId", restrictTo("owner"), getOrdersByShop)
orderRouter.get("/:id", getOrderById)
orderRouter.patch("/:id/status", updateOrderStatus)
orderRouter.patch("/:id/location", restrictTo("deliveryboy"), updateDeliveryLocation)

export default orderRouter
