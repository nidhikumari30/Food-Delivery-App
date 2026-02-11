import User from "../models/user.model.js"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { OAuth2Client } from "google-auth-library"
import genToken from "../utils/token.js"
import { sendMail } from "../utils/mail.js"

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID)
export const signUp = async (req, res) => {
    try {
        const { fullName, email, password, mobile, role } = req.body
        if (!fullName?.trim()) {
            return res.status(400).json({ message: "Full name is required" })
        }
        if (!email?.trim()) {
            return res.status(400).json({ message: "Email is required" })
        }
        if (!role || !["user", "owner", "deliveryboy"].includes(role)) {
            return res.status(400).json({ message: "Please select a role (User, Owner, or Delivery)" })
        }
        const user = await User.findOne({ email: email.trim() })
        if (user) {
            return res.status(400).json({ message: "An account with this email already exists" })
        }
        if (!password || password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" })
        }
        if (!mobile || String(mobile).replace(/\D/g, "").length !== 10) {
            return res.status(400).json({ message: "Mobile number must be 10 digits" })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = await User.create({
            fullName: fullName.trim(),
            email: email.trim().toLowerCase(),
            role,
            mobile: String(mobile).replace(/\D/g, "").slice(0, 10),
            password: hashedPassword,
        })
        const token = await genToken(newUser._id)
        res.cookie("token", token, {
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
            httpOnly: true,
        })
        const userObj = newUser.toObject ? newUser.toObject() : newUser
        delete userObj.password
        return res.status(201).json(userObj)
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: "An account with this email already exists" })
        }
        if (error.name === "ValidationError") {
            const msg = Object.values(error.errors).map((e) => e.message).join(", ")
            return res.status(400).json({ message: msg || "Invalid data" })
        }
        return res.status(500).json({ message: error.message || "Sign up failed" })
    }
}
export const signIn = async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: "User not found" })
    }
    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return res.status(400).json({ message: "Incorrect password" })
    }
    const token = await genToken(user._id)
    res.cookie("token", token, {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    })
    const userObj = user.toObject ? user.toObject() : user
    delete userObj.password
    delete userObj.resetOtp
    return res.status(200).json(userObj)
  } catch (error) {
    return res.status(500).json({ message: `Sign in error: ${error.message}` })
  }
}
export const signOut = async (req, res) => {
  try {
    res.clearCookie("token")
    return res.status(200).json({ message: "signout successfully" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Password reset: send OTP to email
export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: "No account found with this email" })
    }
    const otp = crypto.randomInt(100000, 999999).toString()
    user.resetOtp = otp
    user.isOtpVerified = false
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000) // 10 min
    await user.save()
    await sendMail({
      to: email,
      subject: "Reset your password – Food Delivery",
      text: `Your OTP is: ${otp}. Valid for 10 minutes. Do not share.`,
      html: `<p>Your OTP is: <strong>${otp}</strong>. Valid for 10 minutes. Do not share.</p>`,
    })
    return res.status(200).json({ message: "OTP sent to your email" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Verify OTP
export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: "Invalid email" })
    }
    if (user.resetOtp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" })
    }
    if (new Date() > user.otpExpires) {
      return res.status(400).json({ message: "OTP expired. Please request a new one." })
    }
    user.isOtpVerified = true
    await user.save()
    return res.status(200).json({ message: "OTP verified" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Reset password (after OTP verified)
export const resetPassword = async (req, res) => {
  try {
    const { email, newPassword, confirmPassword } = req.body
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: "Passwords do not match" })
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" })
    }
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ message: "Invalid email" })
    }
    if (!user.isOtpVerified) {
      return res.status(400).json({ message: "Please verify OTP first" })
    }
    user.password = await bcrypt.hash(newPassword, 10)
    user.resetOtp = undefined
    user.isOtpVerified = false
    user.otpExpires = undefined
    await user.save()
    return res.status(200).json({ message: "Password reset successfully" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Get current logged-in user (requires auth middleware)
export const getCurrentUser = async (req, res) => {
  try {
    const user = req.user
    if (!user) {
      return res.status(401).json({ message: "Not signed in" })
    }
    return res.status(200).json(user)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

// Google sign-in: verify id_token, find or create user, set cookie
export const googleAuth = async (req, res) => {
  try {
    const { credential } = req.body
    if (!credential) {
      return res.status(400).json({ message: "Google credential is required" })
    }
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    })
    const payload = ticket.getPayload()
    const { sub: googleId, email, name, picture } = payload
    if (!email) {
      return res.status(400).json({ message: "Email not provided by Google" })
    }
    let user = await User.findOne({ $or: [{ googleId }, { email }] })
    if (!user) {
      user = await User.create({
        fullName: name || email.split("@")[0],
        email,
        googleId,
        avatar: picture,
        role: "user",
      })
    } else if (!user.googleId) {
      user.googleId = googleId
      user.avatar = picture || user.avatar
      if (!user.fullName && name) user.fullName = name
      await user.save()
    }
    const token = await genToken(user._id)
    res.cookie("token", token, {
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    })
    const userObj = user.toObject ? user.toObject() : user
    delete userObj.password
    delete userObj.resetOtp
    return res.status(200).json(userObj)
  } catch (error) {
    return res.status(500).json({ message: error.message || "Google sign-in failed" })
  }
}
