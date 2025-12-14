import { useState } from 'react';
import { Sweet } from '../types';
import { Edit, Trash2, Package, Plus } from 'lucide-react';
import { sweetApi } from '../services/api';

interface AdminSweetCardProps {
  sweet: Sweet;
  onEdit: (sweet: Sweet) => void;
  onDelete: (id: string) => void;
  onUpdate: (sweet: Sweet) => void;
}

export default function AdminSweetCard({
  sweet,
  onEdit,
  onDelete,
  onUpdate,
}: AdminSweetCardProps) {
  const [restockAmount, setRestockAmount] = useState(10);
  const [isRestocking, setIsRestocking] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showRestock, setShowRestock] = useState(false);

  const handleRestock = async () => {
    setIsRestocking(true);
    try {
      const updated = await sweetApi.restockSweet(sweet._id, {
        amount: restockAmount,
      });
      onUpdate(updated);
      setShowRestock(false);
      setRestockAmount(10);
    } catch (err) {
      console.log(err);
      
      alert('Failed to restock');
    } finally {
      setIsRestocking(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete "${sweet.name}"?`)) {
      return;
    }

    setIsDeleting(true);
    try {
      await sweetApi.deleteSweet(sweet._id);
      onDelete(sweet._id);
    } catch (err) {
      alert('Failed to delete sweet');
    } finally {
      setIsDeleting(false);
    }
  };

  const isLowStock = sweet.quantity < 20;
  const isOutOfStock = sweet.quantity === 0;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
      <div className="h-32 bg-gradient-to-br from-pink-100 to-orange-100 flex items-center justify-center relative">
        <Package className="w-16 h-16 text-pink-500 opacity-50" />
        {isOutOfStock && (
          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
            OUT OF STOCK
          </div>
        )}
        {isLowStock && !isOutOfStock && (
          <div className="absolute top-2 right-2 bg-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold">
            LOW STOCK
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-bold text-gray-800">{sweet.name}</h3>
          <span className="bg-pink-100 text-pink-700 px-2 py-1 rounded-full text-xs font-medium">
            {sweet.category}
          </span>
        </div>

        {sweet.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {sweet.description}
          </p>
        )}

        <div className="flex justify-between items-center mb-4">
          <span className="text-xl font-bold text-gray-800">
            ${sweet.price.toFixed(2)}
          </span>
          <span
            className={`text-sm font-medium ${
              isOutOfStock
                ? 'text-red-600'
                : isLowStock
                ? 'text-orange-600'
                : 'text-green-600'
            }`}
          >
            Stock: {sweet.quantity}
          </span>
        </div>

        {showRestock ? (
          <div className="mb-3 p-3 bg-blue-50 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Restock Amount
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                value={restockAmount}
                onChange={(e) => setRestockAmount(parseInt(e.target.value) || 1)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <button
                onClick={handleRestock}
                disabled={isRestocking}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50"
              >
                {isRestocking ? '...' : 'Add'}
              </button>
              <button
                onClick={() => setShowRestock(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onEdit(sweet)}
              className="flex items-center justify-center gap-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition text-sm font-medium"
            >
              <Edit className="w-4 h-4" />
              Edit
            </button>
            <button
              onClick={() => setShowRestock(true)}
              className="flex items-center justify-center gap-1 px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition text-sm font-medium"
            >
              <Plus className="w-4 h-4" />
              Stock
            </button>
            <button
              onClick={handleDelete}
              disabled={isDeleting}
              className="flex items-center justify-center gap-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50 text-sm font-medium"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
