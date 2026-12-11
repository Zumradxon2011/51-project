import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { AuthContext } from './useAuth';

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('cinebook_token'));
  const [user, setUser] = useState(null);
  // Only "loading" while there is a token to verify
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('cinebook_token')));
  const [myBookings, setMyBookings] = useState([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login'); // 'login' | 'register'
  const [toast, setToast] = useState(null);

  // useCallback keeps these functions stable, so components can safely list
  // them as useEffect dependencies without re-running on every render.
  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now();
    setToast({ message, type, id });
    setTimeout(() => {
      // Hide only this toast: a newer one keeps its own 4 seconds
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 4000);
  }, []);

  const logout = useCallback((notify = true) => {
    localStorage.removeItem('cinebook_token');
    setToken(null);
    setUser(null);
    setMyBookings([]);
    if (notify) showToast("Tizimdan chiqildi", 'info');
  }, [showToast]);

  const fetchMyBookings = useCallback(async () => {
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
  }, []);

  // Verify the saved token whenever it changes. logout() already clears the
  // user, so there is nothing to do here when the token is empty.
  useEffect(() => {
    if (!token) return;
    const fetchCurrentUser = async () => {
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
    fetchCurrentUser();
  }, [token, fetchMyBookings, logout]);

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
