'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Globe, Sparkles, LogIn } from 'lucide-react'
import { useAppStore, type PublicPage } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Button } from '@/components/ui/button'

const navItems: { key: PublicPage; icon: string }[] = [
  { key: 'home', icon: '🏠' },
  { key: 'about', icon: 'ℹ️' },
  { key: 'programs', icon: '📚' },
  { key: 'events', icon: '📅' },
  { key: 'news', icon: '📰' },
  { key: 'projects', icon: '🚀' },
  { key: 'opportunities', icon: '💡' },
  { key: 'gallery', icon: '📸' },
  { key: 'contact', icon: '📞' },
]

export function Header() {
  const { currentPage, setCurrentPage, mobileMenuOpen, setMobileMenuOpen } = useAppStore()
  const { t, locale, toggleLocale } = useTranslation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // When not scrolled and on home page (dark hero background), use light text
  // When scrolled (white bg) or on light pages, use dark text
  const isDarkMode = !scrolled && currentPage === 'home'

  const handleNavClick = (page: PublicPage) => {
    setCurrentPage(page)
    setMobileMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-white/80 dark:bg-youth-dark/80 backdrop-blur-xl shadow-lg shadow-youth/5 border-b border-youth/10'
            : isDarkMode
              ? 'bg-transparent'
              : 'bg-white/80 dark:bg-youth-dark/80 backdrop-blur-xl shadow-sm border-b border-youth/5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Logo */}
            <motion.button
              onClick={() => handleNavClick('home')}
              className="flex items-center gap-2 sm:gap-3 group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-youth to-youth-accent flex items-center justify-center shadow-lg shadow-youth/25 group-hover:shadow-youth/40 transition-shadow">
                <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                <div className="absolute inset-0 rounded-xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex flex-col">
                <span className={`font-bold text-sm sm:text-base leading-tight ${
                  isDarkMode
                    ? 'text-white'
                    : 'gradient-text'
                }`}>
                  {locale === 'ru' ? 'Молодёжный центр' : 'Youth Center'}
                </span>
                <span className={`text-[10px] sm:text-xs font-medium -mt-0.5 ${
                  isDarkMode
                    ? 'text-white/60'
                    : 'text-muted-foreground'
                }`}>
                  {locale === 'ru' ? 'Дербент' : 'Derbent'}
                </span>
              </div>
            </motion.button>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <motion.button
                  key={item.key}
                  onClick={() => handleNavClick(item.key)}
                  className={`relative px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    currentPage === item.key
                      ? isDarkMode ? 'text-youth-accent' : 'text-youth'
                      : isDarkMode
                        ? 'text-white/70 hover:text-white hover:bg-white/10'
                        : 'text-foreground/70 hover:text-youth hover:bg-youth/5'
                  }`}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {t.nav[item.key as keyof typeof t.nav]}
                  {currentPage === item.key && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-youth to-youth-accent rounded-full"
                      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                    />
                  )}
                </motion.button>
              ))}
            </nav>

            {/* Right side buttons */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Language toggle */}
              <motion.button
                onClick={toggleLocale}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg border transition-colors text-sm font-medium ${
                  isDarkMode
                    ? 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
                    : 'bg-youth/5 hover:bg-youth/10 border-youth/10'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Globe className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isDarkMode ? 'text-youth-accent' : 'text-youth'}`} />
                <span className="text-xs sm:text-sm">{locale === 'ru' ? 'EN' : 'RU'}</span>
              </motion.button>

              {/* Login/Admin button */}
              <motion.button
                onClick={() => {
                  const { isAuthenticated, mode } = useAppStore.getState()
                  if (isAuthenticated) {
                    useAppStore.getState().setMode('admin')
                  } else {
                    handleNavClick('auth')
                  }
                }}
                className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg border transition-colors text-sm font-medium ${
                  isDarkMode
                    ? 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
                    : 'bg-youth/5 hover:bg-youth/10 border-youth/10'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <LogIn className={`w-3.5 h-3.5 ${isDarkMode ? 'text-youth-accent' : 'text-youth-accent'}`} />
                <span className="text-xs sm:text-sm">{useAppStore.getState().isAuthenticated ? (locale === 'ru' ? 'Админ' : 'Admin') : t.nav.login}</span>
              </motion.button>

              {/* Mobile menu button */}
              <motion.button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className={`lg:hidden flex items-center justify-center w-10 h-10 rounded-lg border transition-colors ${
                  isDarkMode
                    ? 'bg-white/10 hover:bg-white/15 border-white/20'
                    : 'bg-youth/5 hover:bg-youth/10 border-youth/10'
                }`}
                whileTap={{ scale: 0.9 }}
              >
                {mobileMenuOpen ? (
                  <X className={`w-5 h-5 ${isDarkMode ? 'text-white' : 'text-youth'}`} />
                ) : (
                  <Menu className={`w-5 h-5 ${isDarkMode ? 'text-white' : 'text-youth'}`} />
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 w-72 bg-white/95 dark:bg-youth-dark/95 backdrop-blur-xl shadow-2xl z-50 lg:hidden"
            >
              <div className="p-6 pt-20 flex flex-col gap-2">
                {navItems.map((item, i) => (
                  <motion.button
                    key={item.key}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    onClick={() => handleNavClick(item.key)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium transition-colors ${
                      currentPage === item.key
                        ? 'bg-youth/10 text-youth shadow-sm'
                        : 'text-foreground/70 hover:bg-youth/5 hover:text-youth'
                    }`}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{t.nav[item.key as keyof typeof t.nav]}</span>
                  </motion.button>
                ))}

                <div className="mt-4 pt-4 border-t border-youth/10">
                  <motion.button
                    onClick={() => {
                      const { isAuthenticated } = useAppStore.getState()
                      if (isAuthenticated) {
                        useAppStore.getState().setMode('admin')
                        setMobileMenuOpen(false)
                      } else {
                        handleNavClick('auth')
                      }
                    }}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-left font-medium text-youth hover:bg-youth/10 w-full transition-colors"
                  >
                    <LogIn className="w-5 h-5" />
                    <span>{useAppStore.getState().isAuthenticated ? (locale === 'ru' ? 'Админ панель' : 'Admin Panel') : t.nav.login}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
