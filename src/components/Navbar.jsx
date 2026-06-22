import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaShoppingCart, FaMoon, FaSun, FaSignOutAlt, FaGem } from 'react-icons/fa';

const Navbar = () => {
  const { user, memberInfo, logout } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white dark:bg-gray-800 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold text-purple-600 dark:text-purple-400">
            Toko Baju
          </Link>

          <div className="flex items-center space-x-4">
            {user ? (
              <>
                {/* ========== MENU UNTUK ADMIN SAJA ========== */}
                {user.role === 'admin' && (
                  <>
                    <Link to="/dashboard">Dashboard</Link>
                    <Link to="/admin/products">Produk</Link>
                    <Link to="/admin/categories">Kategori</Link>
                    <Link to="/admin/orders">Pesanan</Link>
                    <Link to="/admin/reports">Laporan</Link>
                  </>
                )}

                {/* ========== MENU UNTUK CUSTOMER/USER SAJA ========== */}
                {user.role === 'user' && (
                  <>
                    <Link to="/orders" className="text-gray-700 dark:text-gray-300 hover:text-purple-600">
                      Pesanan Saya
                    </Link>
                    <Link to="/cart" className="text-gray-700 dark:text-gray-300 hover:text-purple-600">
                      <FaShoppingCart size={20} />
                    </Link>
                    <Link to="/member" className="text-gray-700 dark:text-gray-300 hover:text-purple-600">
                      <FaGem className="inline mr-1" /> Member
                    </Link>
                  </>
                )}

                {/* Tombol Logout untuk semua user */}
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-1 text-gray-700 dark:text-gray-300 hover:text-purple-600"
                >
                  <FaSignOutAlt size={18} />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              // Menu untuk user BELUM login
              <>
                <Link to="/login" className="text-gray-700 dark:text-gray-300 hover:text-purple-600">
                  Login
                </Link>
                <Link to="/register" className="text-gray-700 dark:text-gray-300 hover:text-purple-600">
                  Register
                </Link>
              </>
            )}

            {/* Tombol Dark Mode - untuk semua */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-700"
            >
              {darkMode ? <FaSun className="text-yellow-500" /> : <FaMoon className="text-gray-700 dark:text-gray-300" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;