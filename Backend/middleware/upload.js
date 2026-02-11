import multer from "multer"

const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"]
    if (allowed.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error("Only images (JPEG, PNG, WebP, GIF) are allowed"))
    }
  },
})

export const uploadSingle = upload.single("image")
export const uploadFields = upload.fields([{ name: "image", maxCount: 1 }])
export default upload
