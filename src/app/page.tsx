'use client'

import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '@/store/use-store'
import { Header } from '@/components/public/header'
import { Footer } from '@/components/public/footer'
import { HeroSection } from '@/components/public/hero-section'
import { ProgramsSection } from '@/components/public/programs-section'
import { EventsSection } from '@/components/public/events-section'
import { NewsSection } from '@/components/public/news-section'
import { OpportunitiesSection } from '@/components/public/opportunities-section'
import { CtaSection } from '@/components/public/cta-section'
import { AboutPage } from '@/components/public/about-page'
import { ProgramsPage } from '@/components/public/programs-page'
import { EventsPage } from '@/components/public/events-page'
import { NewsPage } from '@/components/public/news-page'
import { ProjectsPage } from '@/components/public/projects-page'
import { OpportunitiesPage } from '@/components/public/opportunities-page'
import { GalleryPage } from '@/components/public/gallery-page'
import { ContactPage } from '@/components/public/contact-page'
import { AiChatWidget } from '@/components/public/ai-chat-widget'
import { AuthPage } from '@/components/public/auth-page'
import { AdminLayout } from '@/components/admin/admin-layout'

function HomePage() {
  return (
    <div>
      <HeroSection />
      <ProgramsSection />
      <EventsSection />
      <NewsSection />
      <OpportunitiesSection />
      <CtaSection />
    </div>
  )
}

function PublicContent() {
  const { currentPage } = useAppStore()

  const pageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />
      case 'about':
        return <AboutPage />
      case 'programs':
        return <ProgramsPage />
      case 'events':
        return <EventsPage />
      case 'news':
        return <NewsPage />
      case 'projects':
        return <ProjectsPage />
      case 'opportunities':
        return <OpportunitiesPage />
      case 'gallery':
        return <GalleryPage />
      case 'contact':
        return <ContactPage />
      case 'auth':
        return <AuthPage />
      default:
        return <HomePage />
    }
  }

  // Auth page is full-screen with its own background, no header/footer
  if (currentPage === 'auth') {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="auth"
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <AuthPage />
        </motion.div>
      </AnimatePresence>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <AiChatWidget />
    </div>
  )
}

function PageContent() {
  const { mode, setIsAuthenticated, setUserRole, setUserId, setUserName, setUserEmail } = useAppStore()

  // Check auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me')
        if (res.ok) {
          const data = await res.json()
          if (data.data) {
            setIsAuthenticated(true)
            setUserRole(data.data.role)
            setUserId(data.data.id)
            setUserName(data.data.name)
            setUserEmail(data.data.email)
          }
        }
      } catch {
        // Not authenticated
      }
    }
    checkAuth()
  }, [setIsAuthenticated, setUserRole, setUserId, setUserName, setUserEmail])

  if (mode === 'admin') {
    return <AdminLayout />
  }

  return <PublicContent />
}

export default function Home() {
  return <PageContent />
}
