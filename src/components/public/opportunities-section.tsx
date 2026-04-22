'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Gift, Briefcase, Award, GraduationCap, BookOpen, Clock } from 'lucide-react'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface OppTranslation {
  locale: string
  title: string
  excerpt?: string
  requirements?: string
}

interface OpportunityItem {
  id: string
  slug: string
  category: string
  deadline?: string
  link?: string
  translations: OppTranslation[]
}

const categoryConfig: Record<string, { icon: typeof Gift; color: string; bg: string }> = {
  grant: { icon: Gift, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-500/10' },
  internship: { icon: Briefcase, color: 'from-blue-500 to-indigo-500', bg: 'bg-blue-500/10' },
  competition: { icon: Award, color: 'from-amber-500 to-orange-500', bg: 'bg-amber-500/10' },
  scholarship: { icon: GraduationCap, color: 'from-youth to-violet-500', bg: 'bg-youth/10' },
  training: { icon: BookOpen, color: 'from-rose-500 to-pink-500', bg: 'bg-rose-500/10' },
}

export function OpportunitiesSection() {
  const { setCurrentPage } = useAppStore()
  const { t, locale } = useTranslation()
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([])

  useEffect(() => {
    fetch('/api/stats?type=opportunities')
      .then((r) => r.json())
      .then((data) => {
        if (data.opportunities) setOpportunities(data.opportunities)
      })
      .catch(() => {})
  }, [])

  const getTranslation = (item: OpportunityItem, field: 'title' | 'excerpt') => {
    const tr = item.translations.find((t) => t.locale === locale)
    return tr?.[field] || item.translations[0]?.[field] || ''
  }

  const formatDeadline = (dateStr?: string) => {
    if (!dateStr) return null
    const date = new Date(dateStr)
    return date.toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  }

  const getDaysLeft = (dateStr?: string) => {
    if (!dateStr) return null
    const diff = new Date(dateStr).getTime() - Date.now()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  return (
    <section className="py-20 bg-muted/30 relative overflow-hidden">
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-youth/3 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold gradient-text mb-4">{t.home.opportunitiesTitle}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t.home.opportunitiesDesc}</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {opportunities.slice(0, 6).map((opp, i) => {
            const config = categoryConfig[opp.category] || categoryConfig.grant
            const Icon = config.icon
            const daysLeft = getDaysLeft(opp.deadline)

            return (
              <motion.div
                key={opp.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="group hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5 h-full">
                  <CardContent className="p-5 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      {opp.deadline && daysLeft !== null && (
                        <Badge variant="outline" className={`text-xs ${daysLeft < 14 ? 'border-red-500/30 text-red-500' : 'border-youth/20 text-youth'}`}>
                          <Clock className="w-3 h-3 mr-1" />
                          {daysLeft} {locale === 'ru' ? 'дн.' : 'd.'}
                        </Badge>
                      )}
                    </div>

                    <h3 className="font-bold text-base mb-2 group-hover:text-youth transition-colors">
                      {getTranslation(opp, 'title')}
                    </h3>

                    {getTranslation(opp, 'excerpt') && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                        {getTranslation(opp, 'excerpt')}
                      </p>
                    )}

                    {opp.deadline && (
                      <div className="text-xs text-muted-foreground mb-3">
                        {t.opportunities.deadline}: {formatDeadline(opp.deadline)}
                      </div>
                    )}

                    <Button
                      size="sm"
                      className="w-full bg-youth hover:bg-youth/80 text-white mt-auto"
                    >
                      {t.opportunities.apply}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <Button
            variant="outline"
            onClick={() => {
              setCurrentPage('opportunities')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="border-youth/20 text-youth hover:bg-youth/5"
          >
            {t.common.viewAll}
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
