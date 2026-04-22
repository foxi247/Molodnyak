'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore, type AdminPage } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import {
  LayoutDashboard,
  FileText,
  Newspaper,
  Calendar,
  FolderKanban,
  Target,
  Image,
  HelpCircle,
  Users,
  Handshake,
  File,
  UserCheck,
  MessageSquare,
  ClipboardList,
  GitBranch,
  Shield,
  Brain,
  Bot,
  Share2,
  Settings,
  Layout,
  Search,
  Bell,
  Globe,
  ArrowLeft,
  ChevronLeft,
  Menu,
  Sparkles,
  LogOut,
  CheckSquare,
} from 'lucide-react'

// Import all admin page components
import { DashboardPage } from '@/components/admin/dashboard'
import { CmsPagesPage } from '@/components/admin/cms-pages'
import { CmsNewsPage } from '@/components/admin/cms-news'
import { CmsEventsPage } from '@/components/admin/cms-events'
import { CmsProjectsPage } from '@/components/admin/cms-projects'
import { CmsOpportunitiesPage } from '@/components/admin/cms-opportunities'
import { CmsGalleryPage } from '@/components/admin/cms-gallery'
import { CmsFaqPage } from '@/components/admin/cms-faq'
import { CmsTeamPage } from '@/components/admin/cms-team'
import { CmsPartnersPage } from '@/components/admin/cms-partners'
import { CmsDocumentsPage } from '@/components/admin/cms-documents'
import { CrmLeadsPage } from '@/components/admin/crm-leads'
import { CrmContactsPage } from '@/components/admin/crm-contacts'
import { CrmApplicationsPage } from '@/components/admin/crm-applications'
import { UsersPage } from '@/components/admin/users'
import { TasksPage } from '@/components/admin/tasks'
import { AiConfigPage } from '@/components/admin/ai-config'
import { AiAdminAssistantPage } from '@/components/admin/ai-admin-assistant'
import { SocialPage } from '@/components/admin/social'
import { SettingsPage } from '@/components/admin/settings'
import { SiteBuilderPage } from '@/components/admin/site-builder'

// ============================================
// NAV CONFIGURATION
// ============================================

interface NavItem {
  id: AdminPage
  icon: React.ElementType
  labelRu: string
  labelEn: string
  requiredRole?: string[] // minimum role required to see this item
}

interface NavGroup {
  titleRu: string
  titleEn: string
  items: NavItem[]
}

const navGroups: NavGroup[] = [
  {
    titleRu: 'ОБЗОР',
    titleEn: 'OVERVIEW',
    items: [
      { id: 'dashboard', icon: LayoutDashboard, labelRu: 'Дашборд', labelEn: 'Dashboard' },
    ],
  },
  {
    titleRu: 'CMS',
    titleEn: 'CMS',
    items: [
      { id: 'cms-pages', icon: FileText, labelRu: 'Страницы', labelEn: 'Pages', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-news', icon: Newspaper, labelRu: 'Новости', labelEn: 'News', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-events', icon: Calendar, labelRu: 'Мероприятия', labelEn: 'Events', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-projects', icon: FolderKanban, labelRu: 'Проекты', labelEn: 'Projects', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-opportunities', icon: Target, labelRu: 'Возможности', labelEn: 'Opportunities', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-gallery', icon: Image, labelRu: 'Галерея', labelEn: 'Gallery', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-faq', icon: HelpCircle, labelRu: 'FAQ', labelEn: 'FAQ', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-team', icon: Users, labelRu: 'Команда', labelEn: 'Team', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-partners', icon: Handshake, labelRu: 'Партнёры', labelEn: 'Partners', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'cms-documents', icon: File, labelRu: 'Документы', labelEn: 'Documents', requiredRole: ['super_admin', 'admin', 'editor'] },
    ],
  },
  {
    titleRu: 'CRM',
    titleEn: 'CRM',
    items: [
      { id: 'crm-leads', icon: UserCheck, labelRu: 'Лиды', labelEn: 'Leads', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'crm-contacts', icon: MessageSquare, labelRu: 'Контакты', labelEn: 'Contacts', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'crm-applications', icon: ClipboardList, labelRu: 'Заявки', labelEn: 'Applications', requiredRole: ['super_admin', 'admin', 'editor'] },
      { id: 'crm-pipeline', icon: GitBranch, labelRu: 'Воронка', labelEn: 'Pipeline', requiredRole: ['super_admin', 'admin', 'editor'] },
    ],
  },
  {
    titleRu: 'ЗАДАЧИ',
    titleEn: 'TASKS',
    items: [
      { id: 'tasks', icon: CheckSquare, labelRu: 'Задачи и достижения', labelEn: 'Tasks & Achievements' },
    ],
  },
  {
    titleRu: 'ПОЛЬЗОВАТЕЛИ',
    titleEn: 'USERS',
    items: [
      { id: 'users', icon: Shield, labelRu: 'Пользователи и роли', labelEn: 'Users & Roles', requiredRole: ['super_admin', 'admin'] },
    ],
  },
  {
    titleRu: 'ИИ',
    titleEn: 'AI',
    items: [
      { id: 'ai-config', icon: Brain, labelRu: 'Конфигурация', labelEn: 'Configuration', requiredRole: ['super_admin', 'admin'] },
      { id: 'ai-admin-assistant', icon: Bot, labelRu: 'ИИ-ассистент', labelEn: 'Admin Assistant', requiredRole: ['super_admin', 'admin'] },
    ],
  },
  {
    titleRu: 'ИНТЕГРАЦИИ',
    titleEn: 'INTEGRATIONS',
    items: [
      { id: 'social', icon: Share2, labelRu: 'Соц. сети', labelEn: 'Social', requiredRole: ['super_admin', 'admin'] },
    ],
  },
  {
    titleRu: 'НАСТРОЙКИ',
    titleEn: 'SETTINGS',
    items: [
      { id: 'settings', icon: Settings, labelRu: 'Настройки', labelEn: 'Settings', requiredRole: ['super_admin', 'admin'] },
      { id: 'site-builder', icon: Layout, labelRu: 'Конструктор сайта', labelEn: 'Site Builder', requiredRole: ['super_admin', 'admin'] },
    ],
  },
]

