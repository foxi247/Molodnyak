'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Rocket, CheckCircle, Clock, Zap } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

interface ProjectTranslation {
  locale: string
  title: string
  excerpt?: string
}

interface ProjectItem {
  id: string
  slug: string
  category: string
  status: string
  progress: number
  startDate?: string
  endDate?: string
  translations: ProjectTranslation[]
}

const statusConfig: Record<string, { icon: typeof Rocket; color: string; bg: string; label: string }> = {
  active: { icon: Zap, color: 'text-emerald-500', bg: 'bg-emerald-500/10 border-emerald-500/20', label: 'active' },
  completed: { icon: CheckCircle, color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-500/20', label: 'completed' },
  planning: { icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10 border-amber-500/20', label: 'planning' },
  paused: { icon: Clock, color: 'text-gray-500', bg: 'bg-gray-500/10 border-gray-500/20', label: 'planning' },
}

const categoryColors: Record<string, string> = {
  innovation: 'from-youth to-violet-500',
  startup: 'from-emerald-500 to-teal-500',
  community: 'from-rose-500 to-pink-500',
  social: 'from-amber-500 to-orange-500',
  general: 'from-blue-500 to-indigo-500',
}

export function ProjectsPage() {
  const { t, locale } = useTranslation()
  const [projects, setProjects] = useState<ProjectItem[]>([])
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    fetch('/api/stats?type=projects')
      .then((r) => r.json())
      .then((data) => {
        if (data.projects) setProjects(data.projects)
      })
      .catch(() => {})
  }, [])

  const statuses = ['all', ...Array.from(new Set(projects.map((p) => p.status)))]
  const filtered = filter === 'all' ? projects : projects.filter((p) => p.status === filter)

  const getTranslation = (item: ProjectItem, field: 'title' | 'excerpt') => {
    const tr = item.translations.find((t) => t.locale === locale)
    return tr?.[field] || item.translations[0]?.[field] || ''
  }

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.projects.title}</h1>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex justify-center mb-10"
        >
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList className="bg-white/80 dark:bg-youth-dark/50 border border-youth/10">
              {statuses.map((status) => (
                <TabsTrigger key={status} value={status} className="text-xs sm:text-sm capitalize">
                  {status === 'all'
                    ? t.events.all
                    : t.projects[statusConfig[status]?.label as keyof typeof t.projects] || status}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((project, i) => {
            const config = statusConfig[project.status] || statusConfig.active
            const StatusIcon = config.icon
            const gradientColor = categoryColors[project.category] || categoryColors.general

            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                layout
              >
                <Card className="group hover:-translate-y-2 hover:shadow-xl hover:shadow-youth/10 transition-all duration-300 border-youth/5 overflow-hidden h-full">
                  <div className={`h-1.5 bg-gradient-to-r ${gradientColor}`} />
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${config.bg}`}>
                        <StatusIcon className={`w-3.5 h-3.5 ${config.color}`} />
                        <span className={config.color}>
                          {t.projects[config.label as keyof typeof t.projects]}
                        </span>
                      </div>
                      <Badge variant="outline" className="text-xs border-youth/10 capitalize">
                        {project.category}
                      </Badge>
                    </div>

                    <h3 className="font-bold text-xl mb-2 group-hover:text-youth transition-colors">
                      {getTranslation(project, 'title')}
                    </h3>

                    {getTranslation(project, 'excerpt') && (
                      <p className="text-sm text-muted-foreground mb-5 line-clamp-2">
                        {getTranslation(project, 'excerpt')}
                      </p>
                    )}

                    {/* Progress bar */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">{t.projects.progress}</span>
                        <span className="font-bold gradient-text">{project.progress}%</span>
                      </div>
                      <Progress value={project.progress} className="h-2 bg-youth/5 [&>[data-slot=indicator]]:bg-gradient-to-r [&>[data-slot=indicator]]:from-youth [&>[data-slot=indicator]]:to-youth-accent" />
                    </div>

                    {project.startDate && (
                      <div className="mt-4 text-xs text-muted-foreground">
                        {new Date(project.startDate).toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {project.endDate && ` — ${new Date(project.endDate).toLocaleDateString(locale === 'ru' ? 'ru-RU' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                      </div>
                    )}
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
