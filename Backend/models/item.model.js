import mongoose from "mongoose"

const itemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    image: { type: String },
    shopId: { type: mongoose.Schema.Types.ObjectId, ref: "Shop", required: true },
    category: { type: String, default: "general" },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
)

const Item = mongoose.model("Item", itemSchema)
export default Item
