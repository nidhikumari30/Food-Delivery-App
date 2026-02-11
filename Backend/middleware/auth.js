import jwt from "jsonwebtoken"
import User from "../models/user.model.js"

export const protectRoute = async (req, res, next) => {
  try {
    const token = req.cookies?.token
    if (!token) {
      return res.status(401).json({ message: "Not authorized – please sign in" })
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.userId).select("-password -resetOtp")
    if (!user) {
      return res.status(401).json({ message: "User not found" })
    }
    req.user = user
    next()
  } catch (err) {
    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Not authorized – please sign in again" })
    }
    return res.status(500).json({ message: err.message })
  }
}

export const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized" })
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission" })
    }
    next()
  }
}
