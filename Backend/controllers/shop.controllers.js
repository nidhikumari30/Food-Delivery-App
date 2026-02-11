import Shop from "../models/shop.model.js"
import Item from "../models/item.model.js"
import { uploadBuffer } from "../utils/cloudinary.js"

export const createShop = async (req, res) => {
  try {
    const { name, description, address } = req.body
    const ownerId = req.user._id
    if (!name) {
      return res.status(400).json({ message: "Shop name is required" })
    }
    let imageUrl = null
    if (req.file?.buffer) {
      try {
        imageUrl = await uploadBuffer(req.file.buffer, "food-delivery/shops")
      } catch {
        imageUrl = null
      }
    }
    const shop = await Shop.create({
      name,
      description: description || "",
      address: address || "",
      image: imageUrl,
      ownerId,
    })
    return res.status(201).json(shop)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getMyShops = async (req, res) => {
  try {
    const shops = await Shop.find({ ownerId: req.user._id }).sort({ createdAt: -1 })
    return res.status(200).json(shops)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getShopById = async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.id).populate("ownerId", "fullName email")
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" })
    }
    return res.status(200).json(shop)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const getAllShops = async (req, res) => {
  try {
    const shops = await Shop.find({ isActive: true }).sort({ createdAt: -1 })
    return res.status(200).json(shops)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const updateShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ _id: req.params.id, ownerId: req.user._id })
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" })
    }
    const { name, description, address, isActive } = req.body
    if (name !== undefined) shop.name = name
    if (description !== undefined) shop.description = description
    if (address !== undefined) shop.address = address
    if (typeof isActive === "boolean") shop.isActive = isActive
    if (req.file?.buffer) {
      try {
        shop.image = await uploadBuffer(req.file.buffer, "food-delivery/shops")
      } catch {}
    }
    await shop.save()
    return res.status(200).json(shop)
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}

export const deleteShop = async (req, res) => {
  try {
    const shop = await Shop.findOne({ _id: req.params.id, ownerId: req.user._id })
    if (!shop) {
      return res.status(404).json({ message: "Shop not found" })
    }
    await Item.deleteMany({ shopId: shop._id })
    await Shop.findByIdAndDelete(shop._id)
    return res.status(200).json({ message: "Shop deleted" })
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
}
