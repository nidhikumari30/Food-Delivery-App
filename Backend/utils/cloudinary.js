import { v2 as cloudinary } from "cloudinary"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export const uploadBuffer = async (buffer, folder = "food-delivery") => {
  if (!buffer || !buffer.length) return null
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { folder },
      (err, result) => {
        if (err) return reject(err)
        resolve(result?.secure_url || null)
      }
    )
    uploadStream.end(buffer)
  })
}

export default cloudinary
