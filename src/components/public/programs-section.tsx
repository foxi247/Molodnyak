'use client'

import { motion } from 'framer-motion'
import { GraduationCap, Cpu, Trophy, Heart, Lightbulb, Palette, Video, Users } from 'lucide-react'
import { useAppStore, type PublicPage } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'

const programList = [
  { key: 'education' as const, icon: GraduationCap, color: 'from-blue-500 to-indigo-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  { key: 'technology' as const, icon: Cpu, color: 'from-youth to-violet-500', bg: 'bg-youth/10', border: 'border-youth/20' },
  { key: 'sports' as const, icon: Trophy, color: 'from-orange-500 to-amber-500', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  { key: 'volunteering' as const, icon: Heart, color: 'from-rose-500 to-pink-500', bg: 'bg-rose-500/10', border: 'border-rose-500/20' },
  { key: 'entrepreneurship' as const, icon: Lightbulb, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
  { key: 'art' as const, icon: Palette, color: 'from-fuchsia-500 to-pink-500', bg: 'bg-fuchsia-500/10', border: 'border-fuchsia-500/20' },
  { key: 'media' as const, icon: Video, color: 'from-cyan-500 to-blue-500', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  { key: 'community' as const, icon: Users, color: 'from-youth-accent to-rose-500', bg: 'bg-youth-accent/10', border: 'border-youth-accent/20' },
]

export function ProgramsSection() {
  const { setCurrentPage } = useAppStore()
  const { t } = useTranslation()

  return (
    <section className="py-20 bg-background relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-youth/3 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-youth-accent/3 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold gradient-text mb-4">{t.home.programsTitle}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t.home.programsDesc}</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {programList.map((program, i) => (
            <motion.div
              key={program.key}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <Card
                className={`group cursor-pointer border ${program.border} hover:border-youth/40 bg-card hover:bg-youth-card-hover transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 card-3d`}
                onClick={() => setCurrentPage('programs')}
              >
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${program.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
                    <program.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{t.programs[program.key]}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {t.programs[`${program.key}Desc` as keyof typeof t.programs]}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <button
            onClick={() => {
              setCurrentPage('programs')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="text-youth hover:text-youth-accent font-medium text-sm transition-colors"
          >
            {t.common.viewAll} →
          </button>
        </motion.div>
      </div>
    </section>
  )
}
