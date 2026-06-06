'use client';

import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '@/lib/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await api.get('/auth/me');
        if (res.data.success) {
          setUser(res.data.user);
          setProfile(res.data.profile);
        } else {
          localStorage.removeItem('token');
          setUser(null);
          setProfile(null);
        }
      } catch (err) {
        console.error('Error verifying auth token:', err);
        localStorage.removeItem('token');
        setUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    };

    checkUserLoggedIn();
  }, []);

  // Login User
  const login = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const data = res.data;

      if (!data.success) {
        throw new Error(data.message || 'Login failed. Please verify credentials.');
      }

      localStorage.setItem('token', data.token);

      // Pass token explicitly to avoid any race condition with the interceptor
      const meRes = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      const meData = meRes.data;

      if (meData.success) {
        setUser(meData.user);
        setProfile(meData.profile);
      } else {
        setUser(data.user);
        setProfile(null);
      }

      return { success: true, role: data.user.role };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.message || err.message || 'Login failed. Please verify credentials.' 
      };
    }
  };

  // Register Patient
  const register = async (userData) => {
    try {
      const res = await api.post('/auth/register', userData);
      const data = res.data;

      if (!data.success) {
        throw new Error(data.message || 'Registration failed.');
      }

      localStorage.setItem('token', data.token);

      // Pass token explicitly to avoid any race condition with the interceptor
      const meRes = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      const meData = meRes.data;

      if (meData.success) {
        setUser(meData.user);
        setProfile(meData.profile);
      } else {
        setUser(data.user);
        setProfile(null);
      }

      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.message || err.message || 'Registration failed.' 
      };
    }
  };

  // Logout User
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        register,
        logout,
        setUser,
        setProfile,
        apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
