import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    fullName:{
        type:String,
        required:true,
    },
    email:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
    },
    mobile: { type: String },
    role:{
        type:String,
        enum:["user","owner","deliveryboy"],
        required:true
    },
    resetOtp: { type: String },
    isOtpVerified: { type: Boolean, default: false },
    otpExpires: { type: Date },
    googleId: { type: String },
    avatar: { type: String }

},{timestamps:true})
const User = mongoose.model("User", userSchema)
export default User