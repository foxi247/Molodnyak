'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Calendar, MapPin, Tag, X, User, Mail, Phone } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

interface EventTranslation {
  locale: string
  title: string
  excerpt?: string
  content?: string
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
  technology: 'from-youth to-violet-500',
  entrepreneurship: 'from-emerald-500 to-teal-500',
  community: 'from-rose-500 to-pink-500',
  creative: 'from-fuchsia-500 to-pink-500',
  sports: 'from-orange-500 to-amber-500',
  education: 'from-blue-500 to-indigo-500',
  general: 'from-gray-500 to-gray-600',
}

const categoryBadgeColors: Record<string, string> = {
  technology: 'bg-youth/10 text-youth border-youth/20',
  entrepreneurship: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  community: 'bg-rose-500/10 text-rose-600 border-rose-500/20',
  creative: 'bg-fuchsia-500/10 text-fuchsia-600 border-fuchsia-500/20',
  sports: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  education: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  general: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
}

export function EventsPage() {
  const { t, locale } = useTranslation()
  const [events, setEvents] = useState<EventItem[]>([])
  const [filter, setFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')

  useEffect(() => {
    fetch('/api/stats?type=events')
      .then((r) => r.json())
      .then((data) => {
        if (data.events) setEvents(data.events)
      })
      .catch(() => {})
  }, [])

  const categories = ['all', ...Array.from(new Set(events.map((e) => e.category)))]
  const eventTypes = ['all', ...Array.from(new Set(events.map((e) => e.eventType)))]

  const filtered = events.filter((e) => {
    if (filter !== 'all' && e.category !== filter) return false
    if (typeFilter !== 'all' && e.eventType !== typeFilter) return false
    return true
  })

  const getTranslation = (event: EventItem, field: 'title' | 'excerpt') => {
    const tr = event.translations.find((t) => t.locale === locale)
    return tr?.[field] || event.translations[0]?.[field] || ''
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleTimeString(locale === 'ru' ? 'ru-RU' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.events.title}</h1>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-col sm:flex-row gap-4 justify-center mb-10"
        >
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="bg-white/80 dark:bg-youth-dark/50 border border-youth/10 flex-wrap">
              {categories.map((cat) => (
                <TabsTrigger key={cat} value={cat} className="text-xs sm:text-sm capitalize">
                  {cat === 'all' ? t.events.all : cat}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <Tabs value={typeFilter} onValueChange={setTypeFilter}>
            <TabsList className="bg-white/80 dark:bg-youth-dark/50 border border-youth/10">
              {eventTypes.map((type) => (
                <TabsTrigger key={type} value={type} className="text-xs sm:text-sm capitalize">
                  {type === 'all' ? t.events.all : type}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              layout
            >
              <Card className="group hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5 overflow-hidden h-full">
                <div className={`h-1.5 bg-gradient-to-r ${categoryColors[event.category] || categoryColors.general}`} />
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Calendar className="w-4 h-4 text-youth" />
                      <span>{formatDate(event.startDate)}</span>
                    </div>
                    <div className="flex gap-1.5">
                      <Badge variant="outline" className={`text-xs ${categoryBadgeColors[event.category] || categoryBadgeColors.general}`}>
                        {event.category}
                      </Badge>
                      <Badge variant="outline" className="text-xs border-youth/10 text-muted-foreground capitalize">
                        {event.eventType}
                      </Badge>
                    </div>
                  </div>

                  <h3 className="font-bold text-lg mb-2 group-hover:text-youth transition-colors">
                    {getTranslation(event, 'title')}
                  </h3>

                  {getTranslation(event, 'excerpt') && (
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2 flex-1">
                      {getTranslation(event, 'excerpt')}
                    </p>
                  )}

                  <div className="space-y-2 mb-4">
                    {event.location && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <MapPin className="w-3.5 h-3.5 text-youth" />
                        <span className="truncate">{event.location}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Tag className="w-3.5 h-3.5 text-youth" />
                      <span>{formatTime(event.startDate)}</span>
                    </div>
                    {event.capacity && (
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="w-3.5 h-3.5 text-youth" />
                        <span>{event.capacity} {t.events.capacity}</span>
                      </div>
                    )}
                  </div>

                  {/* Registration dialog */}
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant={event.isRegistrationOpen ? 'default' : 'outline'}
                        className={`w-full ${
                          event.isRegistrationOpen
                            ? 'bg-youth hover:bg-youth/80 text-white'
                            : 'border-youth/20 text-youth'
                        }`}
                        disabled={!event.isRegistrationOpen}
                      >
                        {event.isRegistrationOpen ? t.events.register : t.events.registered}
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md">
                      <DialogHeader>
                        <DialogTitle className="gradient-text">{t.events.register}</DialogTitle>
                      </DialogHeader>
                      <form
                        className="space-y-4"
                        onSubmit={(e) => {
                          e.preventDefault()
                          alert(locale === 'ru' ? 'Заявка отправлена!' : 'Registration submitted!')
                        }}
                      >
                        <div className="space-y-2">
                          <Label>{t.contact.name}</Label>
                          <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input className="pl-9" placeholder={locale === 'ru' ? 'Ваше имя' : 'Your name'} required />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>{t.contact.email}</Label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input className="pl-9" type="email" placeholder="email@example.com" required />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>{t.contact.phone}</Label>
                          <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input className="pl-9" type="tel" placeholder="+7 (___) ___-__-__" />
                          </div>
                        </div>
                        <Button type="submit" className="w-full bg-youth hover:bg-youth/80 text-white">
                          {t.events.register}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </motion.div>
          ))}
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
