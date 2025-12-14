import { useState } from "react";
import { ShoppingCart, Package } from "lucide-react";
import { Sweet } from "../types";
import { sweetApi } from "../services/api";

interface SweetCardProps {
  sweet: Sweet;
  onPurchase?: (updatedSweet: Sweet) => void;
}

export default function SweetCard({ sweet, onPurchase }: SweetCardProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handlePurchase = async () => {
    if (!sweet?._id) return;

    setIsLoading(true);
    setError("");

    try {
      // ✅ Backend returns ONLY the sweet object
      const updatedSweet = await sweetApi.purchaseSweet(sweet._id);

      // ✅ Send clean sweet object to parent
      if (updatedSweet && updatedSweet._id) {
        onPurchase?.(updatedSweet);
      }
    } catch (err) {
      setError("Failed to purchase sweet");
    } finally {
      setIsLoading(false);
    }
  };

  // 🛡️ SAFE VALUES (NO NaN / undefined EVER)
  const price =
    typeof sweet.price === "number" ? sweet.price.toFixed(2) : "0.00";

  const quantity =
    typeof sweet.quantity === "number" ? sweet.quantity : 0;

  const isOutOfStock = quantity === 0;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transition hover:shadow-xl">
      {/* Image */}
      <div className="h-48 bg-gradient-to-br from-pink-100 to-orange-100 flex items-center justify-center">
        <Package className="w-20 h-20 text-pink-500 opacity-50" />
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Header */}
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-xl font-bold text-gray-800">
            {sweet.name || "Unnamed Sweet"}
          </h3>
          <span className="bg-pink-100 text-pink-700 px-3 py-1 rounded-full text-sm font-medium">
            {sweet.category || "General"}
          </span>
        </div>

        {/* Price & Stock */}
        <div className="flex justify-between items-center mb-4">
          <span className="text-2xl font-bold text-gray-800">
            ₹{price}
          </span>
          <span
            className={`text-sm font-medium ${
              isOutOfStock ? "text-red-600" : "text-green-600"
            }`}
          >
            {isOutOfStock ? "Out of stock" : `${quantity} in stock`}
          </span>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-3 p-2 bg-red-50 border border-red-200 text-red-700 rounded text-sm">
            {error}
          </div>
        )}

        {/* Button */}
        <button
          onClick={handlePurchase}
          disabled={isOutOfStock || isLoading}
          className="w-full bg-gradient-to-r from-pink-500 to-orange-500 text-white py-2 px-4 rounded-lg font-medium hover:from-pink-600 hover:to-orange-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <ShoppingCart className="w-4 h-4" />
          {isLoading ? "Purchasing..." : "Purchase"}
        </button>
      </div>
    </div>
  );
}
