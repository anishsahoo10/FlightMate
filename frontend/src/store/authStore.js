import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * Global auth state — token and user are persisted to localStorage
 * so the session survives a page refresh.
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      user: null,

      setAuth: (token, user) => set({ token, user }),

      logout: () => set({ token: null, user: null }),
    }),
    {
      name: 'flightmate-auth', // localStorage key
    }
  )
)
