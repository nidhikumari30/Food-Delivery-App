import express from "express"
import { signUp, signIn, signOut, sendOtp, verifyOtp, resetPassword, getCurrentUser, googleAuth } from "../controllers/auth.controllers.js"
import { protectRoute } from "../middleware/auth.js"

const authRouter = express.Router()
authRouter.post("/signup", signUp)
authRouter.post("/signin", signIn)
authRouter.get("/signout", signOut)
authRouter.post("/send-otp", sendOtp)
authRouter.post("/verify-otp", verifyOtp)
authRouter.post("/reset-password", resetPassword)
authRouter.get("/me", protectRoute, getCurrentUser)
authRouter.post("/google", googleAuth)
export default authRouter
