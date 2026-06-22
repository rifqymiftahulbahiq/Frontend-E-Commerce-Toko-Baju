import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { FaTrash, FaMinus, FaPlus } from 'react-icons/fa';

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  
  // Form checkout state
  const [shippingAddress, setShippingAddress] = useState('');
  const [shippingCourier, setShippingCourier] = useState('jne');
  const [paymentMethod, setPaymentMethod] = useState('transfer_bank');
  const [paymentProof, setPaymentProof] = useState(null);
  
  // State untuk poin
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);
  const [maxPoints, setMaxPoints] = useState(0);
  const [pointCalculation, setPointCalculation] = useState(null);
  const BASE_URL = import.meta.env.VITE_STORAGE_URL || 'http://127.0.0.1:8000';

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  };

  const saveCart = (newCart) => {
    localStorage.setItem('cart', JSON.stringify(newCart));
    setCart(newCart);
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.qty), 0);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/80x80?text=No+Image';
    if (imagePath.startsWith('http')) return imagePath;
    return `${BASE_URL}${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`;
  };

  const calculatePoints = async (total) => {
    try {
      const response = await axios.post('/member/hitung-poin', { total_harga: total });
      if (response.data.success) {
        setPointCalculation(response.data.data);
        setMaxPoints(response.data.data.poin_bisa_dipakai);
      }
    } catch (error) {
      console.error('Error calculating points:', error);
    }
  };

  useEffect(() => {
    const total = getTotalPrice();
    if (user?.is_member && total > 0) {
      calculatePoints(total);
    }
  }, [cart, user]);

  const updateQuantity = (productId, change) => {
    const newCart = cart.map(item => {
      if (item.id === productId) {
        const newQty = item.qty + change;
        if (newQty >= 1 && newQty <= item.stock) {
          return { ...item, qty: newQty };
        }
      }
      return item;
    });
    saveCart(newCart);
  };

  const removeItem = (productId) => {
    const newCart = cart.filter(item => item.id !== productId);
    saveCart(newCart);
    toast.success('Item dihapus dari keranjang');
  };

  const handleCheckout = async () => {
  if (cart.length === 0) {
    toast.error('Keranjang belanja kosong');
    return;
  }

  if (!shippingAddress) {
    toast.error('Isi alamat pengiriman');
    return;
  }

  setLoading(true);
  try {
    const finalTotal = usePoints ? getTotalPrice() - (pointsToUse * 1000) : getTotalPrice();
    
    const orderData = {
      items: cart.map(item => ({
        product_id: item.id,
        qty: item.qty,
        price: item.price
      })),
      total_price: finalTotal,
      shipping_address: shippingAddress,
      shipping_courier: shippingCourier,
      payment_method: paymentMethod,
      poin_dipakai: usePoints ? pointsToUse : 0
    };

    const response = await axios.post('/orders', orderData);
    
    // Hapus cart
    localStorage.removeItem('cart');
    setCart([]);
    
    // Redirect ke halaman konfirmasi dengan data order
    navigate('/checkout-confirmation', {
      state: {
        orderId: response.data.data.order_id,
        totalPrice: response.data.data.total_price,
        paymentMethod: paymentMethod
      }
    });
  } catch (error) {
    toast.error(error.response?.data?.message || 'Gagal membuat pesanan');
  } finally {
    setLoading(false);
  }
};

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <h1 className="text-3xl font-bold mb-4">Keranjang Belanja</h1>
        <p className="text-gray-500">Keranjang belanja Anda kosong</p>
        <button onClick={() => navigate('/')} className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-lg">
          Belanja Sekarang
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Keranjang Belanja</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {cart.map(item => (
            <div key={item.id} className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow mb-4">
              <div className="flex gap-4">
                <img 
                  src={getImageUrl(item.image)} 
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded"
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/80x80?text=No+Image';
                  }}
                />
                <div className="flex-1">
                  <h3 className="font-semibold">{item.name}</h3>
                  <p className="text-purple-600">Rp {Number(item.price).toLocaleString()}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => updateQuantity(item.id, -1)} className="p-1 bg-gray-200 dark:bg-gray-700 rounded">
                      <FaMinus size={12} />
                    </button>
                    <span className="w-8 text-center">{item.qty}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="p-1 bg-gray-200 dark:bg-gray-700 rounded">
                      <FaPlus size={12} />
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">Rp {(item.price * item.qty).toLocaleString()}</p>
                  <button onClick={() => removeItem(item.id)} className="text-red-500 mt-2">
                    <FaTrash />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow h-fit">
          <h2 className="text-xl font-bold mb-4">Ringkasan Pesanan</h2>
          <div className="flex justify-between mb-2">
            <span>Total Item:</span>
            <span>{cart.reduce((sum, item) => sum + item.qty, 0)}</span>
          </div>
          
          {/* Opsi Poin */}
          {user?.is_member && pointCalculation && pointCalculation.poin_yang_dimiliki > 0 && (
            <div className="border-t pt-4 mt-4">
              <label className="flex items-center gap-2 cursor-pointer mb-2">
                <input
                  type="checkbox"
                  checked={usePoints}
                  onChange={(e) => {
                    setUsePoints(e.target.checked);
                    if (!e.target.checked) setPointsToUse(0);
                  }}
                  className="w-4 h-4"
                />
                <span className="text-sm">Gunakan Poin ({pointCalculation.poin_yang_dimiliki.toLocaleString()} poin tersedia)</span>
              </label>
              
              {usePoints && (
                <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-sm mb-2">Jumlah poin yang digunakan:</p>
                  <input
                    type="range"
                    min={0}
                    max={maxPoints}
                    value={pointsToUse}
                    onChange={(e) => setPointsToUse(parseInt(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-sm mt-2">
                    <span>0 poin</span>
                    <span className="font-medium">{pointsToUse.toLocaleString()} poin</span>
                    <span>{maxPoints.toLocaleString()} poin (maks)</span>
                  </div>
                  <div className="text-sm text-purple-600 mt-2">
                    Diskon: Rp {(pointsToUse * 1000).toLocaleString()}
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    💡 1 poin = Rp1.000 diskon, maksimal 50% dari total belanja
                  </p>
                </div>
              )}
            </div>
          )}
          
          <div className="flex justify-between mb-4 text-xl font-bold border-t pt-4 mt-4">
            <span>Total Harga:</span>
            <span className="text-purple-600">
              Rp {usePoints ? (getTotalPrice() - (pointsToUse * 1000)).toLocaleString() : getTotalPrice().toLocaleString()}
            </span>
          </div>
          
          {!showCheckoutForm ? (
            <button
              onClick={() => setShowCheckoutForm(true)}
              className="w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700"
            >
              Lanjut ke Checkout
            </button>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Alamat Pengiriman</label>
                <textarea
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700"
                  rows="3"
                  placeholder="Jl. Contoh, No. 123, Jakarta"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Kurir Pengiriman</label>
                <select
                  value={shippingCourier}
                  onChange={(e) => setShippingCourier(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700"
                >
                  <option value="jne">JNE</option>
                  <option value="jnt">J&T Express</option>
                  <option value="sicepat">SiCepat</option>
                  <option value="pos">POS Indonesia</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1">Metode Pembayaran</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700"
                >
                  <option value="transfer_bank">Transfer Bank (BCA/Mandiri/BRI/BNI)</option>
                  <option value="bayar_ditempat">Bayar di Tempat (COD)</option>
                  <option value="dompet_digital">Dompet Digital (OVO/GoPay/DANA)</option>
                </select>
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowCheckoutForm(false)}
                  className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600"
                >
                  Batal
                </button>
                <button
                  onClick={handleCheckout}
                  disabled={loading}
                  className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
                >
                  {loading ? 'Memproses...' : 'Buat Pesanan'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Cart;