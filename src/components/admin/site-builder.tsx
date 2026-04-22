'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Paintbrush, ChevronUp, ChevronDown, Edit3,
  Star, Users, Layout, Calendar, Newspaper,
  BarChart3, Lightbulb, MessageSquare,
} from 'lucide-react'

interface SectionItem {
  id: number
  key: string
  nameRu: string
  nameEn: string
  icon: React.ElementType
  enabled: boolean
  titleRu: string
  titleEn: string
  contentRu: string
  contentEn: string
}

const initialSections: SectionItem[] = [
  { id: 1, key: 'hero', nameRu: 'Главный баннер', nameEn: 'Hero', icon: Star, enabled: true, titleRu: 'Молодёжный центр Дербента', titleEn: 'Youth Center of Derbent', contentRu: 'Пространство возможностей для молодёжи', contentEn: 'A space of opportunities for youth' },
  { id: 2, key: 'about_preview', nameRu: 'О центре (превью)', nameEn: 'About Preview', icon: Users, enabled: true, titleRu: 'О центре', titleEn: 'About Us', contentRu: 'Мы создаём среду, где каждый может раскрыть потенциал.', contentEn: 'We create an environment where everyone can unlock their potential.' },
  { id: 3, key: 'programs_preview', nameRu: 'Программы (превью)', nameEn: 'Programs Preview', icon: Layout, enabled: true, titleRu: 'Наши программы', titleEn: 'Our Programs', contentRu: '8 направлений: образование, технологии, спорт и другие', contentEn: '8 directions: education, technology, sports and more' },
  { id: 4, key: 'events_preview', nameRu: 'Мероприятия (превью)', nameEn: 'Events Preview', icon: Calendar, enabled: true, titleRu: 'Ближайшие мероприятия', titleEn: 'Upcoming Events', contentRu: 'IT-хакатон, мастер-классы, турниры', contentEn: 'IT hackathon, workshops, tournaments' },
  { id: 5, key: 'stats', nameRu: 'Статистика', nameEn: 'Stats', icon: BarChart3, enabled: true, titleRu: 'Центр в цифрах', titleEn: 'Center in Numbers', contentRu: '5000+ участников, 200+ мероприятий, 50+ партнёров', contentEn: '5000+ participants, 200+ events, 50+ partners' },
  { id: 6, key: 'news_preview', nameRu: 'Новости (превью)', nameEn: 'News Preview', icon: Newspaper, enabled: true, titleRu: 'Последние новости', titleEn: 'Latest News', contentRu: 'Актуальные новости и обновления центра', contentEn: 'Latest center news and updates' },
  { id: 7, key: 'opportunities_preview', nameRu: 'Возможности (превью)', nameEn: 'Opportunities Preview', icon: Lightbulb, enabled: true, titleRu: 'Возможности', titleEn: 'Opportunities', contentRu: 'Гранты, стажировки, конкурсы для развития', contentEn: 'Grants, internships, competitions for development' },
  { id: 8, key: 'cta', nameRu: 'Призыв к действию', nameEn: 'CTA', icon: MessageSquare, enabled: true, titleRu: 'Присоединяйся!', titleEn: 'Join Us!', contentRu: 'Готов начать? Присоединяйся к нашему сообществу!', contentEn: 'Ready to start? Join our community!' },
]

