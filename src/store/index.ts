import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Admin, Customer } from '../types';

/* ─────────────────────────────────────────────
   THEME STORE
──────────────────────────────────────────── */
interface ThemeState {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  setTheme: (t: 'dark' | 'light') => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme:
        (window.matchMedia?.('(prefers-color-scheme: dark)').matches
          ? 'dark'
          : 'light') as 'dark' | 'light',

      toggleTheme: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        set({ theme: next });
        document.documentElement.classList.toggle('dark', next === 'dark');
      },

      setTheme: (t) => {
        set({ theme: t });
        document.documentElement.classList.toggle('dark', t === 'dark');
      },
    }),
    { name: 'portfolio-theme' }
  )
);

/* ─────────────────────────────────────────────
   ADMIN AUTH STORE
──────────────────────────────────────────── */
interface AuthState {
  token: string | null;
  admin: Admin | null;
  isAuthenticated: boolean;

  login: (token: string, admin: Admin) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: localStorage.getItem('portfolio_token'),
      admin: null,
      isAuthenticated: !!localStorage.getItem('portfolio_token'),

      login: (token, admin) => {
        localStorage.setItem('portfolio_token', token);
        set({ token, admin, isAuthenticated: true });
      },

      logout: () => {
        localStorage.removeItem('portfolio_token');
        set({ token: null, admin: null, isAuthenticated: false });
      },
    }),
    { name: 'portfolio-auth' }
  )
);

/* ─────────────────────────────────────────────
   CUSTOMER AUTH STORE
──────────────────────────────────────────── */
interface CustomerAuthState {
  customerToken: string | null;
  customer: Customer | null;
  isCustomerAuthenticated: boolean;

  loginCustomer: (token: string, customer: Customer) => void;
  setCustomer: (customer: Customer) => void;
  logoutCustomer: () => void;
}

export const useCustomerAuthStore = create<CustomerAuthState>()(
  persist(
    (set) => ({
      customerToken: localStorage.getItem('customer_token'),
      customer: null,
      isCustomerAuthenticated: !!localStorage.getItem('customer_token'),

      loginCustomer: (customerToken, customer) => {
        localStorage.setItem('customer_token', customerToken);
        set({ customerToken, customer, isCustomerAuthenticated: true });
      },

      setCustomer: (customer) => set({ customer }),

      logoutCustomer: () => {
        localStorage.removeItem('customer_token');
        set({ customerToken: null, customer: null, isCustomerAuthenticated: false });
      },
    }),
    { name: 'customer-auth' }
  )
);
