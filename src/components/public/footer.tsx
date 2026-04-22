'use client'

import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Send, Sparkles } from 'lucide-react'
import { useAppStore, type PublicPage } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useState } from 'react'

const quickLinks: { key: PublicPage; label: string }[] = [
  { key: 'about', label: 'about' },
  { key: 'programs', label: 'programs' },
  { key: 'events', label: 'events' },
  { key: 'news', label: 'news' },
  { key: 'projects', label: 'projects' },
  { key: 'opportunities', label: 'opportunities' },
  { key: 'gallery', label: 'gallery' },
  { key: 'contact', label: 'contact' },
]

export function Footer() {
  const { setCurrentPage } = useAppStore()
  const { t, locale } = useTranslation()
  const [email, setEmail] = useState('')

  const handleNavClick = (page: PublicPage) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="relative bg-youth-dark text-white overflow-hidden">
      {/* Decorative top border - bright and visible */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-youth-accent via-youth to-youth-accent" />

      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-youth-accent/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 rounded-full bg-youth/10 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 mb-12">
          {/* Brand & Description */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex items-center gap-3 mb-4"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-youth to-youth-accent flex items-center justify-center shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-bold text-sm bg-gradient-to-r from-white/90 via-purple-200 to-youth-accent/80 bg-clip-text text-transparent">
                  {locale === 'ru' ? 'Молодёжный центр' : 'Youth Center'}
                </div>
                <div className="text-xs text-youth-accent">{locale === 'ru' ? 'Дербент' : 'Derbent'}</div>
              </div>
            </motion.div>
            <p className="text-sm text-white/60 leading-relaxed">
              {t.footer.description}
            </p>
          </div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h4 className="font-semibold text-sm mb-4 text-white">{t.footer.quickLinks}</h4>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.key}>
                  <button
                    onClick={() => handleNavClick(link.key)}
                    className="text-sm text-white/50 hover:text-youth-accent transition-colors"
                  >
                    {t.nav[link.label as keyof typeof t.nav]}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contacts */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="font-semibold text-sm mb-4 text-white">{t.footer.contacts}</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-youth-accent mt-0.5 shrink-0" />
                <span className="text-sm text-white/60">
                  {locale === 'ru' ? 'г. Дербент, ул. Ленина, 15' : 'Derbent, 15 Lenin St.'}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-youth-accent shrink-0" />
                <span className="text-sm text-white/60">+7 (87240) 4-55-66</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-youth-accent shrink-0" />
                <span className="text-sm text-white/60">info@youthcenter-derbent.ru</span>
              </li>
            </ul>

            {/* Social Links */}
            <h4 className="font-semibold text-sm mb-3 mt-6 text-white">{t.footer.social}</h4>
            <div className="flex gap-3">
              <a
                href="https://t.me/youthderbent"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-youth-accent/20 border border-white/10 hover:border-youth-accent/30 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 text-white/60 hover:text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.479.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
              </a>
              <a
                href="https://instagram.com/youthderbent"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-youth-accent/20 border border-white/10 hover:border-youth-accent/30 flex items-center justify-center transition-colors"
              >
                <svg className="w-4 h-4 text-white/60 hover:text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/>
                </svg>
              </a>
            </div>
          </motion.div>

          {/* Newsletter */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h4 className="font-semibold text-sm mb-4 text-white">
              {locale === 'ru' ? 'Подписка на новости' : 'Newsletter'}
            </h4>
            <p className="text-sm text-white/50 mb-4">
              {locale === 'ru'
                ? 'Будьте в курсе событий и возможностей'
                : 'Stay updated with events and opportunities'}
            </p>
            <div className="flex gap-2">
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-white/5 border-white/10 text-white placeholder:text-white/30 focus:border-youth-accent/50 h-9 text-sm"
              />
              <Button
                size="sm"
                className="bg-youth-accent hover:bg-youth-accent/80 text-white shrink-0 px-3"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} {locale === 'ru' ? 'Молодёжный центр Дербента' : 'Youth Center of Derbent'}. {t.footer.rights}.
          </p>
          <div className="flex gap-4">
            <button className="text-xs text-white/40 hover:text-white/60 transition-colors">
              {t.footer.privacy}
            </button>
            <button className="text-xs text-white/40 hover:text-white/60 transition-colors">
              {t.footer.terms}
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
