import { useState, useEffect } from 'react';
import { Sweet } from '../types';
import { sweetApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import AdminSweetCard from '../components/AdminSweetCard';
import SweetModal from '../components/SweetModal';
import { Search, Loader, LogOut, Plus, Shield } from 'lucide-react';

export default function AdminDashboard() {
  const [sweets, setSweets] = useState<Sweet[]>([]);
  const [filteredSweets, setFilteredSweets] = useState<Sweet[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSweet, setEditingSweet] = useState<Sweet | undefined>();
  const { user, logout } = useAuth();

  useEffect(() => {
    loadSweets();
  }, []);

  useEffect(() => {
    filterSweets();
  }, [searchTerm, selectedCategory, sweets]);

  const loadSweets = async () => {
    setIsLoading(true);
    setError('');

    try {
      const data = await sweetApi.getAllSweets();
      setSweets(data);
      setFilteredSweets(data);
    } catch (err) {
      setError('Failed to load sweets');
    } finally {
      setIsLoading(false);
    }
  };

  const filterSweets = () => {
    let filtered = sweets;

    if (searchTerm) {
      filtered = filtered.filter((sweet) =>
        sweet.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(
        (sweet) => sweet.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    setFilteredSweets(filtered);
  };

  const handleAddSweet = () => {
    setEditingSweet(undefined);
    setIsModalOpen(true);
  };

  const handleEditSweet = (sweet: Sweet) => {
    setEditingSweet(sweet);
    setIsModalOpen(true);
  };

  const handleSubmitSweet = async (sweetData: Omit<Sweet, 'id'>) => {
    if (editingSweet) {
      const updated = await sweetApi.updateSweet(editingSweet._id, sweetData);
      setSweets((prev) =>
        prev.map((s) => (s._id === updated._id ? updated : s))
      );
    } else {
      const newSweet = await sweetApi.addSweet(sweetData);
      setSweets((prev) => [...prev, newSweet]);
    }
  }

  const handleDeleteSweet = (_id: string) => {
    setSweets((prev) => prev.filter((s) => s._id !== _id));
  };

  const handleUpdateSweet = (updated: Sweet) => {
    setSweets((prev) =>
      prev.map((s) => (s._id === updated._id ? updated : s))
    );
  };

  const categories = Array.from(new Set(sweets.map((s) => s.category)));

  const stats = {
    total: sweets.length,
    lowStock: sweets.filter((s) => s.quantity < 20 && s.quantity > 0).length,
    outOfStock: sweets.filter((s) => s.quantity === 0).length,
    totalValue: sweets.reduce((sum, s) => sum + s.price * s.quantity, 0),
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <nav className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">Sweet Shop</h1>
                <p className="text-xs text-gray-600">Admin Panel</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-700">
                Welcome, <span className="font-semibold">{user?.name}</span>
              </span>
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <p className="text-gray-600 text-sm mb-1">Total Sweets</p>
            <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <p className="text-gray-600 text-sm mb-1">Low Stock</p>
            <p className="text-3xl font-bold text-orange-600">{stats.lowStock}</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <p className="text-gray-600 text-sm mb-1">Out of Stock</p>
            <p className="text-3xl font-bold text-red-600">{stats.outOfStock}</p>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <p className="text-gray-600 text-sm mb-1">Total Value</p>
            <p className="text-3xl font-bold text-green-600">
              ${stats.totalValue.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <h2 className="text-3xl font-bold text-gray-800">Manage Sweets</h2>
            <button
              onClick={handleAddSweet}
              className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition shadow-lg hover:shadow-xl"
            >
              <Plus className="w-5 h-5" />
              Add New Sweet
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search sweets by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader className="w-8 h-8 text-blue-500 animate-spin" />
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
            {error}
          </div>
        ) : filteredSweets.length === 0 ? (
          <div className="bg-white rounded-xl shadow-lg p-12 text-center">
            <p className="text-gray-600 text-lg mb-4">
              No sweets found matching your criteria
            </p>
            <button
              onClick={handleAddSweet}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-blue-600 hover:to-indigo-700 transition"
            >
              <Plus className="w-5 h-5" />
              Add Your First Sweet
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSweets.map((sweet) => (
              <AdminSweetCard
                key={sweet._id}
                sweet={sweet}
                onEdit={handleEditSweet}
                onDelete={handleDeleteSweet}
                onUpdate={handleUpdateSweet}
              />
            ))}
          </div>
        )}
      </main>

      <SweetModal
        sweet={editingSweet}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleSubmitSweet}
      />
    </div>
  );
}