export function SiteBuilderPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [sections, setSections] = useState<SectionItem[]>(initialSections)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<SectionItem | null>(null)
  const [form, setForm] = useState({ titleRu: '', titleEn: '', contentRu: '', contentEn: '' })

  const toggleEnabled = (id: number) => {
    setSections(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s))
  }

  const moveSection = (id: number, direction: 'up' | 'down') => {
    const idx = sections.findIndex(s => s.id === id)
    if ((direction === 'up' && idx === 0) || (direction === 'down' && idx === sections.length - 1)) return
    const newSections = [...sections]
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1
    ;[newSections[idx], newSections[swapIdx]] = [newSections[swapIdx], newSections[idx]]
    setSections(newSections)
  }

  const openEdit = (section: SectionItem) => {
    setEditing(section)
    setForm({ titleRu: section.titleRu, titleEn: section.titleEn, contentRu: section.contentRu, contentEn: section.contentEn })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (editing) {
      setSections(prev => prev.map(s => s.id === editing.id ? { ...s, ...form } : s))
    }
    setDialogOpen(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Paintbrush className="w-5 h-5 text-youth" />
          {isRu ? 'Конструктор сайта' : 'Site Builder'}
        </h2>
        <Badge variant="outline" className="text-xs">
          {isRu ? 'Включено' : 'Active'}: {sections.filter(s => s.enabled).length}/{sections.length}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sections.map((section, idx) => {
          const Icon = section.icon
          return (
            <Card key={section.id} className={`relative overflow-hidden ${!section.enabled ? 'opacity-50' : ''}`}>
              <div className={`absolute top-0 left-0 w-1 h-full ${section.enabled ? 'bg-youth' : 'bg-gray-400'}`} />
              <div className="absolute top-2 right-2">
                <Badge variant="secondary" className="text-[10px]">#{idx + 1}</Badge>
              </div>
              <CardHeader className="pb-2 pl-5">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Icon className="w-4 h-4 text-youth" />
                  {isRu ? section.nameRu : section.nameEn}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-0.5 truncate">
                  {isRu ? section.titleRu : section.titleEn}
                </p>
              </CardHeader>
              <CardContent className="pl-5">
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                  {isRu ? section.contentRu : section.contentEn}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Switch checked={section.enabled} onCheckedChange={() => toggleEnabled(section.id)} />
                    <span className="text-xs text-muted-foreground">
                      {section.enabled ? (isRu ? 'Вкл' : 'On') : (isRu ? 'Выкл' : 'Off')}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveSection(section.id, 'up')}>
                      <ChevronUp className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => moveSection(section.id, 'down')}>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(section)}>
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Edit Dialog with RU/EN tabs */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <editing.icon className="w-4 h-4 text-youth" />
                  {isRu ? editing.nameRu : editing.nameEn}
                </DialogTitle>
              </DialogHeader>
              <Tabs defaultValue="ru">
                <TabsList className="w-full">
                  <TabsTrigger value="ru" className="flex-1">Русский</TabsTrigger>
                  <TabsTrigger value="en" className="flex-1">English</TabsTrigger>
                </TabsList>
                <TabsContent value="ru" className="mt-4 space-y-3">
                  <div>
                    <Label>{isRu ? 'Заголовок (RU)' : 'Title (RU)'}</Label>
                    <Input value={form.titleRu} onChange={(e) => setForm(p => ({ ...p, titleRu: e.target.value }))} />
                  </div>
                  <div>
                    <Label>{isRu ? 'Контент (RU)' : 'Content (RU)'}</Label>
                    <Textarea rows={4} value={form.contentRu} onChange={(e) => setForm(p => ({ ...p, contentRu: e.target.value }))} />
                  </div>
                </TabsContent>
                <TabsContent value="en" className="mt-4 space-y-3">
                  <div>
                    <Label>{isRu ? 'Заголовок (EN)' : 'Title (EN)'}</Label>
                    <Input value={form.titleEn} onChange={(e) => setForm(p => ({ ...p, titleEn: e.target.value }))} />
                  </div>
                  <div>
                    <Label>{isRu ? 'Контент (EN)' : 'Content (EN)'}</Label>
                    <Textarea rows={4} value={form.contentEn} onChange={(e) => setForm(p => ({ ...p, contentEn: e.target.value }))} />
                  </div>
                </TabsContent>
              </Tabs>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
                <Button onClick={handleSave}>{isRu ? 'Сохранить' : 'Save'}</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
