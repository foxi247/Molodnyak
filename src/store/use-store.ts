import { create } from 'zustand'
import type { Locale } from '@/i18n/translations'
import type { UserRole, AdminSection } from '@/lib/supabase/types'
import { DEFAULT_PERMISSIONS } from '@/lib/supabase/types'

// ============================================
// APP ROUTING STORE
// ============================================

export type PublicPage = 'home' | 'about' | 'programs' | 'events' | 'news' | 'projects' | 'opportunities' | 'gallery' | 'contact' | 'auth'
export type AdminPage = 'dashboard' | 'cms-pages' | 'cms-news' | 'cms-events' | 'cms-projects' | 'cms-opportunities' | 'cms-gallery' | 'cms-faq' | 'cms-team' | 'cms-partners' | 'cms-documents' | 'crm-leads' | 'crm-contacts' | 'crm-applications' | 'crm-pipeline' | 'users' | 'tasks' | 'ai-config' | 'ai-admin-assistant' | 'social' | 'settings' | 'site-builder'

interface AppState {
  // Mode
  mode: 'public' | 'admin'
  setMode: (mode: 'public' | 'admin') => void

  // Public page
  currentPage: PublicPage
  setCurrentPage: (page: PublicPage) => void

  // Admin page
  currentAdminPage: AdminPage
  setCurrentAdminPage: (page: AdminPage) => void

  // Language
  locale: Locale
  setLocale: (locale: Locale) => void

  // Mobile menu
  mobileMenuOpen: boolean
  setMobileMenuOpen: (open: boolean) => void

  // AI Chat
  aiChatOpen: boolean
  setAiChatOpen: (open: boolean) => void

  // Auth
  isAuthenticated: boolean
  userRole: UserRole
  userId: string | null
  userName: string | null
  userEmail: string | null
  setIsAuthenticated: (val: boolean) => void
  setUserRole: (role: UserRole) => void
  setUserId: (id: string | null) => void
  setUserName: (name: string | null) => void
  setUserEmail: (email: string | null) => void

  // Permissions
  canView: (section: AdminSection) => boolean
  canEdit: (section: AdminSection) => boolean
  canDelete: (section: AdminSection) => boolean
}

export const useAppStore = create<AppState>((set, get) => ({
  mode: 'public',
  setMode: (mode) => set({ mode }),

  currentPage: 'home',
  setCurrentPage: (page) => set({ currentPage: page }),

  currentAdminPage: 'dashboard',
  setCurrentAdminPage: (page) => set({ currentAdminPage: page }),

  locale: 'ru',
  setLocale: (locale) => set({ locale }),

  mobileMenuOpen: false,
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

  aiChatOpen: false,
  setAiChatOpen: (open) => set({ aiChatOpen: open }),

  isAuthenticated: false,
  userRole: 'volunteer',
  userId: null,
  userName: null,
  userEmail: null,
  setIsAuthenticated: (val) => set({ isAuthenticated: val }),
  setUserRole: (role) => set({ userRole: role }),
  setUserId: (id) => set({ userId: id }),
  setUserName: (name) => set({ userName: name }),
  setUserEmail: (email) => set({ userEmail: email }),

  // Permission checks using DEFAULT_PERMISSIONS
  canView: (section: AdminSection) => {
    const role = get().userRole
    const perms = DEFAULT_PERMISSIONS[role]
    if (!perms || !perms[section]) return false
    return perms[section].can_view
  },
  canEdit: (section: AdminSection) => {
    const role = get().userRole
    const perms = DEFAULT_PERMISSIONS[role]
    if (!perms || !perms[section]) return false
    return perms[section].can_edit
  },
  canDelete: (section: AdminSection) => {
    const role = get().userRole
    const perms = DEFAULT_PERMISSIONS[role]
    if (!perms || !perms[section]) return false
    return perms[section].can_delete
  },
}))
