import React from 'react';
import { Link } from 'react-router-dom';
import { FaBox, FaTags, FaShoppingCart, FaChartLine, FaFileAlt } from 'react-icons/fa';

const Dashboard = () => {
  const menuItems = [
    { title: 'Manajemen Produk', icon: <FaBox />, path: '/admin/products', color: 'bg-blue-500' },
    { title: 'Manajemen Kategori', icon: <FaTags />, path: '/admin/categories', color: 'bg-green-500' },
    { title: 'Manajemen Pesanan', icon: <FaShoppingCart />, path: '/admin/orders', color: 'bg-yellow-500' },
    { title: 'Laporan Penjualan', icon: <FaChartLine />, path: '/admin/reports', color: 'bg-purple-500' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-8">Dashboard Admin</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {menuItems.map((item, index) => (
          <Link to={item.path} key={index}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 hover:shadow-xl transition transform hover:-translate-y-1">
              <div className={`${item.color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl mb-4`}>
                {item.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">{item.title}</h3>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Kelola {item.title.toLowerCase()}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg shadow-lg p-6 text-white">
          <FaChartLine className="text-3xl mb-2" />
          <h3 className="text-lg font-semibold">Total Penjualan</h3>
          <p className="text-2xl font-bold">Lihat Laporan</p>
        </div>
        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg shadow-lg p-6 text-white">
          <FaBox className="text-3xl mb-2" />
          <h3 className="text-lg font-semibold">Manajemen Stok</h3>
          <p className="text-2xl font-bold">Kelola Produk</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg shadow-lg p-6 text-white">
          <FaFileAlt className="text-3xl mb-2" />
          <h3 className="text-lg font-semibold">Export Data</h3>
          <p className="text-2xl font-bold">PDF & Excel</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;