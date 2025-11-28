import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Role } from '../types';
import { getUsers, initStorage } from '../utils/storage';

interface AuthContextType {
  user: User | null;
  login: (username: string, pass: string, remember?: boolean) => boolean;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => false,
  logout: () => {},
  isAuthenticated: false,
  isAdmin: false,
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    initStorage();
    // Check localStorage (persistent) first, then sessionStorage (temporary)
    const storedUser = localStorage.getItem('juzu_current_user') || sessionStorage.getItem('juzu_current_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = (username: string, pass: string, remember: boolean = false): boolean => {
    const users = getUsers();
    const foundUser = users.find(u => u.username === username && u.password === pass);
    if (foundUser) {
      setUser(foundUser);
      // If "Remember Me" is checked, save to localStorage (persists after browser close)
      // Otherwise, save to sessionStorage (clears when tab/browser closes)
      if (remember) {
        localStorage.setItem('juzu_current_user', JSON.stringify(foundUser));
        sessionStorage.removeItem('juzu_current_user'); // Ensure no duplicate
      } else {
        sessionStorage.setItem('juzu_current_user', JSON.stringify(foundUser));
        localStorage.removeItem('juzu_current_user'); // Ensure no duplicate
      }
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('juzu_current_user');
    sessionStorage.removeItem('juzu_current_user');
  };

  return (
    <AuthContext.Provider value={{
      user,
      login,
      logout,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'admin'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);