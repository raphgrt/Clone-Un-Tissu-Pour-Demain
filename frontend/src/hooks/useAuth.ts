"use client";

import { useEffect, useState } from 'react';
import { AuthService } from '@/lib/auth';

interface User {
  id: number;
  email: string;
  username: string;
  firstName: string;
  lastName: string;
  baseRole: string;
  roles: Array<{
    id: number;
    name: string;
    color?: string;
    permissions: string;
  }>;
  isActive: boolean;
  joinedAt: string;
  updatedAt: string;
  // New profile fields
  phone?: string;
  address?: string;
  bio?: string;
  avatar?: string;
  // Privacy settings
  emailVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  phoneVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  addressVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  bioVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  avatarVisibility?: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      const authToken = AuthService.getToken();
      const userData = AuthService.getUser();

      if (authToken && userData) {
        setUser(userData);
        setToken(authToken);
      } else {
        setUser(null);
        setToken(null);
      }
      setIsLoading(false);
    };

    checkAuth();

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'auth_token' || e.key === 'user') {
        checkAuth();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const logout = () => {
    AuthService.logout();
    setUser(null);
    setToken(null);
  };

  return {
    user,
    token,
    isLoading,
    isAuthenticated: !!user,
    logout
  };
}