// ============================================
// CONTENT RENDERER
// ============================================

function AdminContent({ page }: { page: AdminPage }) {
  switch (page) {
    case 'dashboard':
      return <DashboardPage />
    case 'cms-pages':
      return <CmsPagesPage />
    case 'cms-news':
      return <CmsNewsPage />
    case 'cms-events':
      return <CmsEventsPage />
    case 'cms-projects':
      return <CmsProjectsPage />
    case 'cms-opportunities':
      return <CmsOpportunitiesPage />
    case 'cms-gallery':
      return <CmsGalleryPage />
    case 'cms-faq':
      return <CmsFaqPage />
    case 'cms-team':
      return <CmsTeamPage />
    case 'cms-partners':
      return <CmsPartnersPage />
    case 'cms-documents':
      return <CmsDocumentsPage />
    case 'crm-leads':
      return <CrmLeadsPage />
    case 'crm-contacts':
      return <CrmContactsPage />
    case 'crm-applications':
      return <CrmApplicationsPage />
    case 'crm-pipeline':
      return <CrmLeadsPage />
    case 'users':
      return <UsersPage />
    case 'tasks':
      return <TasksPage />
    case 'ai-config':
      return <AiConfigPage />
    case 'ai-admin-assistant':
      return <AiAdminAssistantPage />
    case 'social':
      return <SocialPage />
    case 'settings':
      return <SettingsPage />
    case 'site-builder':
      return <SiteBuilderPage />
    default:
      return <DashboardPage />
  }
}

