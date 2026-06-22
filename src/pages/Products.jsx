import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaSearch, FaShoppingCart } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const { user } = useAuth();
  const BASE_URL = import.meta.env.VITE_STORAGE_URL || 'http://127.0.0.1:8000';

  // State untuk debounce
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce: tunggu 500ms setelah user selesai mengetik
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch products hanya ketika debouncedSearch atau selectedCategory berubah
  useEffect(() => {
    fetchProducts();
  }, [debouncedSearch, selectedCategory]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/products', {
        params: { search: debouncedSearch, category: selectedCategory }
      });
      console.log('API Response:', response.data);

      if (response.data && response.data.data) {
        setProducts(response.data.data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Gagal memuat produk');
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await axios.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Load categories once
  useEffect(() => {
    fetchCategories();
  }, []);

  const addToCart = (product) => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
      if (existingItem.qty + 1 > product.stock) {
        toast.error('Stok tidak mencukupi');
        return;
      }
      existingItem.qty += 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: 1,
        stock: product.stock
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    toast.success(`${product.name} ditambahkan ke keranjang`);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="text-gray-500">Loading produk...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800 dark:text-white">Koleksi Baju</h1>

      <div className="mb-8 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Cari produk..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-4 py-2 pl-10 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
        >
          <option value="">Semua Kategori</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">Tidak ada produk ditemukan</p>
          <button
            onClick={() => {
              setSearch('');
              setSelectedCategory('');
              setDebouncedSearch('');
            }}
            className="mt-4 text-purple-600 hover:underline"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map(product => (
            <div key={product.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition">
              
              {/* Gambar - bisa diklik */}
              <Link to={`/product/${product.id}`}>
                <img
                  src={
                    product.image
                      ? `${BASE_URL}${product.image.startsWith('/') ? product.image : '/' + product.image}`
                      : 'https://via.placeholder.com/400x300?text=No+Image'
                  }
                  alt={product.name}
                  className="w-full h-48 object-cover cursor-pointer"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/400x300?text=No+Image';
                  }}
                />
              </Link>
              
              <div className="p-4">
                {/* Nama produk - bisa diklik */}
                <Link to={`/product/${product.id}`}>
                  <h3 className="font-semibold text-lg text-gray-800 dark:text-white hover:text-purple-600 cursor-pointer">
                    {product.name}
                  </h3>
                </Link>
                
                <p className="text-purple-600 font-bold mt-2">
                  Rp {Number(product.price).toLocaleString()}
                </p>
                <p className="text-sm text-gray-500">Stok: {product.stock}</p>
                
                {/* Tombol Lihat Detail */}
                <Link to={`/product/${product.id}`}>
                  <button className="mt-2 w-full border border-purple-600 text-purple-600 py-2 rounded-lg hover:bg-purple-50 transition">
                    Lihat Detail
                  </button>
                </Link>
                
                {/* Tombol Beli */}
                <button
                  onClick={() => addToCart(product)}
                  disabled={product.stock === 0}
                  className="mt-2 w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition disabled:bg-gray-400"
                >
                  <FaShoppingCart className="inline mr-2" />
                  {product.stock === 0 ? 'Stok Habis' : 'Beli'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;