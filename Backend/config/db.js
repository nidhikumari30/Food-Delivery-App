import mongoose from "mongoose"

const connectDB = async () => {
    const uri = process.env.MONGODB_URI || process.env.MONGODB_URL
    if (!uri) {
        console.error("DB connection error: MONGODB_URI (or MONGODB_URL) is missing in .env")
        process.exit(1)
    }
    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 15000,
        })
        console.log("DB connected successfully")
    } catch (error) {
        console.error("DB connection error:", error.message)
        if (error.code === "ENOTFOUND") {
            console.error("→ Check internet and that the cluster hostname in .env is correct (e.g. cluster0.xxxxx.mongodb.net)")
        }
        if (error.code === "EAUTH" || error.reason?.code === "AuthenticationFailed") {
            console.error("→ Wrong username or password. If password has special chars (@ # ! $ %), URL-encode them in .env (e.g. @ → %40)")
        }
        if (error.message?.includes("whitelist")) {
            console.error("→ Add your IP (or 0.0.0.0/0) in Atlas → Network Access → IP Access List")
        }
        process.exit(1)
    }
}
export default connectDB