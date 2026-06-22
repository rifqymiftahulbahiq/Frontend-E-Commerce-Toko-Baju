import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

axios.defaults.baseURL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [memberInfo, setMemberInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      fetchMemberInfo(parsedUser);
    }
    setLoading(false);
  }, []);

  const fetchMemberInfo = async (currentUser) => {
    try {
      const response = await axios.get('/member/info');
      console.log('Member info response:', response.data);
      
      if (response.data.success && response.data.is_member) {
        setMemberInfo(response.data.data);
        // Update user is_member status — gunakan currentUser param jika tersedia (hindari race condition)
        const activeUser = currentUser || user;
        if (activeUser) {
          const updatedUser = { ...activeUser, is_member: true };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      } else {
        setMemberInfo(null);
        const activeUser = currentUser || user;
        if (activeUser && activeUser.is_member) {
          const updatedUser = { ...activeUser, is_member: false };
          setUser(updatedUser);
          localStorage.setItem('user', JSON.stringify(updatedUser));
        }
      }
    } catch (error) {
      console.log('Member info error:', error.response?.data);
      setMemberInfo(null);
    }
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post('/login', { email, password });
      const { token, user } = response.data;

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

      setUser(user);
      
      // Fetch member info after login
      await fetchMemberInfo(user);

      toast.success('Login berhasil!');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login gagal');
      return false;
    }
  };

  const register = async (name, email, password) => {
    try {
      const response = await axios.post('/register', { name, email, password });
      if (response.data.success) {
        toast.success('Registrasi berhasil! Silakan login.');
        return true;
      } else {
        toast.error(response.data.message || 'Registrasi gagal');
        return false;
      }
    } catch (error) {
      const message = error.response?.data?.message || error.response?.data?.error || 'Registrasi gagal';
      toast.error(message);
      return false;
    }
  };

  const daftarMember = async () => {
    try {
      const response = await axios.post('/member/daftar');
      console.log('Daftar member response:', response.data);
      
      if (response.data.success) {
        toast.success(response.data.message);
        
        // Fetch ulang info member
        await fetchMemberInfo();
        
        return true;
      } else {
        toast.error(response.data.message || 'Gagal daftar member');
        return false;
      }
    } catch (error) {
      console.error('Daftar member error:', error.response?.data);
      toast.error(error.response?.data?.message || 'Gagal daftar member');
      return false;
    }
  };

  const logout = async () => {
    try {
      await axios.post('/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
    setMemberInfo(null);
    toast.success('Logout berhasil');
  };

  return (
    <AuthContext.Provider value={{
      user, memberInfo, loading, login, register, logout, daftarMember, fetchMemberInfo
    }}>
      {children}
    </AuthContext.Provider>
  );
};