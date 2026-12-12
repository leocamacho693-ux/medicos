import { create } from 'zustand';
import { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setUser: (user: User) => void;
  initialize: () => void;
}

const getInitialAuth = () => {
  if (typeof window !== 'undefined') {
    try {
      const storedToken = localStorage.getItem('mediconnect_token');
      const storedUser = localStorage.getItem('mediconnect_user');
      if (storedToken && storedUser) {
        return {
          user: JSON.parse(storedUser) as User,
          token: storedToken,
          isAuthenticated: true,
          isLoading: false,
        };
      }
    } catch (_) {}
  }
  return {
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: typeof window === 'undefined',
  };
};

const initial = getInitialAuth();

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initial.user,
  token: initial.token,
  isAuthenticated: initial.isAuthenticated,
  isLoading: initial.isLoading,

  initialize: () => {
    if (typeof window !== 'undefined') {
      const current = get();
      if (current.isAuthenticated && current.user) {
        set({ isLoading: false });
        return;
      }

      const storedToken = localStorage.getItem('mediconnect_token');
      const storedUser = localStorage.getItem('mediconnect_user');

      if (storedToken && storedUser) {
        try {
          const parsedUser = JSON.parse(storedUser);
          set({
            token: storedToken,
            user: parsedUser,
            isAuthenticated: true,
            isLoading: false,
          });
          return;
        } catch (e) {
          localStorage.removeItem('mediconnect_token');
          localStorage.removeItem('mediconnect_user');
        }
      }
      set({ token: null, user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mediconnect_token', token);
      localStorage.setItem('mediconnect_user', JSON.stringify(user));
    }
    set({ user, token, isAuthenticated: true, isLoading: false });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mediconnect_token');
      localStorage.removeItem('mediconnect_user');
    }
    set({ user: null, token: null, isAuthenticated: false, isLoading: false });
  },

  setUser: (user) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mediconnect_user', JSON.stringify(user));
    }
    set({ user });
  },
}));
