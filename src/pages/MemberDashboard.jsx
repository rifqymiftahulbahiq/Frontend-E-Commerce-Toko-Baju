// frontend/src/pages/MemberDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FaGem, FaStar, FaGift, FaHistory, FaArrowUp, FaTrophy } from 'react-icons/fa';

const MemberDashboard = () => {
  const { user, memberInfo, daftarMember, fetchMemberInfo } = useAuth();
  const [riwayatPoin, setRiwayatPoin] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('info');
  const [isMember, setIsMember] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      // Refresh member info dari server
      await fetchMemberInfo();
      
      // Cek status member dari memberInfo atau user
      const memberStatus = memberInfo?.is_member === true || user?.is_member === true;
      setIsMember(memberStatus);
      
      if (memberStatus) {
        await fetchRiwayatPoin();
      }
      setLoading(false);
    };
    
    loadData();
  }, [memberInfo?.is_member, user?.is_member]);

  const fetchRiwayatPoin = async () => {
    try {
      const response = await axios.get('/member/riwayat-poin');
      if (response.data.success) {
        setRiwayatPoin(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching riwayat:', error);
    }
  };

  const getLevelIcon = (level) => {
    switch(level) {
      case 'perak': return '🥈';
      case 'emas': return '🥇';
      case 'platinum': return '👑';
      default: return '⭐';
    }
  };

  const getLevelColor = (level) => {
    switch(level) {
      case 'perak': return 'bg-gray-400';
      case 'emas': return 'bg-yellow-500';
      case 'platinum': return 'bg-purple-600';
      default: return 'bg-blue-500';
    }
  };

  const handleDaftarMember = async () => {
    const success = await daftarMember();
    if (success) {
      // Refresh halaman untuk memuat ulang data
      window.location.reload();
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  // Jika belum member
  if (!isMember && !memberInfo?.is_member && !user?.is_member) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center">
          <div className="text-6xl mb-4">⭐</div>
          <h1 className="text-2xl font-bold mb-4">Jadi Member Sekarang!</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Dapatkan keuntungan eksklusif sebagai member:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <div className="text-2xl mb-2">💰</div>
              <p className="font-semibold">Diskon Member</p>
              <p className="text-sm text-gray-500">Hingga 10%</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <div className="text-2xl mb-2">🎁</div>
              <p className="font-semibold">Poin Berlipat</p>
              <p className="text-sm text-gray-500">Hingga 2x lipat</p>
            </div>
            <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded-lg">
              <div className="text-2xl mb-2">🚚</div>
              <p className="font-semibold">Gratis Ongkir</p>
              <p className="text-sm text-gray-500">Minimal belanja</p>
            </div>
          </div>
          <button
            onClick={handleDaftarMember}
            className="bg-purple-600 text-white px-8 py-3 rounded-lg hover:bg-purple-700 transition"
          >
            Daftar Member Sekarang
          </button>
        </div>
      </div>
    );
  }

  // Jika sudah member - TAMPILKAN DASHBOARD MEMBER
  const data = memberInfo || {};
  
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header Member */}
        <div className={`${getLevelColor(data.tingkat_member || 'perak')} rounded-lg shadow-lg p-6 text-white mb-6`}>
          <div className="flex justify-between items-start">
            <div>
              <div className="text-4xl mb-2">{getLevelIcon(data.tingkat_member || 'perak')}</div>
              <h1 className="text-2xl font-bold">{data.nama_tingkat || '🥈 Perak'}</h1>
              <p className="opacity-90">Kode Member: {data.kode_member || '-'}</p>
              <p className="opacity-90 text-sm">Bergabung sejak: {data.menjadi_member || '-'}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">{data.total_point?.toLocaleString() || 0}</div>
              <p className="opacity-90">Total Poin</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <div className="flex items-center gap-3">
              <FaStar className="text-yellow-500 text-2xl" />
              <div>
                <p className="text-sm text-gray-500">Diskon Member</p>
                <p className="text-xl font-bold">{data.diskon_persen || 0}%</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <div className="flex items-center gap-3">
              <FaGem className="text-purple-500 text-2xl" />
              <div>
                <p className="text-sm text-gray-500">Pengali Poin</p>
                <p className="text-xl font-bold">{data.pengali_poin || 1}x</p>
              </div>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
            <div className="flex items-center gap-3">
              <FaTrophy className="text-orange-500 text-2xl" />
              <div>
                <p className="text-sm text-gray-500">Total Belanja</p>
                <p className="text-xl font-bold">Rp {data.total_belanja?.toLocaleString() || 0}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Next Level Progress */}
        {data.next_level && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
            <h3 className="font-semibold mb-3">Upgrade ke {data.next_level === 'emas' ? '🥇 Emas' : '👑 Platinum'}</h3>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div 
                className="bg-purple-600 h-4 rounded-full transition-all"
                style={{ 
                  width: (() => {
                    const totalBelanja = data.total_belanja || 0;
                    const targetBelanja = data.target_belanja_next_level || 0;
                    const baseAmount = data.next_level === 'emas' ? 0 : 1000000;
                    const progress = targetBelanja > baseAmount
                      ? ((totalBelanja - baseAmount) / (targetBelanja - baseAmount)) * 100
                      : 0;
                    return `${Math.min(100, Math.max(0, progress))}%`;
                  })()
                }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              Butuh belanja Rp {(data.sisa_target_belanja || 0).toLocaleString()} lagi untuk naik level
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="flex border-b dark:border-gray-700">
            <button
              onClick={() => setActiveTab('info')}
              className={`px-6 py-3 font-medium ${activeTab === 'info' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}
            >
              <FaGift className="inline mr-2" /> Info Poin
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-3 font-medium ${activeTab === 'history' ? 'text-purple-600 border-b-2 border-purple-600' : 'text-gray-500'}`}
            >
              <FaHistory className="inline mr-2" /> Riwayat Poin
            </button>
          </div>

          <div className="p-6">
            {activeTab === 'info' && (
              <div>
                <h3 className="font-semibold mb-3">Cara Mendapatkan Poin:</h3>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center gap-2">🛍️ Setiap belanja Rp10.000 = 1 poin</li>
                  <li className="flex items-center gap-2">⭐ Member {data.tingkat_member === 'perak' ? 'Perak' : data.tingkat_member === 'emas' ? 'Emas' : 'Platinum'} mendapat {data.pengali_poin}x poin</li>
                  <li className="flex items-center gap-2">🎂 Bonus ulang tahun: 100 poin</li>
                  <li className="flex items-center gap-2">📝 Review produk: 10 poin</li>
                </ul>
                <h3 className="font-semibold mb-3">Cara Menggunakan Poin:</h3>
                <ul className="space-y-2">
                  <li className="flex items-center gap-2">💎 1 poin = Rp1.000 diskon</li>
                  <li className="flex items-center gap-2">🛒 Maksimal diskon 50% dari total belanja</li>
                  <li className="flex items-center gap-2">⏰ Poin berlaku 1 tahun</li>
                </ul>
              </div>
            )}

            {activeTab === 'history' && (
              <div>
                {riwayatPoin.length === 0 ? (
                  <p className="text-center text-gray-500 py-4">Belum ada riwayat poin</p>
                ) : (
                  <div className="space-y-3">
                    {riwayatPoin.map((item) => (
                      <div key={item.id} className="flex justify-between items-center border-b dark:border-gray-700 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-lg">{item.icon}</span>
                            <span className="font-medium">{item.jenis_text}</span>
                          </div>
                          <p className="text-sm text-gray-500">{item.keterangan || '-'}</p>
                          <p className="text-xs text-gray-400">{item.tanggal}</p>
                        </div>
                        <div className={`font-bold ${item.jenis === 'didapat' ? 'text-green-600' : 'text-red-600'}`}>
                          {item.jenis === 'didapat' ? '+' : '-'}{item.jumlah_point} poin
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDashboard;