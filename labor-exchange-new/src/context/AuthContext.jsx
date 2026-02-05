import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const data = await api.get('/auth/me');
          if (data.success) {
            setUser(data.user);
          }
        } catch (error) {
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    };

    checkUser();
  }, []);

  const login = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      setUser(data.user);
      return data.user;
    }
  };

  const register = async (userData) => {
    const data = await api.post('/auth/register', userData);
    if (data.success) {
      localStorage.setItem('token', data.token);
      setUser(data.user);
      return data.user;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    window.location.href = '/login';
  };

  const deleteAccount = async () => {
    try {
      await api.delete('/auth/me');
      logout();
      return true;
    } catch (error) {
      console.error('Failed to delete account', error);
      throw error;
    }
  };

  const updateProfile = (updatedData) => {
    setUser(prev => ({ ...prev, ...updatedData }));
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, deleteAccount, loading, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};