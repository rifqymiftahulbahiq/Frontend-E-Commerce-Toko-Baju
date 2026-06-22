import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { FaShoppingCart, FaArrowLeft } from 'react-icons/fa';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const BASE_URL = import.meta.env.VITE_STORAGE_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const response = await axios.get(`/products/${id}`);
      setProduct(response.data);
    } catch (error) {
      toast.error('Produk tidak ditemukan');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/400x400?text=No+Image';
    if (imagePath.startsWith('http')) return imagePath;
    return `${BASE_URL}${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`;
  };

  const addToCart = () => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      navigate('/login');
      return;
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      if (existingItem.qty + quantity > product.stock) {
        toast.error('Stok tidak mencukupi');
        return;
      }
      existingItem.qty += quantity;
    } else {
      if (quantity > product.stock) {
        toast.error('Stok tidak mencukupi');
        return;
      }
      cart.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        qty: quantity,
        stock: product.stock
      });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    toast.success(`${product.name} ditambahkan ke keranjang`);
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  if (!product) return null;

  return (
    <div className="container mx-auto px-4 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-6 hover:text-purple-600">
        <FaArrowLeft /> Kembali
      </button>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6">
          <div className="flex justify-center">
            <img 
              src={getImageUrl(product.image)} 
              alt={product.name}
              className="w-full max-w-md h-auto object-cover rounded-lg"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/400x400?text=No+Image';
              }}
            />
          </div>
          
          <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">{product.name}</h1>
            <p className="text-gray-500 mb-4">Kategori: {product.category?.name || '-'}</p>
            <p className="text-3xl text-purple-600 font-bold mb-4">
              Rp {Number(product.price).toLocaleString()}
            </p>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Stok tersedia: <span className="font-semibold">{product.stock}</span> pcs
            </p>
            
            <div className="flex items-center gap-4 mb-6">
              <label className="text-gray-700 dark:text-gray-300">Jumlah:</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300"
                >
                  -
                </button>
                <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded-full hover:bg-gray-300"
                >
                  +
                </button>
              </div>
            </div>
            
            <button
              onClick={addToCart}
              disabled={product.stock === 0}
              className="w-full md:w-auto bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 transition disabled:bg-gray-400 flex items-center justify-center gap-2"
            >
              <FaShoppingCart /> {product.stock === 0 ? 'Stok Habis' : 'Tambah ke Keranjang'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;