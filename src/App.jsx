import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Orders from './pages/Orders';
import AdminDashboard from './pages/AdminDashboard';
import AdminProducts from './pages/AdminProducts';
import AdminCategories from './pages/AdminCategories';
import AdminOrders from './pages/AdminOrders';
import Reports from './pages/Reports';
import MemberDashboard from './pages/MemberDashboard';
import CheckoutConfirmation from './pages/CheckoutConfirmation';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Halaman utama (produk) - untuk semua user */}
            <Route path="/" element={<Products />} />
            <Route path="/product/:id" element={<ProductDetail />} />

            {/* Protected routes untuk user yang login */}
            <Route path="/cart" element={<PrivateRoute><Cart /></PrivateRoute>} />
            <Route path="/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
            <Route path="/member" element={<PrivateRoute><MemberDashboard /></PrivateRoute>} />

            {/* Admin only routes */}
            <Route path="/dashboard" element={<PrivateRoute adminOnly><Dashboard /></PrivateRoute>} />
            <Route path="/admin/products" element={<PrivateRoute adminOnly><AdminProducts /></PrivateRoute>} />
            <Route path="/admin/categories" element={<PrivateRoute adminOnly><AdminCategories /></PrivateRoute>} />
            <Route path="/admin/orders" element={<PrivateRoute adminOnly><AdminOrders /></PrivateRoute>} />
            <Route path="/admin/reports" element={<PrivateRoute adminOnly><Reports /></PrivateRoute>} />
            <Route path="/checkout-confirmation" element={<PrivateRoute><CheckoutConfirmation /></PrivateRoute>} />
          </Routes>
          <Toaster position="top-right" />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
