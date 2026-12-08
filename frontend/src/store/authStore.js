import { create } from 'zustand';

const STORAGE_KEY = 'medslot_auth';

const loadInitialAuth = () => {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return { user: null, token: null, isAuthenticated: false };
    const parsed = JSON.parse(raw);
    if (parsed?.token && parsed?.user) {
      return {
        user: parsed.user,
        token: parsed.token,
        isAuthenticated: true,
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return { user: null, token: null, isAuthenticated: false };
};

const initialState = loadInitialAuth();

const useAuthStore = create((set) => ({
  user: initialState.user,
  token: initialState.token,
  isAuthenticated: initialState.isAuthenticated,

  login: (user, token) => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ user, token }));
    } catch {
      // Ignore storage failures
    }
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures
    }
    set({ user: null, token: null, isAuthenticated: false });
  },
}));

export default useAuthStore;
