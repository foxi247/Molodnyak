'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Gift, Briefcase, Award, GraduationCap, BookOpen, Clock, ExternalLink } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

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

const categoryConfig: Record<string, { icon: typeof Gift; color: string; bg: string; borderColor: string }> = {
  grant: { icon: Gift, color: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-500/10', borderColor: 'border-emerald-500/20' },
  internship: { icon: Briefcase, color: 'from-blue-500 to-indigo-500', bg: 'bg-blue-500/10', borderColor: 'border-blue-500/20' },
  competition: { icon: Award, color: 'from-amber-500 to-orange-500', bg: 'bg-amber-500/10', borderColor: 'border-amber-500/20' },
  scholarship: { icon: GraduationCap, color: 'from-youth to-violet-500', bg: 'bg-youth/10', borderColor: 'border-youth/20' },
  training: { icon: BookOpen, color: 'from-rose-500 to-pink-500', bg: 'bg-rose-500/10', borderColor: 'border-rose-500/20' },
}

export function OpportunitiesPage() {
  const { t, locale } = useTranslation()
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetch('/api/stats?type=opportunities')
      .then((r) => r.json())
      .then((data) => {
        if (data.opportunities) setOpportunities(data.opportunities)
      })
      .catch(() => {})
  }, [])

  const categories = ['all', ...Array.from(new Set(opportunities.map((o) => o.category)))]
  const filtered = filter === 'all' ? opportunities : opportunities.filter((o) => o.category === filter)

  const getTranslation = (item: OpportunityItem, field: 'title' | 'excerpt') => {
    const tr = item.translations.find((t) => t.locale === locale)
    return tr?.[field] || item.translations[0]?.[field] || ''
  }

  const formatDeadline = (dateStr?: string) => {
    if (!dateStr) return null
    return new Date(dateStr).toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const getDaysLeft = (dateStr?: string) => {
    if (!dateStr) return null
    const diff = new Date(dateStr).getTime() - Date.now()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.opportunities.title}</h1>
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
                    : t.opportunities[cat as keyof typeof t.opportunities] || cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((opp, i) => {
            const config = categoryConfig[opp.category] || categoryConfig.grant
            const Icon = config.icon
            const daysLeft = getDaysLeft(opp.deadline)

            return (
              <motion.div
                key={opp.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                layout
              >
                <Card className={`group hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 ${config.borderColor} border h-full`}>
                  <CardContent className="p-6 flex flex-col h-full">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      {opp.deadline && daysLeft !== null && (
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            daysLeft < 7
                              ? 'border-red-500/30 text-red-500 bg-red-500/5'
                              : daysLeft < 30
                              ? 'border-amber-500/30 text-amber-500 bg-amber-500/5'
                              : 'border-youth/20 text-youth bg-youth/5'
                          }`}
                        >
                          <Clock className="w-3 h-3 mr-1" />
                          {daysLeft} {locale === 'ru' ? 'дн.' : 'd.'}
                        </Badge>
                      )}
                    </div>

                    <Badge variant="outline" className={`text-xs ${config.bg} ${config.borderColor} w-fit mb-3`}>
                      {t.opportunities[opp.category as keyof typeof t.opportunities] || opp.category}
                    </Badge>

                    <h3 className="font-bold text-lg mb-2 group-hover:text-youth transition-colors">
                      {getTranslation(opp, 'title')}
                    </h3>

                    {getTranslation(opp, 'excerpt') && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                        {getTranslation(opp, 'excerpt')}
                      </p>
                    )}

                    {opp.deadline && (
                      <div className="text-xs text-muted-foreground mb-4">
                        {t.opportunities.deadline}: {formatDeadline(opp.deadline)}
                      </div>
                    )}

                    <div className="flex gap-2 mt-auto">
                      <Button
                        size="sm"
                        className="flex-1 bg-youth hover:bg-youth/80 text-white"
                      >
                        {t.opportunities.apply}
                      </Button>
                      {opp.link && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-youth/20 text-youth hover:bg-youth/5"
                          onClick={() => window.open(opp.link, '_blank')}
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )
          })}
        </div>

        {filtered.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20 text-muted-foreground"
          >
            {t.common.noResults}
          </motion.div>
        )}
      </div>
    </div>
  )
}
