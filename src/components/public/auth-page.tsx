'use client'

import { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, LogIn, Mail, Lock } from 'lucide-react'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'

// ─── Floating Shape ──────────────────────────────────────────────────
function FloatingShape({
  className,
  delay = 0,
  duration = 6,
}: {
  className: string
  delay?: number
  duration?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{
        opacity: [0, 0.6, 0.3, 0.6, 0],
        scale: [0.5, 1, 0.8, 1, 0.5],
        y: [0, -20, 0, 20, 0],
        rotate: [0, 90, 180, 270, 360],
      }}
      transition={{ duration, delay, repeat: Infinity, ease: 'easeInOut' }}
    />
  )
}

// ─── Particle Field ──────────────────────────────────────────────────
function ParticleField() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 3 + 1,
    delay: Math.random() * 5,
    duration: Math.random() * 3 + 4,
  }))

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-youth/30"
          style={{ left: `${p.x}%`, top: `${p.y}%`, width: p.size, height: p.size }}
          animate={{ opacity: [0, 0.8, 0], y: [0, -30, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  )
}

// ─── Main Auth Page (Login Only) ─────────────────────────────────────
export function AuthPage() {
  const { setIsAuthenticated, setUserRole, setMode, setCurrentPage } = useAppStore()
  const { t, locale } = useTranslation()

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  // Login form state
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')

  // ─── Login handler ─────────────────────────────────────────────
  const handleLogin = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setError(null)
      setSuccess(null)

      if (!loginEmail.trim()) {
        setError(locale === 'ru' ? 'Введите email' : 'Email is required')
        return
      }
      if (!loginPassword.trim()) {
        setError(locale === 'ru' ? 'Введите пароль' : 'Password is required')
        return
      }

      setIsLoading(true)
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: loginEmail, password: loginPassword }),
        })

        const data = await res.json()

        if (!res.ok) {
          setError(data.error || (locale === 'ru' ? 'Неверные учетные данные' : 'Invalid credentials'))
          return
        }

        setSuccess(locale === 'ru' ? 'Вход выполнен!' : 'Login successful!')

        // Update store after successful login
        setTimeout(() => {
          setIsAuthenticated(true)
          setUserRole(data.data?.user?.role || 'volunteer')
          setMode('admin')
        }, 800)
      } catch {
        setError(locale === 'ru' ? 'Ошибка сети' : 'Network error')
      } finally {
        setIsLoading(false)
      }
    },
    [loginEmail, loginPassword, locale, setIsAuthenticated, setUserRole, setMode]
  )

  // ─── Back to site ──────────────────────────────────────────────
  const handleBackToSite = useCallback(() => {
    setCurrentPage('home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [setCurrentPage])

  // ─── Animation variants ────────────────────────────────────────
  const cardVariants = {
    hidden: { opacity: 0, y: 40, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
    },
  }

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-youth-dark via-[#1a0a2e] to-[#0d0015] animate-hero-gradient" />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(139, 92, 246, 0.3) 1px, transparent 1px),
            linear-gradient(90deg, rgba(139, 92, 246, 0.3) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Radial gradient overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.55_0.2_270/0.15),transparent_70%)]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[radial-gradient(ellipse,oklch(0.65_0.22_310/0.1),transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[radial-gradient(ellipse,oklch(0.5_0.18_200/0.08),transparent_70%)]" />

      {/* Particle field */}
      <ParticleField />

      {/* Floating shapes */}
      <FloatingShape className="absolute top-[12%] left-[8%] w-20 h-20 border border-youth/20 rounded-2xl rotate-45" delay={0} duration={7} />
      <FloatingShape className="absolute top-[20%] right-[12%] w-16 h-16 border border-youth-accent/20 rounded-full" delay={1} duration={8} />
      <FloatingShape className="absolute bottom-[25%] left-[18%] w-12 h-12 border border-cyan-500/20 rotate-12" delay={2} duration={6} />
      <FloatingShape className="absolute top-[55%] right-[8%] w-24 h-24 border border-youth/10 rounded-3xl -rotate-12" delay={3} duration={9} />

      {/* Main card content */}
      <motion.div
        variants={cardVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 w-full max-w-md mx-4"
      >
        {/* Logo + Back */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex items-center justify-between mb-6"
        >
          <button
            onClick={handleBackToSite}
            className="flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors group"
          >
            <span className="group-hover:-translate-x-1 transition-transform">&larr;</span>
            <span>{locale === 'ru' ? 'На сайт' : 'Back to Site'}</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-youth to-youth-accent flex items-center justify-center shadow-lg shadow-youth/25">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold text-white/80">
              {locale === 'ru' ? 'Молодёжный центр' : 'Youth Center'}
            </span>
          </div>
        </motion.div>

        {/* Glass card */}
        <Card className="bg-white/[0.04] backdrop-blur-2xl border-white/[0.08] shadow-2xl shadow-youth/10 rounded-2xl overflow-hidden">
          <CardContent className="p-0">
            {/* Tab header - Login only */}
            <div className="flex items-center justify-center gap-2 py-4 border-b border-white/[0.06]">
              <LogIn className="w-4 h-4 text-youth-accent" />
              <span className="text-sm font-semibold text-white">
                {locale === 'ru' ? 'Вход в панель управления' : 'Admin Panel Login'}
              </span>
            </div>

            {/* Messages */}
            <div className="px-6 pt-5">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mb-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm"
                  >
                    {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: -8, height: 0 }}
                    animate={{ opacity: 1, y: 0, height: 'auto' }}
                    exit={{ opacity: 0, y: -8, height: 0 }}
                    transition={{ duration: 0.25 }}
                    className="mb-4 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm"
                  >
                    {success}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Login Form */}
            <div className="px-6 pb-6">
              <div className="mb-5">
                <h2 className="text-xl font-bold text-white">
                  {locale === 'ru' ? 'Добро пожаловать!' : 'Welcome!'}
                </h2>
                <p className="text-sm text-white/40 mt-1">
                  {locale === 'ru'
                    ? 'Войдите для доступа к панели управления'
                    : 'Sign in to access the admin panel'}
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email */}
                <div className="space-y-2">
                  <Label className="text-white/60 text-xs">
                    <Mail className="w-3.5 h-3.5 inline mr-1" />
                    {locale === 'ru' ? 'Email' : 'Email'}
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <Input
                      type="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder="admin@youthcenter.ru"
                      className="pl-10 h-11 bg-white/[0.04] border-white/[0.1] text-white placeholder:text-white/20 focus-visible:border-youth/50 focus-visible:ring-youth/20 rounded-xl"
                      disabled={isLoading}
                      autoComplete="email"
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="space-y-2">
                  <Label className="text-white/60 text-xs">
                    <Lock className="w-3.5 h-3.5 inline mr-1" />
                    {locale === 'ru' ? 'Пароль' : 'Password'}
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                    <Input
                      type="password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder="••••••••"
                      className="pl-10 h-11 bg-white/[0.04] border-white/[0.1] text-white placeholder:text-white/20 focus-visible:border-youth/50 focus-visible:ring-youth/20 rounded-xl"
                      disabled={isLoading}
                      autoComplete="current-password"
                    />
                  </div>
                </div>

                {/* Submit */}
                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-11 bg-gradient-to-r from-youth to-youth-accent hover:from-youth/90 hover:to-youth-accent/90 text-white font-semibold shadow-lg shadow-youth/25 hover:shadow-youth/40 transition-all rounded-xl group"
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                    />
                  ) : (
                    <>
                      <LogIn className="w-4 h-4 mr-2 group-hover:translate-x-0.5 transition-transform" />
                      {locale === 'ru' ? 'Войти' : 'Sign In'}
                    </>
                  )}
                </Button>
              </form>

              <p className="text-xs text-white/25 text-center mt-4">
                {locale === 'ru'
                  ? 'Доступ выдаётся администратором. Обратитесь к руководителю.'
                  : 'Access is granted by the administrator. Contact your supervisor.'}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Bottom accent */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mt-6 text-center"
        >
          <p className="text-xs text-white/20">
            {locale === 'ru'
              ? '\u00A9 2026 Молодёжный центр Дербента. Все права защищены.'
              : '\u00A9 2026 Youth Center of Derbent. All rights reserved.'}
          </p>
        </motion.div>
      </motion.div>
    </section>
  )
}
