import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('skillUser') || 'null');
    } catch (e) {
      console.error('Error parsing user from localStorage', e);
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setUser(data);
    localStorage.setItem('skillUser', JSON.stringify(data));
    return data;
  };

  const register = async (name, email, password, preferredLanguage = 'English') => {
    const { data } = await api.post('/auth/register', { name, email, password, preferredLanguage });
    setUser(data);
    localStorage.setItem('skillUser', JSON.stringify(data));
    return data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('skillUser');
  };

  const refreshUser = async () => {
    try {
      const { data } = await api.get('/auth/me');
      const updated = { ...user, ...data };
      setUser(updated);
      localStorage.setItem('skillUser', JSON.stringify(updated));
    } catch {}
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