// ============================================
// ROLE BADGE CONFIG
// ============================================
const roleBadgeConfig: Record<string, { labelRu: string; labelEn: string; color: string }> = {
  super_admin: { labelRu: 'Суперадмин', labelEn: 'Super Admin', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  admin: { labelRu: 'Админ', labelEn: 'Admin', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  editor: { labelRu: 'Редактор', labelEn: 'Editor', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  volunteer: { labelRu: 'Волонтёр', labelEn: 'Volunteer', color: 'bg-green-500/10 text-green-400 border-green-500/20' },
}

// ============================================
// SIDEBAR COMPONENT
// ============================================

function AdminSidebar({
  collapsed,
  onToggle,
  onNavigate,
}: {
  collapsed: boolean
  onToggle: () => void
  onNavigate?: () => void
}) {
  const { currentAdminPage, setCurrentAdminPage, userRole, userName } = useAppStore()
  const { locale } = useTranslation()

  const handleNav = (page: AdminPage) => {
    setCurrentAdminPage(page)
    onNavigate?.()
  }

  // Filter nav items based on user role
  const filteredNavGroups = navGroups.map(group => ({
    ...group,
    items: group.items.filter(item => {
      if (!item.requiredRole) return true
      return item.requiredRole.includes(userRole)
    }),
  })).filter(group => group.items.length > 0)

  const roleBadge = roleBadgeConfig[userRole]

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 72 : 280 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 z-40 h-screen flex flex-col border-r border-white/5 bg-[oklch(0.12_0.03_280)]"
    >
      {/* Logo area */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-white/5 shrink-0">
        <div className="w-9 h-9 rounded-lg bg-youth flex items-center justify-center shrink-0 shadow-lg shadow-youth/20">
          <Sparkles className="w-4 h-4 text-youth-foreground" />
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden whitespace-nowrap"
            >
              <p className="text-sm font-semibold text-white">
                {locale === 'ru' ? 'МЦ Дербент' : 'YC Derbent'}
              </p>
              <p className="text-[10px] text-white/40">
                {locale === 'ru' ? 'Панель управления' : 'Admin Panel'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto text-white/40 hover:text-white hover:bg-white/5 shrink-0 h-8 w-8"
          onClick={onToggle}
        >
          <ChevronLeft className={cn('w-4 h-4 transition-transform duration-200', collapsed && 'rotate-180')} />
        </Button>
      </div>

      {/* Navigation - scrollable */}
      <div className="flex-1 overflow-y-auto admin-sidebar py-2">
        <nav className="py-1 px-2">
          {filteredNavGroups.map((group) => (
            <div key={group.titleEn} className="mb-3">
              <AnimatePresence>
                {!collapsed && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="px-3 mb-1 text-[10px] font-bold uppercase tracking-[0.12em] text-white/25"
                  >
                    {locale === 'ru' ? group.titleRu : group.titleEn}
                  </motion.p>
                )}
              </AnimatePresence>
              {collapsed && <Separator className="my-2 bg-white/5" />}
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = currentAdminPage === item.id
                  const Icon = item.icon
                  const button = (
                    <button
                      key={item.id}
                      onClick={() => handleNav(item.id)}
                      className={cn(
                        'w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition-all duration-150 relative',
                        collapsed && 'justify-center px-0',
                        isActive
                          ? 'bg-white/[0.08] text-youth font-medium border-l-[3px] border-youth pl-[calc(0.75rem-3px)]'
                          : 'text-white/55 hover:bg-white/[0.04] hover:text-white/80 border-l-[3px] border-transparent'
                      )}
                    >
                      <Icon className={cn('w-[18px] h-[18px] shrink-0', isActive ? 'text-youth' : 'text-white/40')} />
                      <AnimatePresence>
                        {!collapsed && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="truncate"
                          >
                            {locale === 'ru' ? item.labelRu : item.labelEn}
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                  )

                  if (collapsed) {
                    return (
                      <TooltipProvider key={item.id} delayDuration={0}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            {button}
                          </TooltipTrigger>
                          <TooltipContent side="right" className="bg-[oklch(0.18_0.03_280)] text-white border-white/10">
                            <p className="text-xs">{locale === 'ru' ? item.labelRu : item.labelEn}</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    )
                  }

                  return button
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* User info + Actions */}
      <div className="border-t border-white/5 p-3 shrink-0 space-y-1">
        {/* User info */}
        {!collapsed && (
          <div className="flex items-center gap-2 px-3 py-2 mb-1">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-youth/10 text-youth text-[10px] font-semibold">
                {userName ? userName.slice(0, 2).toUpperCase() : 'U'}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white/80 truncate">{userName || 'User'}</p>
              {roleBadge && (
                <Badge className={cn('text-[9px] px-1.5 py-0 h-4 border', roleBadge.color)} variant="outline">
                  {locale === 'ru' ? roleBadge.labelRu : roleBadge.labelEn}
                </Badge>
              )}
            </div>
          </div>
        )}

        <button
          onClick={() => {
            useAppStore.getState().setMode('public')
            onNavigate?.()
          }}
          className={cn(
            'w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-white/45 hover:text-white hover:bg-white/[0.06] transition-all duration-150',
            collapsed && 'justify-center px-0'
          )}
        >
          <ArrowLeft className="w-[18px] h-[18px] shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {locale === 'ru' ? 'На сайт' : 'Back to Site'}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
        <button
          onClick={async () => {
            try { await fetch('/api/auth/me', { method: 'DELETE' }) } catch {}
            useAppStore.getState().setIsAuthenticated(false)
            useAppStore.getState().setUserRole('volunteer')
            useAppStore.getState().setUserId(null)
            useAppStore.getState().setUserName(null)
            useAppStore.getState().setUserEmail(null)
            useAppStore.getState().setMode('public')
            onNavigate?.()
          }}
          className={cn(
            'w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] text-red-400/70 hover:text-red-400 hover:bg-red-500/[0.06] transition-all duration-150',
            collapsed && 'justify-center px-0'
          )}
        >
          <LogOut className="w-[18px] h-[18px] shrink-0" />
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                {locale === 'ru' ? 'Выход' : 'Logout'}
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  )
}

// ============================================
// HEADER COMPONENT
// ============================================

function AdminHeader({
  sidebarCollapsed,
  onMobileMenuToggle,
}: {
  sidebarCollapsed: boolean
  onMobileMenuToggle: () => void
}) {
  const { currentAdminPage, setMode, locale, setLocale } = useAppStore()

  const getPageLabel = () => {
    const page = navGroups
      .flatMap((g) => g.items)
      .find((i) => i.id === currentAdminPage)
    return page ? (locale === 'ru' ? page.labelRu : page.labelEn) : ''
  }

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-border bg-background/80 backdrop-blur-xl flex items-center gap-4 px-4 lg:px-6">
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden shrink-0"
        onClick={onMobileMenuToggle}
      >
        <Menu className="w-5 h-5" />
      </Button>

      <div className="flex items-center gap-2 text-sm min-w-0">
        <span className="text-muted-foreground truncate">
          {locale === 'ru' ? 'Панель управления' : 'Admin Panel'}
        </span>
        <span className="text-muted-foreground/50">/</span>
        <span className="font-medium truncate">{getPageLabel()}</span>
      </div>

      <div className="flex-1" />

      <div className="hidden md:flex items-center relative max-w-xs w-full">
        <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder={locale === 'ru' ? 'Поиск...' : 'Search...'}
          className="pl-9 h-9 bg-muted/50 border-0 focus-visible:ring-1 focus-visible:ring-youth/30"
        />
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={() => setLocale(locale === 'ru' ? 'en' : 'ru')}
        className="gap-1.5 text-xs shrink-0"
      >
        <Globe className="w-4 h-4" />
        <span className="hidden sm:inline">{locale === 'ru' ? 'EN' : 'RU'}</span>
      </Button>

      <Button variant="ghost" size="icon" className="relative shrink-0">
        <Bell className="w-4 h-4" />
        <Badge className="absolute -top-0.5 -right-0.5 h-4 w-4 p-0 flex items-center justify-center text-[10px] bg-youth text-youth-foreground border-0">
          3
        </Badge>
      </Button>

      <Button
        variant="outline"
        size="sm"
        onClick={() => setMode('public')}
        className="hidden lg:flex gap-2 shrink-0"
      >
        <ArrowLeft className="w-3 h-3" />
        {locale === 'ru' ? 'На сайт' : 'Back to Site'}
      </Button>
    </header>
  )
}

// ============================================
// MAIN ADMIN LAYOUT
// ============================================

export function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sidebarWidth, setSidebarWidth] = useState(280)
  const { currentAdminPage } = useAppStore()

  // Track sidebar width for content margin
  useEffect(() => {
    const updateWidth = () => {
      if (window.innerWidth >= 1024) {
        setSidebarWidth(sidebarCollapsed ? 72 : 280)
      } else {
        setSidebarWidth(0)
      }
    }
    updateWidth()
    window.addEventListener('resize', updateWidth)
    return () => window.removeEventListener('resize', updateWidth)
  }, [sidebarCollapsed])

  return (
    <div className="min-h-screen bg-background">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <AdminSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
        />
      </div>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="fixed left-0 top-0 z-50 lg:hidden"
            >
              <AdminSidebar
                collapsed={false}
                onToggle={() => setMobileMenuOpen(false)}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div
        className="transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
        style={{ marginLeft: sidebarWidth }}
      >
        <AdminHeader
          sidebarCollapsed={sidebarCollapsed}
          onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
        />
        <main className="p-4 lg:p-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentAdminPage}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              <AdminContent page={currentAdminPage} />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
