import { createSlice } from "@reduxjs/toolkit"

const loadCart = () => {
  try {
    const s = localStorage.getItem("cart")
    if (!s) return { items: [], shopId: null, shopName: null }
    const parsed = JSON.parse(s)
    if (Array.isArray(parsed)) {
      return { items: parsed, shopId: null, shopName: null }
    }
    return {
      items: parsed.items || [],
      shopId: parsed.shopId || null,
      shopName: parsed.shopName || null,
    }
  } catch {
    return { items: [], shopId: null, shopName: null }
  }
}

const saveCart = (state) => {
  try {
    localStorage.setItem("cart", JSON.stringify({
      items: state.items,
      shopId: state.shopId,
      shopName: state.shopName,
    }))
  } catch {}
}

const loaded = loadCart()
const initialState = {
  items: loaded.items,
  shopId: loaded.shopId,
  shopName: loaded.shopName,
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { item, quantity = 1, shopId, shopName } = action.payload
      if (state.shopId && state.shopId !== shopId) {
        state.items = []
        state.shopId = shopId
        state.shopName = shopName
      } else if (!state.shopId) {
        state.shopId = shopId
        state.shopName = shopName
      }
      const existing = state.items.find((i) => i.itemId === item._id)
      if (existing) {
        existing.quantity += quantity
      } else {
        state.items.push({
          itemId: item._id,
          name: item.name,
          price: item.price,
          quantity,
          image: item.image,
        })
      }
      saveCart(state)
    },
    removeFromCart: (state, action) => {
      const itemId = action.payload
      state.items = state.items.filter((i) => i.itemId !== itemId)
      if (state.items.length === 0) {
        state.shopId = null
        state.shopName = null
      }
      saveCart(state)
    },
    updateQuantity: (state, action) => {
      const { itemId, quantity } = action.payload
      const item = state.items.find((i) => i.itemId === itemId)
      if (item) {
        if (quantity <= 0) {
          state.items = state.items.filter((i) => i.itemId !== itemId)
          if (state.items.length === 0) {
            state.shopId = null
            state.shopName = null
          }
        } else {
          item.quantity = quantity
        }
        }
      saveCart(state)
    },
    clearCart: (state) => {
      state.items = []
      state.shopId = null
      state.shopName = null
      saveCart(state)
    },
  },
})

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions
export default cartSlice.reducer
