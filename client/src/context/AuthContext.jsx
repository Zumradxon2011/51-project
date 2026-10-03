import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('cinebook_token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [myBookings, setMyBookings] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login'); // 'login' | 'register'
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && curr.id === curr.id ? null : curr));
    }, 4000);
  };

  const fetchCurrentUser = async () => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await api.getMe();
      setUser(data);
      await fetchMyBookings();
    } catch (err) {
      console.warn("Auth error:", err);
      logout(false);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyBookings = async () => {
    if (!localStorage.getItem('cinebook_token')) {
      setMyBookings([]);
      return;
    }
    try {
      const data = await api.getMyBookings();
      setMyBookings(data);
    } catch (err) {
      console.warn("Fetch bookings error:", err);
    }
  };

  useEffect(() => {
    fetchCurrentUser();
  }, [token]);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    localStorage.setItem('cinebook_token', res.token);
    setToken(res.token);
    const userData = await api.getMe();
    setUser(userData);
    showToast(`Xush kelibsiz, ${userData.name}!`, 'success');
    setIsAuthModalOpen(false);
    await fetchMyBookings();
  };

  const register = async (name, email, password) => {
    await api.register(name, email, password);
    showToast("Muvaffaqiyatli ro'yxatdan o'tdingiz!", 'success');
    // Auto-login
    await login(email, password);
  };

  const logout = (notify = true) => {
    localStorage.removeItem('cinebook_token');
    setToken(null);
    setUser(null);
    setMyBookings([]);
    if (notify) showToast("Tizimdan chiqildi", 'info');
  };

  const openAuth = (tab = 'login') => {
    setAuthModalTab(tab);
    setIsAuthModalOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        myBookings,
        login,
        register,
        logout,
        fetchMyBookings,
        isAuthModalOpen,
        setIsAuthModalOpen,
        authModalTab,
        setAuthModalTab,
        openAuth,
        toast,
        showToast
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
