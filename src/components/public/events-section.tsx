'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, MapPin, Clock, Tag } from 'lucide-react'
import { useAppStore, type PublicPage } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface EventTranslation {
  locale: string
  title: string
  excerpt?: string
}

interface EventItem {
  id: string
  slug: string
  category: string
  eventType: string
  location?: string
  startDate: string
  endDate?: string
  capacity?: number
  isRegistrationOpen: boolean
  translations: EventTranslation[]
}

const categoryColors: Record<string, string> = {
  technology: 'bg-youth/10 text-youth border-youth/20',
  entrepreneurship: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  community: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
  creative: 'bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-500/20',
  sports: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  education: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  general: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
}

export function EventsSection() {
  const { setCurrentPage } = useAppStore()
  const { t, locale } = useTranslation()
  const [events, setEvents] = useState<EventItem[]>([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetch('/api/stats?type=events')
      .then((r) => r.json())
      .then((data) => {
        if (data.events) setEvents(data.events)
      })
      .catch(() => {})
  }, [])

  const categories = ['all', ...Array.from(new Set(events.map((e) => e.category)))]
  const filtered = filter === 'all' ? events : events.filter((e) => e.category === filter)

  const getTranslation = (event: EventItem, field: 'title' | 'excerpt') => {
    const tr = event.translations.find((t) => t.locale === locale)
    return tr?.[field] || event.translations[0]?.[field] || ''
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'short',
    })
  }

  return (
    <section className="py-20 bg-muted/30 relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-youth/3 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold gradient-text mb-4">{t.home.eventsTitle}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t.home.eventsDesc}</p>
        </motion.div>

        {/* Category filter */}
        {categories.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-center mb-8"
          >
            <Tabs value={filter} onValueChange={setFilter}>
              <TabsList className="bg-white/80 dark:bg-youth-dark/50 border border-youth/10">
                {categories.map((cat) => (
                  <TabsTrigger key={cat} value={cat} className="text-xs sm:text-sm capitalize">
                    {cat === 'all' ? t.events.all : cat}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </motion.div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.slice(0, 6).map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="group hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5 overflow-hidden">
                {/* Color accent top */}
                <div className={`h-1 bg-gradient-to-r ${
                  event.category === 'technology' ? 'from-youth to-violet-500' :
                  event.category === 'entrepreneurship' ? 'from-emerald-500 to-teal-500' :
                  event.category === 'community' ? 'from-rose-500 to-pink-500' :
                  event.category === 'creative' ? 'from-fuchsia-500 to-pink-500' :
                  event.category === 'sports' ? 'from-orange-500 to-amber-500' :
                  'from-blue-500 to-indigo-500'
                }`} />
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 text-youth" />
                      <span>{formatDate(event.startDate)}</span>
                    </div>
                    <Badge variant="outline" className={`text-xs ${categoryColors[event.category] || categoryColors.general}`}>
                      {event.category}
                    </Badge>
                  </div>

                  <h3 className="font-bold text-lg mb-2 group-hover:text-youth transition-colors">
                    {getTranslation(event, 'title')}
                  </h3>

                  {getTranslation(event, 'excerpt') && (
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {getTranslation(event, 'excerpt')}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                    {event.location && (
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate max-w-[140px]">{event.location}</span>
                      </div>
                    )}
                    {event.capacity && (
                      <div className="flex items-center gap-1">
                        <Tag className="w-3.5 h-3.5" />
                        <span>{event.capacity} {t.events.capacity}</span>
                      </div>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant={event.isRegistrationOpen ? 'default' : 'outline'}
                    className={`w-full ${
                      event.isRegistrationOpen
                        ? 'bg-youth hover:bg-youth/80 text-white'
                        : 'border-youth/20 text-youth hover:bg-youth/5'
                    }`}
                    disabled={!event.isRegistrationOpen}
                  >
                    {event.isRegistrationOpen ? t.events.register : t.events.registered}
                  </Button>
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
          <Button
            variant="outline"
            onClick={() => {
              setCurrentPage('events')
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
