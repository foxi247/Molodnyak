export type UserRole = 'super_admin' | 'admin' | 'editor' | 'volunteer'

export interface Profile {
  id: string
  email: string
  name: string
  role: UserRole
  phone?: string
  avatar_url?: string
  bio?: string
  is_active: boolean
  created_at: string
  updated_at: string
  last_login_at?: string
}

export interface Task {
  id: string
  title: string
  description: string
  created_by: string
  assigned_to?: string
  status: 'pending' | 'in_progress' | 'submitted' | 'approved' | 'rejected'
  priority: 'low' | 'medium' | 'high'
  photo_url?: string
  submission_notes?: string
  submitted_at?: string
  reviewed_at?: string
  reviewed_by?: string
  created_at: string
  updated_at: string
  // Joined
  creator?: Profile
  assignee?: Profile
  reviewer?: Profile
}

export interface Achievement {
  id: string
  user_id: string
  task_id?: string
  title: string
  description: string
  badge_icon?: string
  points: number
  created_at: string
}

export interface News {
  id: string
  title: string
  title_en?: string
  content: string
  content_en?: string
  excerpt?: string
  excerpt_en?: string
  image_url?: string
  category?: string
  is_published: boolean
  seo_title?: string
  seo_description?: string
  seo_keywords?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface Event {
  id: string
  title: string
  title_en?: string
  description: string
  description_en?: string
  image_url?: string
  date: string
  time?: string
  location?: string
  location_en?: string
  category?: string
  is_published: boolean
  max_participants?: number
  current_participants: number
  seo_title?: string
  seo_description?: string
  seo_keywords?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface Program {
  id: string
  title: string
  title_en?: string
  description: string
  description_en?: string
  image_url?: string
  icon?: string
  category?: string
  is_active: boolean
  sort_order: number
  seo_title?: string
  seo_description?: string
  seo_keywords?: string
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  title: string
  title_en?: string
  description: string
  description_en?: string
  image_url?: string
  status: 'planning' | 'active' | 'completed' | 'on_hold'
  start_date?: string
  end_date?: string
  is_published: boolean
  seo_title?: string
  seo_description?: string
  seo_keywords?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface Opportunity {
  id: string
  title: string
  title_en?: string
  description: string
  description_en?: string
  type: 'grant' | 'internship' | 'job' | 'competition' | 'volunteer' | 'other'
  deadline?: string
  url?: string
  is_active: boolean
  seo_title?: string
  seo_description?: string
  seo_keywords?: string
  created_at: string
  updated_at: string
}

export interface GalleryItem {
  id: string
  title: string
  title_en?: string
  image_url: string
  category?: string
  event_id?: string
  sort_order: number
  created_at: string
}

export interface FaqItem {
  id: string
  question: string
  question_en?: string
  answer: string
  answer_en?: string
  category?: string
  sort_order: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface TeamMember {
  id: string
  name: string
  name_en?: string
  role: string
  role_en?: string
  bio?: string
  bio_en?: string
  photo_url?: string
  email?: string
  phone?: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface Partner {
  id: string
  name: string
  name_en?: string
  logo_url?: string
  website?: string
  description?: string
  description_en?: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface Document {
  id: string
  title: string
  title_en?: string
  file_url: string
  file_type?: string
  file_size?: number
  category?: string
  is_public: boolean
  created_by: string
  created_at: string
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  phone?: string
  subject?: string
  message: string
  status: 'new' | 'read' | 'replied' | 'closed'
  replied_at?: string
  created_at: string
}

export interface CrmLead {
  id: string
  name: string
  email?: string
  phone?: string
  source: 'website' | 'telegram' | 'instagram' | 'referral' | 'event' | 'other'
  status: 'new' | 'contacted' | 'qualified' | 'proposal' | 'converted' | 'lost'
  notes?: string
  assigned_to?: string
  created_at: string
  updated_at: string
}

export interface Application {
  id: string
  name: string
  email: string
  phone?: string
  program?: string
  message?: string
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
  updated_at: string
}

export interface SiteSetting {
  id: string
  key: string
  value: string
  category: string
  created_at: string
  updated_at: string
}

export interface PageSeo {
  id: string
  page_slug: string
  seo_title: string
  seo_description: string
  seo_keywords: string
  og_image_url?: string
  created_at: string
  updated_at: string
}

// Role permissions configuration
export interface RolePermission {
  id: string
  role: UserRole
  section: string
  can_view: boolean
  can_edit: boolean
  can_delete: boolean
}

// Admin nav sections that can be permission-controlled
export const ADMIN_SECTIONS = [
  'dashboard',
  'cms-pages',
  'cms-news',
  'cms-events',
  'cms-projects',
  'cms-opportunities',
  'cms-gallery',
  'cms-faq',
  'cms-team',
  'cms-partners',
  'cms-documents',
  'crm-leads',
  'crm-contacts',
  'crm-applications',
  'crm-pipeline',
  'users',
  'tasks',
  'ai-config',
  'ai-admin-assistant',
  'social',
  'settings',
  'site-builder',
] as const

export type AdminSection = typeof ADMIN_SECTIONS[number]

// Default permissions per role
export const DEFAULT_PERMISSIONS: Record<UserRole, Record<string, { can_view: boolean; can_edit: boolean; can_delete: boolean }>> = {
  super_admin: Object.fromEntries(
    ADMIN_SECTIONS.map(s => [s, { can_view: true, can_edit: true, can_delete: true }])
  ),
  admin: Object.fromEntries(
    ADMIN_SECTIONS.map(s => [s, { can_view: true, can_edit: true, can_delete: true }])
  ),
  editor: Object.fromEntries(
    ADMIN_SECTIONS.map(s => [
      s,
      ['dashboard', 'cms-pages', 'cms-news', 'cms-events', 'cms-projects', 'cms-opportunities', 'cms-gallery', 'cms-faq', 'cms-team', 'cms-partners', 'cms-documents', 'tasks'].includes(s)
        ? { can_view: true, can_edit: true, can_delete: false }
        : { can_view: s === 'dashboard', can_edit: false, can_delete: false }
    ])
  ),
  volunteer: Object.fromEntries(
    ADMIN_SECTIONS.map(s => [
      s,
      s === 'dashboard' || s === 'tasks'
        ? { can_view: true, can_edit: false, can_delete: false }
        : { can_view: false, can_edit: false, can_delete: false }
    ])
  ),
}
