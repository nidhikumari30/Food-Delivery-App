import jwt from "jsonwebtoken"

const genToken = async (userID) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not set in .env")
    }
    const token = jwt.sign({ userId: userID }, process.env.JWT_SECRET, { expiresIn: "7d" })
    return token
}
export default genToken