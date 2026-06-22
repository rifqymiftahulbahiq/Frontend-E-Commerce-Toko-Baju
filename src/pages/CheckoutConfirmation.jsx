import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const CheckoutConfirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { orderId, totalPrice, paymentMethod } = location.state || {};
  const [paymentProof, setPaymentProof] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!orderId) {
      navigate('/cart');
    }
  }, [orderId, navigate]);

  const handleUploadProof = async () => {
    if (!paymentProof) {
      toast.error('Pilih file bukti transfer terlebih dahulu');
      return;
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('payment_proof', paymentProof);
    formData.append('order_id', orderId);

    try {
      await axios.post(`/orders/${orderId}/upload-proof`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Bukti transfer berhasil diupload! Admin akan segera memverifikasi.');
      navigate('/orders');
    } catch (error) {
      toast.error('Gagal upload bukti transfer');
    } finally {
      setLoading(false);
    }
  };

  const bankAccounts = [
    { bank: 'BCA', number: '1234567890', name: 'Toko Baju Online' },
    { bank: 'Mandiri', number: '9876543210', name: 'Toko Baju Online' },
    { bank: 'BRI', number: '5555555555', name: 'Toko Baju Online' },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Konfirmasi Pesanan</h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Pesanan Berhasil Dibuat!</h2>
        <p className="text-gray-600 dark:text-gray-400 mb-2">
          Order #{orderId} - Total: <span className="font-bold text-purple-600">Rp {totalPrice?.toLocaleString()}</span>
        </p>
      </div>

      {paymentMethod === 'transfer_bank' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-bold mb-4">💳 Informasi Pembayaran Transfer Bank</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Silakan transfer ke salah satu rekening berikut:
          </p>
          
          <div className="space-y-3 mb-6">
            {bankAccounts.map((acc, idx) => (
              <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                <p className="font-semibold">{acc.bank}</p>
                <p className="text-lg font-mono">{acc.number}</p>
                <p className="text-sm text-gray-500">a.n {acc.name}</p>
              </div>
            ))}
          </div>
          
          <div className="border-t pt-4">
            <label className="block font-semibold mb-2">Upload Bukti Transfer</label>
            <input
              type="file"
              onChange={(e) => setPaymentProof(e.target.files[0])}
              accept="image/*"
              className="w-full px-3 py-2 border rounded-lg dark:bg-gray-700"
            />
            <p className="text-xs text-gray-500 mt-1">Upload screenshot bukti transfer (jpg/png)</p>
            <button
              onClick={handleUploadProof}
              disabled={loading}
              className="mt-4 w-full bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
            >
              {loading ? 'Mengupload...' : 'Konfirmasi Pembayaran'}
            </button>
          </div>
        </div>
      )}

      {paymentMethod === 'bayar_ditempat' && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 text-center">
          <h3 className="text-lg font-bold mb-4">🚚 Bayar di Tempat (COD)</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Pesanan akan diproses dan Anda dapat membayar saat barang tiba.
          </p>
          <button
            onClick={() => navigate('/orders')}
            className="mt-4 bg-purple-600 text-white px-6 py-2 rounded-lg"
          >
            Lihat Pesanan Saya
          </button>
        </div>
      )}

{paymentMethod === 'dompet_digital' && (
  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 text-center">
    <h3 className="text-lg font-bold mb-4">📱 Dompet Digital</h3>
    <p className="text-gray-600 dark:text-gray-400 mb-4">
      Silakan lakukan pembayaran melalui:
    </p>
    <div className="space-y-2 mb-6">
      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
        <p className="font-semibold">OVO / GoPay / DANA</p>
        <p className="text-lg font-mono">081234567890</p>
        <p className="text-sm text-gray-500">a.n Toko Baju Online</p>
      </div>
    </div>
    <p className="text-sm text-gray-500 mb-4">
      Setelah pembayaran, pesanan akan langsung diproses.
    </p>
    <button
      onClick={() => navigate('/orders')}
      className="bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700"
    >
      Lihat Pesanan Saya
    </button>
  </div>
      )}
    </div>
  );
};

export default CheckoutConfirmation;