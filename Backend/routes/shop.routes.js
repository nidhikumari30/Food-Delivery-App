import express from "express"
import {
  createShop,
  getMyShops,
  getShopById,
  getAllShops,
  updateShop,
  deleteShop,
} from "../controllers/shop.controllers.js"
import { protectRoute, restrictTo } from "../middleware/auth.js"
import { uploadSingle } from "../middleware/upload.js"

const shopRouter = express.Router()

shopRouter.get("/", getAllShops)
shopRouter.get("/:id", getShopById)

shopRouter.use(protectRoute)
shopRouter.get("/owner/mine", restrictTo("owner"), getMyShops)
shopRouter.post("/", restrictTo("owner"), uploadSingle, createShop)
shopRouter.patch("/:id", restrictTo("owner"), uploadSingle, updateShop)
shopRouter.delete("/:id", restrictTo("owner"), deleteShop)

export default shopRouter
