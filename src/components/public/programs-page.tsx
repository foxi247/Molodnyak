'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { GraduationCap, Cpu, Trophy, Heart, Lightbulb, Palette, Video, Users, ArrowRight } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'

const programList = [
  { key: 'education' as const, icon: GraduationCap, color: 'from-blue-500 to-indigo-500', borderColor: 'border-blue-500/20', details: 'courses' },
  { key: 'technology' as const, icon: Cpu, color: 'from-youth to-violet-500', borderColor: 'border-youth/20', details: 'labs' },
  { key: 'sports' as const, icon: Trophy, color: 'from-orange-500 to-amber-500', borderColor: 'border-orange-500/20', details: 'teams' },
  { key: 'volunteering' as const, icon: Heart, color: 'from-rose-500 to-pink-500', borderColor: 'border-rose-500/20', details: 'projects' },
  { key: 'entrepreneurship' as const, icon: Lightbulb, color: 'from-emerald-500 to-teal-500', borderColor: 'border-emerald-500/20', details: 'startups' },
  { key: 'art' as const, icon: Palette, color: 'from-fuchsia-500 to-pink-500', borderColor: 'border-fuchsia-500/20', details: 'workshops' },
  { key: 'media' as const, icon: Video, color: 'from-cyan-500 to-blue-500', borderColor: 'border-cyan-500/20', details: 'content' },
  { key: 'community' as const, icon: Users, color: 'from-youth-accent to-rose-500', borderColor: 'border-youth-accent/20', details: 'network' },
]

export function ProgramsPage() {
  const { t, locale } = useTranslation()
  const [filter, setFilter] = useState('all')

  const categories = ['all', 'education', 'technology', 'sports', 'creative', 'social']
  const filtered = filter === 'all'
    ? programList
    : programList.filter((p) => {
        if (filter === 'creative') return ['art', 'media'].includes(p.key)
        if (filter === 'social') return ['volunteering', 'community'].includes(p.key)
        return p.key === filter
      })

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.home.programsTitle}</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t.home.programsDesc}</p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-10"
        >
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="bg-white/80 dark:bg-youth-dark/50 border border-youth/10 flex-wrap">
              {categories.map((cat) => (
                <TabsTrigger key={cat} value={cat} className="text-xs sm:text-sm capitalize">
                  {cat === 'all'
                    ? t.events.all
                    : cat === 'creative'
                    ? (locale === 'ru' ? 'Творчество' : 'Creative')
                    : cat === 'social'
                    ? (locale === 'ru' ? 'Социальные' : 'Social')
                    : t.programs[cat as keyof typeof t.programs] || cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((program, i) => (
            <motion.div
              key={program.key}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              layout
            >
              <Card className={`group h-full hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 ${program.borderColor} border`}>
                <CardContent className="p-6 flex flex-col h-full">
                  <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${program.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform`}>
                    <program.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-bold text-xl mb-3">{t.programs[program.key]}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5 flex-1">
                    {t.programs[`${program.key}Desc` as keyof typeof t.programs]}
                  </p>

                  {/* Program features */}
                  <div className="space-y-2 mb-5">
                    {Array.from({ length: 3 }, (_, j) => (
                      <div key={j} className="flex items-center gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full bg-gradient-to-r ${program.color}`} />
                        <span className="text-xs text-muted-foreground">
                          {locale === 'ru'
                            ? ['Курсы и мастер-классы', 'Менторская поддержка', 'Сертификация'][j]
                            : ['Courses & workshops', 'Mentor support', 'Certification'][j]}
                        </span>
                      </div>
                    ))}
                  </div>

                  <Button
                    size="sm"
                    className={`w-full bg-gradient-to-r ${program.color} text-white hover:opacity-90 group/btn`}
                  >
                    {t.common.learnMore}
                    <ArrowRight className="w-4 h-4 ml-1 group-hover/btn:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
