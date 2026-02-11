import http from "http"
import express from "express"
import { Server } from "socket.io"
import dotenv from "dotenv"
import cookieParser from "cookie-parser"
import connectDB from "./config/db.js"
import authRouter from "./routes/auth.routes.js"
import shopRouter from "./routes/shop.routes.js"
import itemRouter from "./routes/item.routes.js"
import orderRouter from "./routes/order.routes.js"
import cors from "cors"

dotenv.config()
const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: { origin: ["http://localhost:5173", "http://localhost:5174"] },
})
app.set("io", io)

io.on("connection", (socket) => {
  socket.on("join_order", (orderId) => {
    socket.join(`order_${orderId}`)
  })
  socket.on("leave_order", (orderId) => {
    socket.leave(`order_${orderId}`)
  })
})

const port = process.env.PORT || 5000

const startServer = async () => {
  await connectDB()
  app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:5174"],
    credentials: true,
  }))
  app.use(express.json())
  app.use(cookieParser())
  app.use("/api/auth", authRouter)
  app.use("/api/shops", shopRouter)
  app.use("/api/items", itemRouter)
  app.use("/api/orders", orderRouter)
  server.listen(port, () => {
    console.log(`server started at ${port}`)
  })
}
startServer().catch((err) => {
  console.error("Failed to start server:", err)
  process.exit(1)
})
