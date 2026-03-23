import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Notification } from '../types'

interface AppState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  theme: 'light' | 'dark'
  notifications: Notification[]
  sidebarOpen: boolean
  commandPaletteOpen: boolean
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  setTheme: (theme: 'light' | 'dark') => void
  toggleTheme: () => void
  addNotification: (n: Notification) => void
  markNotificationRead: (id: string) => void
  markAllRead: () => void
  setSidebarOpen: (open: boolean) => void
  setCommandPaletteOpen: (open: boolean) => void
  logout: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      theme: 'light',
      notifications: [],
      sidebarOpen: true,
      commandPaletteOpen: false,
      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setToken: (token) => set({ token }),
      setTheme: (theme) => {
        set({ theme })
        document.documentElement.classList.toggle('dark', theme === 'dark')
      },
      toggleTheme: () => {
        const next = get().theme === 'light' ? 'dark' : 'light'
        get().setTheme(next)
      },
      addNotification: (n) => set((s) => ({ notifications: [n, ...s.notifications].slice(0, 50) })),
      markNotificationRead: (id) => set((s) => ({
        notifications: s.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      })),
      markAllRead: () => set((s) => ({ notifications: s.notifications.map(n => ({ ...n, read: true })) })),
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),
      logout: () => set({ user: null, token: null, isAuthenticated: false, notifications: [] })
    }),
    { name: 'medicore-store', partialize: (s) => ({ user: s.user, token: s.token, theme: s.theme }) }
  )
)
