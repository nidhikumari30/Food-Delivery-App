import Order from "../models/order.model.js"
import Shop from "../models/shop.model.js"
import crypto from "crypto"
import Razorpay from "razorpay"

export const createOrder = async (req, res) => {
  try {
    const { shopId, items, deliveryAddress } = req.body
    const userId = req.user._id
    if (!shopId || !items?.length) {
      return res.status(400).json({ message: "Shop and items are required" })
    }
    const shop = await Shop.findById(shopId)
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" })
    }
    let totalAmount = 0
    const orderItems = items.map(({ itemId, name, price, quantity }) => {
      totalAmount += price * quantity
      return { itemId, name, price, quantity }
    })
    const order = await Order.create({
      userId,
      shopId,
      items: orderItems,
      totalAmount,
      deliveryAddress: deliveryAddress || "",
      status: "pending",
    })
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      order.status = "confirmed"
      order.paidAt = new Date()
      await order.save()
      return res.status(201).json({ order, razorpayOrderId: null, keyId: null, message: "Order placed (COD - no Razorpay)" })
    }
    const razorpayInstance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
    const options = {
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: order._id.toString(),
    }
    const razorpayOrder = await razorpayInstance.orders.create(options)
    order.razorpayOrderId = razorpayOrder.id
    await order.save()
    return res.status(201).json({
      order,
      razorpayOrderId: razorpayOrder.id,
      amount: options.amount,
      currency: options.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
    })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const verifyPayment = async (req, res) => {
  try {
    const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body
    const order = await Order.findOne({ _id: orderId, userId: req.user._id })
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }
    if (order.razorpayPaymentId) {
      return res.status(200).json({ order, message: "Already paid" })
    }
    if (!process.env.RAZORPAY_KEY_SECRET) {
      order.status = "confirmed"
      order.paidAt = new Date()
      await order.save()
      return res.status(200).json({ order, message: "Payment recorded (Razorpay not configured)" })
    }
    const body = razorpayOrderId + "|" + razorpayPaymentId
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex")
    if (expected !== razorpaySignature) {
      return res.status(400).json({ message: "Invalid payment signature" })
    }
    order.razorpayOrderId = razorpayOrderId
    order.razorpayPaymentId = razorpayPaymentId
    order.razorpaySignature = razorpaySignature
    order.status = "confirmed"
    order.paidAt = new Date()
    await order.save()
    return res.status(200).json({ order, message: "Payment verified" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate("shopId", "name address image")
      .sort({ createdAt: -1 })
    return res.status(200).json(orders)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("shopId", "name address image")
      .populate("userId", "fullName email mobile")
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }
    const userIdStr = order.userId?._id ? String(order.userId._id) : String(order.userId)
    const isOwner = req.user.role === "owner"
    const isUser = userIdStr === String(req.user._id)
    const isDelivery = String(order.deliveryBoyId) === String(req.user._id)
    if (!isOwner && !isUser && !isDelivery) {
      return res.status(403).json({ message: "Not allowed" })
    }
    return res.status(200).json(order)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getOrdersByShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ _id: req.params.shopId, ownerId: req.user._id })
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" })
    }
    const orders = await Order.find({ shopId: shop._id })
      .populate("userId", "fullName email mobile")
      .sort({ createdAt: -1 })
    return res.status(200).json(orders)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body
    const order = await Order.findById(req.params.id).populate("shopId", "ownerId")
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }
    const isOwner = String(order.shopId.ownerId) === String(req.user._id)
    const isDelivery = String(order.deliveryBoyId) === String(req.user._id)
    if (!isOwner && !isDelivery) {
      return res.status(403).json({ message: "Not allowed" })
    }
    const allowed = ["pending", "confirmed", "preparing", "out_for_delivery", "delivered", "cancelled"]
    if (status && allowed.includes(status)) {
      order.status = status
      await order.save()
    }
    return res.status(200).json(order)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const updateDeliveryLocation = async (req, res) => {
  try {
    const { lat, lng } = req.body
    const order = await Order.findById(req.params.id)
    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }
    if (String(order.deliveryBoyId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Not allowed" })
    }
    order.deliveryLocation = { lat: Number(lat), lng: Number(lng) }
    await order.save()
    const io = req.app.get("io")
    if (io) {
      io.to(`order_${order._id}`).emit("delivery_location", { lat: order.deliveryLocation.lat, lng: order.deliveryLocation.lng })
    }
    return res.status(200).json(order)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}
