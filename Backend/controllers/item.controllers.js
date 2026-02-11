import Item from "../models/item.model.js"
import Shop from "../models/shop.model.js"
import { uploadBuffer } from "../utils/cloudinary.js"

export const createItem = async (req, res) => {
  try {
    const { name, description, price, category } = req.body
    const shopId = req.params.shopId
    const shop = await Shop.findOne({ _id: shopId, ownerId: req.user._id })
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" })
    }
    if (!name || price == null) {
      return res.status(400).json({ message: "Name and price are required" })
    }
    let imageUrl = null
    if (req.file?.buffer) {
      try {
        imageUrl = await uploadBuffer(req.file.buffer, "food-delivery/items")
      } catch {
        imageUrl = null
      }
    }
    const item = await Item.create({
      name,
      description: description || "",
      price: Number(price),
      category: category || "general",
      image: imageUrl,
      shopId,
    })
    return res.status(201).json(item)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getItemsByShop = async (req, res) => {
  try {
    const items = await Item.find({ shopId: req.params.shopId, isAvailable: true }).sort({ createdAt: -1 })
    return res.status(200).json(items)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id).populate("shopId", "name address")
    if (!item) {
      return res.status(404).json({ message: "Item not found" })
    }
    return res.status(200).json(item)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const updateItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
    if (!item) {
      return res.status(404).json({ message: "Item not found" })
    }
    const shop = await Shop.findOne({ _id: item.shopId, ownerId: req.user._id })
    if (!shop) {
      return res.status(403).json({ message: "Not allowed" })
    }
    const { name, description, price, category, isAvailable } = req.body
    if (name !== undefined) item.name = name
    if (description !== undefined) item.description = description
    if (price !== undefined) item.price = Number(price)
    if (category !== undefined) item.category = category
    if (typeof isAvailable === "boolean") item.isAvailable = isAvailable
    if (req.file?.buffer) {
      try {
        item.image = await uploadBuffer(req.file.buffer, "food-delivery/items")
      } catch {}
    }
    await item.save()
    return res.status(200).json(item)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const deleteItem = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
    if (!item) {
      return res.status(404).json({ message: "Item not found" })
    }
    const shop = await Shop.findOne({ _id: item.shopId, ownerId: req.user._id })
    if (!shop) {
      return res.status(403).json({ message: "Not allowed" })
    }
    await Item.findByIdAndDelete(item._id)
    return res.status(200).json({ message: "Item deleted" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}
