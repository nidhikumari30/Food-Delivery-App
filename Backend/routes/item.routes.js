import express from "express"
import {
  createItem,
  getItemsByShop,
  getItemById,
  updateItem,
  deleteItem,
} from "../controllers/item.controllers.js"
import { protectRoute, restrictTo } from "../middleware/auth.js"
import { uploadSingle } from "../middleware/upload.js"

const itemRouter = express.Router({ mergeParams: true })

itemRouter.get("/shop/:shopId/items", getItemsByShop)
itemRouter.get("/:id", getItemById)

itemRouter.use(protectRoute)
itemRouter.post("/shop/:shopId/items", restrictTo("owner"), uploadSingle, createItem)
itemRouter.patch("/:id", restrictTo("owner"), uploadSingle, updateItem)
itemRouter.delete("/:id", restrictTo("owner"), deleteItem)

export default itemRouter
