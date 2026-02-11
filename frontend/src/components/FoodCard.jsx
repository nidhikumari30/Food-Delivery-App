import { useDispatch } from "react-redux"
import { addToCart } from "../store/slices/cartSlice"
import { IoAddCircleOutline } from "react-icons/io5"

const primaryColor = "var(--primary)"

export default function FoodCard({ item, shopId, shopName, disabled }) {
  const dispatch = useDispatch()

  const handleAdd = () => {
    if (disabled) return
    dispatch(addToCart({ item, quantity: 1, shopId, shopName }))
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition">
      <div className="aspect-[4/3] bg-gray-100 relative">
        {item.image ? (
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400 text-4xl">🍽️</div>
        )}
        <button
          type="button"
          onClick={handleAdd}
          disabled={disabled}
          className="absolute bottom-2 right-2 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed bg-[var(--primary)]"
          title="Add to cart"
        >
          <IoAddCircleOutline size={24} />
        </button>
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-gray-800 truncate">{item.name}</h3>
        <p className="text-sm text-gray-500 truncate">{item.description || "Delicious item"}</p>
        <p className="mt-1 font-bold text-[var(--primary)]">₹{item.price}</p>
      </div>
    </div>
  )
}
