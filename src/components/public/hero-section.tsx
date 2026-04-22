'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { ArrowRight, ChevronDown, Users, CalendarDays, Rocket, Handshake } from 'lucide-react'
import { useAppStore, type PublicPage } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Button } from '@/components/ui/button'

interface StatsData {
  members: number
  events: number
  projects: number
  partners: number
}

function AnimatedCounter({ target, duration = 2000 }: { target: number; duration?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef<HTMLSpanElement>(null)
  const isInView = useInView(ref, { once: true })

  useEffect(() => {
    if (!isInView) return
    let start = 0
    const increment = target / (duration / 16)
    const timer = setInterval(() => {
      start += increment
      if (start >= target) {
        setCount(target)
        clearInterval(timer)
      } else {
        setCount(Math.floor(start))
      }
    }, 16)
    return () => clearInterval(timer)
  }, [isInView, target, duration])

  return <span ref={ref}>{count.toLocaleString()}</span>
}

function FloatingShape({ className, delay = 0, duration = 6 }: { className: string; delay?: number; duration?: number }) {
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
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    />
  )
}

function ParticleField() {
  const particles = Array.from({ length: 50 }, (_, i) => ({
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
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
          }}
          animate={{
            opacity: [0, 0.8, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  )
}

export function HeroSection() {
  const { setCurrentPage } = useAppStore()
  const { t, locale } = useTranslation()
  const [stats, setStats] = useState<StatsData>({ members: 1250, events: 48, projects: 12, partners: 35 })

  useEffect(() => {
    fetch('/api/stats?type=all')
      .then((r) => r.json())
      .then((data) => {
        if (data.stats) setStats(data.stats)
      })
      .catch(() => {})
  }, [])

  const handleNavClick = (page: PublicPage) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const statsItems = [
    { icon: Users, value: stats.members, label: t.stats.members, color: 'from-blue-500 to-cyan-500' },
    { icon: CalendarDays, value: stats.events, label: t.stats.events, color: 'from-youth to-violet-500' },
    { icon: Rocket, value: stats.projects, label: t.stats.projects, color: 'from-orange-500 to-amber-500' },
    { icon: Handshake, value: stats.partners, label: t.stats.partners, color: 'from-emerald-500 to-teal-500' },
  ]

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

      {/* Radial gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,oklch(0.55_0.2_270/0.15),transparent_70%)]" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[radial-gradient(ellipse,oklch(0.65_0.22_310/0.1),transparent_70%)]" />
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-[radial-gradient(ellipse,oklch(0.5_0.18_200/0.08),transparent_70%)]" />

      {/* Particle field */}
      <ParticleField />

      {/* Floating geometric shapes */}
      <FloatingShape
        className="absolute top-[15%] left-[10%] w-20 h-20 border border-youth/20 rounded-2xl rotate-45"
        delay={0}
        duration={7}
      />
      <FloatingShape
        className="absolute top-[25%] right-[15%] w-16 h-16 border border-youth-accent/20 rounded-full"
        delay={1}
        duration={8}
      />
      <FloatingShape
        className="absolute bottom-[30%] left-[20%] w-12 h-12 border border-cyan-500/20 rotate-12"
        delay={2}
        duration={6}
      />
      <FloatingShape
        className="absolute top-[60%] right-[10%] w-24 h-24 border border-youth/10 rounded-3xl -rotate-12"
        delay={3}
        duration={9}
      />
      <FloatingShape
        className="absolute top-[10%] right-[40%] w-8 h-8 bg-youth/5 rounded-lg rotate-45"
        delay={0.5}
        duration={5}
      />
      <FloatingShape
        className="absolute bottom-[20%] right-[35%] w-10 h-10 bg-youth-accent/5 rounded-full"
        delay={1.5}
        duration={7}
      />

      {/* Main content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12">
        <div className="text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-youth/10 border border-youth/20 backdrop-blur-sm mb-8"
          >
            <span className="w-2 h-2 rounded-full bg-youth-accent animate-pulse" />
            <span className="text-sm text-youth-accent font-medium">
              {locale === 'ru' ? 'Открыта регистрация на 2026 год' : 'Registration open for 2026'}
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold mb-6 leading-tight"
          >
            <span className="bg-gradient-to-r from-white via-youth-foreground to-white bg-clip-text text-transparent">
              {t.hero.title.split(' ').slice(0, -1).join(' ')}{' '}
            </span>
            <span className="bg-gradient-to-r from-youth via-youth-accent to-violet-400 bg-clip-text text-transparent">
              {t.hero.title.split(' ').slice(-1)}
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl sm:text-2xl md:text-3xl font-semibold bg-gradient-to-r from-youth-accent to-violet-300 bg-clip-text text-transparent mb-6"
          >
            {t.hero.subtitle}
          </motion.p>

          {/* Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-base sm:text-lg text-white/60 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            {t.hero.description}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16"
          >
            <Button
              size="lg"
              onClick={() => handleNavClick('programs')}
              className="bg-gradient-to-r from-youth to-youth-accent hover:from-youth/90 hover:to-youth-accent/90 text-white shadow-lg shadow-youth/25 hover:shadow-youth/40 transition-all px-8 h-12 text-base group"
            >
              {t.hero.cta1}
              <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => handleNavClick('about')}
              className="border-white/20 text-white hover:bg-white/10 hover:text-white bg-white/5 backdrop-blur-sm px-8 h-12 text-base"
            >
              {t.hero.cta2}
            </Button>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {statsItems.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2 + i * 0.1 }}
                className="relative group"
              >
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 sm:p-6 text-center hover:bg-white/10 hover:border-youth/20 transition-all duration-300 group-hover:-translate-y-1">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                    <stat.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                  </div>
                  <div className="text-2xl sm:text-3xl font-bold text-white mb-1">
                    <AnimatedCounter target={stat.value} />
                  </div>
                  <div className="text-xs sm:text-sm text-white/50">{stat.label}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10"
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-xs text-white/30">{locale === 'ru' ? 'Прокрутите вниз' : 'Scroll down'}</span>
          <ChevronDown className="w-5 h-5 text-white/30" />
        </motion.div>
      </motion.div>
    </section>
  )
}
