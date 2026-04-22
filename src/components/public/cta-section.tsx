'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Sparkles } from 'lucide-react'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Button } from '@/components/ui/button'

export function CtaSection() {
  const { setCurrentPage } = useAppStore()
  const { t } = useTranslation()

  return (
    <section className="relative py-24 overflow-hidden">
      {/* Gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-youth-dark via-[#1a0a2e] to-[#0d0015]" />

      {/* Decorative elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/2 left-1/4 w-64 h-64 rounded-full bg-youth/10 blur-3xl -translate-y-1/2" />
        <div className="absolute top-1/2 right-1/4 w-64 h-64 rounded-full bg-youth-accent/10 blur-3xl -translate-y-1/2" />

        {/* Animated dots */}
        {Array.from({ length: 20 }, (_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-youth/30"
            style={{
              left: `${10 + Math.random() * 80}%`,
              top: `${10 + Math.random() * 80}%`,
            }}
            animate={{
              opacity: [0.2, 0.8, 0.2],
              scale: [1, 1.5, 1],
            }}
            transition={{
              duration: 3 + Math.random() * 3,
              delay: Math.random() * 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}

        {/* Geometric shapes */}
        <motion.div
          className="absolute top-[20%] left-[10%] w-16 h-16 border border-youth/10 rounded-2xl"
          animate={{ rotate: 360 }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute bottom-[20%] right-[15%] w-12 h-12 border border-youth-accent/10 rounded-full"
          animate={{ rotate: -360 }}
          transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
        />
      </div>

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-youth/10 border border-youth/20 mb-8">
            <Sparkles className="w-4 h-4 text-youth-accent" />
            <span className="text-sm text-youth-accent font-medium">Join Us</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-6 leading-tight">
            {t.home.ctaTitle}
          </h2>

          <p className="text-lg sm:text-xl text-white/60 mb-10 max-w-2xl mx-auto">
            {t.home.ctaDesc}
          </p>

          <Button
            size="lg"
            onClick={() => setCurrentPage('contact')}
            className="bg-gradient-to-r from-youth to-youth-accent hover:from-youth/90 hover:to-youth-accent/90 text-white shadow-xl shadow-youth/25 hover:shadow-youth/40 transition-all px-10 h-14 text-lg group"
          >
            {t.home.ctaButton}
            <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
