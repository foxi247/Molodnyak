'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, ArrowRight } from 'lucide-react'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface NewsTranslation {
  locale: string
  title: string
  excerpt?: string
}

interface NewsItem {
  id: string
  slug: string
  category: string
  isFeatured: boolean
  publishedAt: string
  translations: NewsTranslation[]
}

const categoryColors: Record<string, string> = {
  announcement: 'bg-youth/10 text-youth',
  technology: 'bg-blue-500/10 text-blue-600',
  community: 'bg-emerald-500/10 text-emerald-600',
  education: 'bg-amber-500/10 text-amber-600',
  sports: 'bg-orange-500/10 text-orange-600',
  general: 'bg-gray-500/10 text-gray-600',
}

export function NewsSection() {
  const { setCurrentPage } = useAppStore()
  const { t, locale } = useTranslation()
  const [news, setNews] = useState<NewsItem[]>([])

  useEffect(() => {
    fetch('/api/stats?type=news')
      .then((r) => r.json())
      .then((data) => {
        if (data.news) setNews(data.news)
      })
      .catch(() => {})
  }, [])

  const getTranslation = (item: NewsItem, field: 'title' | 'excerpt') => {
    const tr = item.translations.find((t) => t.locale === locale)
    return tr?.[field] || item.translations[0]?.[field] || ''
  }

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    })
  }

  const featured = news.find((n) => n.isFeatured)
  const regular = news.filter((n) => n !== featured)

  return (
    <section className="py-20 bg-background relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-youth-accent/3 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold gradient-text mb-4">{t.home.newsTitle}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t.home.newsDesc}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Featured news */}
          {featured && (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="lg:col-span-1 lg:row-span-2"
            >
              <Card className="group h-full hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/10 overflow-hidden bg-gradient-to-br from-youth/5 to-transparent">
                <CardContent className="p-6 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge className="bg-youth text-white text-xs">{locale === 'ru' ? 'Избранное' : 'Featured'}</Badge>
                    <Badge variant="outline" className={`text-xs ${categoryColors[featured.category] || categoryColors.general}`}>
                      {featured.category}
                    </Badge>
                  </div>

                  <h3 className="font-bold text-xl mb-3 group-hover:text-youth transition-colors leading-tight">
                    {getTranslation(featured, 'title')}
                  </h3>

                  {getTranslation(featured, 'excerpt') && (
                    <p className="text-muted-foreground text-sm mb-4 leading-relaxed flex-1">
                      {getTranslation(featured, 'excerpt')}
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-youth/5">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatDate(featured.publishedAt)}</span>
                    </div>
                    <button className="text-youth text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
                      {t.news.readMore}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Regular news */}
          {regular.slice(0, 4).map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="group hover:-translate-y-1 hover:shadow-lg hover:shadow-youth/5 transition-all duration-300 border-youth/5">
                <CardContent className="p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline" className={`text-xs ${categoryColors[item.category] || categoryColors.general}`}>
                      {item.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(item.publishedAt)}</span>
                  </div>
                  <h3 className="font-semibold text-base mb-2 group-hover:text-youth transition-colors line-clamp-2">
                    {getTranslation(item, 'title')}
                  </h3>
                  {getTranslation(item, 'excerpt') && (
                    <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                      {getTranslation(item, 'excerpt')}
                    </p>
                  )}
                  <button className="text-youth text-sm font-medium flex items-center gap-1 hover:gap-2 transition-all">
                    {t.news.readMore}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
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
              setCurrentPage('news')
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className="border-youth/20 text-youth hover:bg-youth/5"
          >
            {t.news.allNews}
          </Button>
        </motion.div>
      </div>
    </section>
  )
}
