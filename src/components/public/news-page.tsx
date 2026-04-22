'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Clock, ArrowRight } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface NewsTranslation {
  locale: string
  title: string
  excerpt?: string
  content?: string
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
  announcement: 'bg-youth/10 text-youth border-youth/20',
  technology: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  community: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  education: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  sports: 'bg-orange-500/10 text-orange-600 border-orange-500/20',
  general: 'bg-gray-500/10 text-gray-600 border-gray-500/20',
}

export function NewsPage() {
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

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.news.title}</h1>
        </motion.div>

        {/* Featured */}
        {news.filter((n) => n.isFeatured).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-12"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {news.filter((n) => n.isFeatured).map((item) => (
                <Card key={item.id} className="group hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/10 overflow-hidden bg-gradient-to-br from-youth/5 to-transparent">
                  <CardContent className="p-6 sm:p-8">
                    <div className="flex items-center gap-2 mb-4">
                      <Badge className="bg-youth text-white text-xs">{locale === 'ru' ? 'Избранное' : 'Featured'}</Badge>
                      <Badge variant="outline" className={`text-xs ${categoryColors[item.category] || categoryColors.general}`}>
                        {item.category}
                      </Badge>
                    </div>
                    <h2 className="font-bold text-2xl mb-3 group-hover:text-youth transition-colors">
                      {getTranslation(item, 'title')}
                    </h2>
                    {getTranslation(item, 'excerpt') && (
                      <p className="text-muted-foreground mb-4 leading-relaxed">
                        {getTranslation(item, 'excerpt')}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-4 border-t border-youth/5">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        <span>{formatDate(item.publishedAt)}</span>
                      </div>
                      <button className="text-youth font-medium flex items-center gap-1 hover:gap-2 transition-all text-sm">
                        {t.news.readMore}
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* All news */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              <Card className="group hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5 h-full">
                <CardContent className="p-5 flex flex-col h-full">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge variant="outline" className={`text-xs ${categoryColors[item.category] || categoryColors.general}`}>
                      {item.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">{formatDate(item.publishedAt)}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-2 group-hover:text-youth transition-colors line-clamp-2">
                    {getTranslation(item, 'title')}
                  </h3>
                  {getTranslation(item, 'excerpt') && (
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1">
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

        {news.length === 0 && (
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
