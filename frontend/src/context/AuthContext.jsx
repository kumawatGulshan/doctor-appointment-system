import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      const { accessToken, id } = res.data;
      localStorage.setItem('token', accessToken);

      // Fetch user profile or decode token
      let role = 'PATIENT';
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        if (payload.roles && payload.roles.length > 0) {
          role = payload.roles[0].replace('ROLE_', '');
        }
      } catch (e) {
        console.error('Error decoding token:', e);
      }

      const userData = { id, email, role };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return { success: true, user: userData };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.message || err.response?.data?.massage || 'Login failed. Please check credentials.' 
      };
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, role) => {
    setLoading(true);
    try {
      await api.post('/auth/register', {
        name,
        email,
        password,
        roles: [role]
      });
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        message: err.response?.data?.message || err.response?.data?.massage || 'Registration failed' 
      };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
