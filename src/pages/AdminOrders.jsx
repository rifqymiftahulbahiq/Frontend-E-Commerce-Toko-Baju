import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProof, setSelectedProof] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const BASE_URL = "http://127.0.0.1:8000";

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get('/orders/admin');
      console.log('Orders:', response.data);
      setOrders(response.data);
    } catch (error) {
      console.error('Error:', error);
      toast.error('Gagal memuat pesanan');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, status) => {
    if (updatingOrderId === orderId) return;
    
    setUpdatingOrderId(orderId);
    try {
      const response = await axios.put(`/orders/${orderId}/status`, { status });
      if (response.data.success) {
        const statusText = status === 'paid' ? 'Dibayar' : status === 'cancelled' ? 'Dibatalkan' : status === 'completed' ? 'Selesai' : 'Menunggu';
        toast.success(`Status pesanan #${orderId} diupdate menjadi ${statusText}`);
        await fetchOrders();
      } else {
        toast.error(response.data.message || 'Gagal mengupdate status');
      }
    } catch (error) {
      console.error('Update status error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Gagal mengupdate status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: 'bg-yellow-500',
      paid: 'bg-green-500',
      cancelled: 'bg-red-500',
      completed: 'bg-blue-500'
    };
    return `px-2 py-1 rounded text-white text-sm ${colors[status] || 'bg-gray-500'}`;
  };

  const getPaymentMethodText = (method) => {
    switch(method) {
      case 'transfer_bank': return '🏦 Transfer Bank';
      case 'bayar_ditempat': return '🚚 Bayar di Tempat (COD)';
      case 'dompet_digital': return '📱 Dompet Digital';
      default: return method || '-';
    }
  };

  const getCourierText = (courier) => {
    switch(courier) {
      case 'jne': return 'JNE';
      case 'jnt': return 'J&T Express';
      case 'sicepat': return 'SiCepat';
      case 'pos': return 'POS Indonesia';
      default: return courier?.toUpperCase() || '-';
    }
  };

  const getStatusText = (status) => {
    switch(status) {
      case 'pending': return '⏳ Menunggu Pembayaran';
      case 'paid': return '✅ Dibayar';
      case 'completed': return '🎉 Selesai';
      case 'cancelled': return '❌ Dibatalkan';
      default: return status;
    }
  };

  const openProofModal = (proofUrl) => {
    setSelectedProof(proofUrl);
    setShowModal(true);
  };

  const getImageUrl = (imagePath) => {
    if (!imagePath) return 'https://via.placeholder.com/50x50?text=No+Image';
    if (imagePath.startsWith('http')) return imagePath;
    return `${BASE_URL}${imagePath.startsWith('/') ? imagePath : '/' + imagePath}`;
  };

  if (loading) {
    return <div className="flex justify-center items-center h-64">Loading...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Manajemen Pesanan</h1>
      
      {orders.length === 0 ? (
        <p className="text-center text-gray-500">Belum ada pesanan</p>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div key={order.id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              {/* Header Order */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-sm text-gray-500">Order #{order.id}</p>
                  <p className="text-sm">Customer: {order.user?.name || order.user_name || '-'}</p>
                  <p className="text-sm">Tanggal: {new Date(order.created_at).toLocaleDateString('id-ID')}</p>
                  <p className="text-sm text-gray-500">
                    Metode Pembayaran: {getPaymentMethodText(order.payment_method)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={getStatusBadge(order.status)}>
                    {getStatusText(order.status)}
                  </span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    disabled={updatingOrderId === order.id}
                    className="px-2 py-1 border rounded dark:bg-gray-700 text-sm"
                  >
                    <option value="pending">⏳ Menunggu</option>
                    <option value="paid">✅ Dibayar</option>
                    <option value="completed">🎉 Selesai</option>
                    <option value="cancelled">❌ Dibatalkan</option>
                  </select>
                </div>
              </div>
              
              {/* Detail Produk dengan Gambar */}
              <div className="border-t pt-4">
                <p className="text-sm font-semibold mb-3">Detail Produk:</p>
                <div className="space-y-3">
                  {order.items && order.items.map(item => (
                    <div key={item.id} className="flex gap-3 items-center">
                      <img 
                        src={getImageUrl(item.product?.image)} 
                        alt={item.product?.name || item.product_name || 'Produk'}
                        className="w-12 h-12 object-cover rounded"
                        onError={(e) => {
                          e.target.src = 'https://via.placeholder.com/50x50?text=No+Image';
                        }}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{item.product?.name || item.product_name || 'Produk tidak tersedia'}</p>
                        <p className="text-sm text-gray-500">x {item.qty}</p>
                        <p className="text-sm text-gray-500">Rp {Number(item.price).toLocaleString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-purple-600">
                          Rp {(item.price * item.qty).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Informasi Pengiriman */}
              {order.shipping_address && (
                <div className="border-t pt-4 mt-4">
                  <p className="text-sm font-semibold mb-2">Informasi Pengiriman:</p>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Alamat Pengiriman</p>
                      <p className="font-medium">{order.shipping_address}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Kurir</p>
                      <p className="font-medium">{getCourierText(order.shipping_courier)}</p>
                    </div>
                  </div>
                  {order.tracking_number && (
                    <div className="mt-2">
                      <p className="text-gray-500">No. Resi</p>
                      <p className="font-medium">{order.tracking_number}</p>
                    </div>
                  )}
                </div>
              )}
              
              {/* Bukti Transfer */}
              {order.payment_method === 'transfer_bank' && order.payment_proof && (
                <div className="border-t pt-4 mt-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Bukti Transfer</span>
                    </div>
                    <button
                      onClick={() => openProofModal(`${BASE_URL}${order.payment_proof}`)}
                      className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg text-sm hover:bg-purple-200 transition"
                    >
                      Lihat Bukti
                    </button>
                  </div>
                </div>
              )}
              
              {/* Total */}
              <div className="border-t pt-4 mt-4 flex justify-between font-bold">
                <span>Total Pesanan</span>
                <span className="text-purple-600">Rp {Number(order.total_price).toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Preview Bukti Transfer */}
      {showModal && selectedProof && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
          onClick={() => setShowModal(false)}
        >
          <div 
            className="relative max-w-2xl w-full bg-white dark:bg-gray-800 rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
              <h3 className="text-lg font-semibold">Bukti Transfer</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-4">
              <img 
                src={selectedProof} 
                alt="Bukti Transfer"
                className="w-full h-auto rounded-lg"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/500x300?text=Gambar+Tidak+Dapat+Dimuat';
                }}
              />
            </div>
            <div className="p-4 border-t dark:border-gray-700 flex justify-end">
              <a
                href={selectedProof}
                download
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition text-sm"
              >
                Download Gambar
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;