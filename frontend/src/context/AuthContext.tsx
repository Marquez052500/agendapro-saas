import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';

interface Business {
  id: number;
  name: string;
  slug: string;
  category: string;
  phone?: string;
}

interface User {
  id: number;
  full_name: string;
  email: string;
  role: string;
  business_id: number;
  business?: Business;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  loginSuccess: (token: string, user: User) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('agendapro_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get('/api/auth/me');
        setUser(res.data);
      } catch {
        localStorage.removeItem('agendapro_token');
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [token]);

  const loginSuccess = (newToken: string, newUser: User) => {
    localStorage.setItem('agendapro_token', newToken);
    setToken(newToken);
    setUser(newUser);
  };

  const logout = () => {
    localStorage.removeItem('agendapro_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, loginSuccess, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);