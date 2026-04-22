'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Plus, Edit3, Trash2, Newspaper, Globe, Star, StarOff, Loader2,
} from 'lucide-react'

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
  isPublished: boolean
  publishedAt: string | null
  createdAt: string
  translations: NewsTranslation[]
}

const categories = [
  { value: 'all', labelRu: 'Все', labelEn: 'All' },
  { value: 'announcement', labelRu: 'Анонс', labelEn: 'Announcement' },
  { value: 'technology', labelRu: 'Технологии', labelEn: 'Technology' },
  { value: 'community', labelRu: 'Сообщество', labelEn: 'Community' },
  { value: 'education', labelRu: 'Образование', labelEn: 'Education' },
  { value: 'sports', labelRu: 'Спорт', labelEn: 'Sports' },
  { value: 'general', labelRu: 'Общее', labelEn: 'General' },
]

const categoryColors: Record<string, string> = {
  announcement: 'bg-orange-500/10 text-orange-600 border-orange-200',
  technology: 'bg-purple-500/10 text-purple-600 border-purple-200',
  community: 'bg-green-500/10 text-green-600 border-green-200',
  education: 'bg-cyan-500/10 text-cyan-600 border-cyan-200',
  sports: 'bg-amber-500/10 text-amber-600 border-amber-200',
  general: 'bg-gray-500/10 text-gray-600 border-gray-200',
}

const emptyForm = {
  slug: '',
  category: 'announcement',
  isFeatured: false,
  isPublished: false,
  titleRu: '', titleEn: '',
  excerptRu: '', excerptEn: '',
  contentRu: '', contentEn: '',
}

export function CmsNewsPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [news, setNews] = useState<NewsItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [filter, setFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<NewsItem | null>(null)
  const [form, setForm] = useState(emptyForm)

  const fetchNews = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/news')
      const data = await res.json()
      setNews(data.data || data.news || [])
    } catch (err) {
      console.error('Failed to fetch news:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchNews() }, [fetchNews])

  const filtered = filter === 'all' ? news : news.filter(n => n.category === filter)

  const getTitle = (item: NewsItem) => {
    const tr = item.translations.find(t => t.locale === locale)
    return tr?.title || item.translations[0]?.title || '(без заголовка)'
  }

  const getExcerpt = (item: NewsItem) => {
    const tr = item.translations.find(t => t.locale === locale)
    return tr?.excerpt || item.translations[0]?.excerpt || ''
  }

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setDialogOpen(true)
  }

  const openEdit = (item: NewsItem) => {
    setEditing(item)
    const trRu = item.translations.find(t => t.locale === 'ru')
    const trEn = item.translations.find(t => t.locale === 'en')
    setForm({
      slug: item.slug,
      category: item.category,
      isFeatured: item.isFeatured,
      isPublished: item.isPublished,
      titleRu: trRu?.title || '', titleEn: trEn?.title || '',
      excerptRu: trRu?.excerpt || '', excerptEn: trEn?.excerpt || '',
      contentRu: trRu?.content || '', contentEn: trEn?.content || '',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const translations = [
        { locale: 'ru', title: form.titleRu, excerpt: form.excerptRu, content: form.contentRu },
        { locale: 'en', title: form.titleEn, excerpt: form.excerptEn, content: form.contentEn },
      ].filter(t => t.title) // Only include translations with a title

      const slug = form.slug || form.titleRu?.toLowerCase().replace(/[^a-zа-я0-9]+/gi, '-').replace(/^-|-$/g, '') || `news-${Date.now()}`

      if (editing) {
        await fetch('/api/news', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            id: editing.id,
            slug,
            category: form.category,
            isFeatured: form.isFeatured,
            isPublished: form.isPublished,
            translations,
          }),
        })
      } else {
        await fetch('/api/news', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug,
            category: form.category,
            isFeatured: form.isFeatured,
            isPublished: form.isPublished,
            translations,
          }),
        })
      }
      setDialogOpen(false)
      fetchNews()
    } catch (err) {
      console.error('Failed to save:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(isRu ? 'Удалить эту новость?' : 'Delete this news?')) return
    try {
      await fetch('/api/news', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      fetchNews()
    } catch (err) {
      console.error('Failed to delete:', err)
    }
  }

  const togglePublished = async (item: NewsItem) => {
    try {
      await fetch('/api/news', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, isPublished: !item.isPublished }),
      })
      fetchNews()
    } catch (err) {
      console.error('Failed to toggle:', err)
    }
  }

  const toggleFeatured = async (item: NewsItem) => {
    try {
      await fetch('/api/news', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: item.id, isFeatured: !item.isFeatured }),
      })
      fetchNews()
    } catch (err) {
      console.error('Failed to toggle:', err)
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-500/10">
              <Newspaper className="w-5 h-5 text-purple-500" />
            </div>
            {isRu ? 'Управление новостями' : 'News Management'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {loading ? (isRu ? 'Загрузка...' : 'Loading...') : 
              isRu ? `${news.filter(n => n.isPublished).length} опубликовано из ${news.length}` : `${news.filter(n => n.isPublished).length} published of ${news.length}`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map(c => (
                <SelectItem key={c.value} value={c.value}>
                  {isRu ? c.labelRu : c.labelEn}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={openCreate} className="gap-2 bg-purple-600 hover:bg-purple-700 text-white">
            <Plus className="w-4 h-4" />
            {isRu ? 'Добавить новость' : 'Add News'}
          </Button>
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-border/50 shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 text-purple-500 animate-spin" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="font-semibold">{isRu ? 'Заголовок' : 'Title'}</TableHead>
                  <TableHead className="font-semibold">{isRu ? 'Категория' : 'Category'}</TableHead>
                  <TableHead className="font-semibold">{isRu ? 'Избранное' : 'Featured'}</TableHead>
                  <TableHead className="font-semibold">{isRu ? 'Статус' : 'Published'}</TableHead>
                  <TableHead className="font-semibold w-20">{isRu ? 'Действия' : 'Actions'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((item) => (
                  <TableRow key={item.id} className="group">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {item.isFeatured && <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />}
                        <span className="font-medium">{getTitle(item)}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={categoryColors[item.category] || 'bg-gray-500/10 text-gray-600 border-gray-200'} variant="outline">
                        {categories.find(c => c.value === item.category)?.[isRu ? 'labelRu' : 'labelEn'] || item.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <button onClick={() => toggleFeatured(item)} className="hover:scale-110 transition-transform">
                        {item.isFeatured ? <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> : <StarOff className="w-4 h-4 text-muted-foreground/40" />}
                      </button>
                    </TableCell>
                    <TableCell>
                      <button onClick={() => togglePublished(item)} className="hover:opacity-80 transition-opacity">
                        <Badge
                          className={item.isPublished ? 'bg-green-500/10 text-green-600 border-green-200' : 'bg-gray-500/10 text-gray-500 border-gray-200'}
                          variant="outline"
                        >
                          {item.isPublished ? (isRu ? 'Опубликовано' : 'Published') : (isRu ? 'Черновик' : 'Draft')}
                        </Badge>
                      </button>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-500/10 hover:text-purple-600" onClick={() => openEdit(item)}>
                          <Edit3 className="w-3.5 h-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-destructive" onClick={() => handleDelete(item.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-purple-500/10">
                <Newspaper className="w-4 h-4 text-purple-500" />
              </div>
              {editing ? (isRu ? 'Редактировать новость' : 'Edit News') : (isRu ? 'Добавить новость' : 'Add News')}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="ru" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="ru" className="gap-1.5"><Globe className="w-3 h-3" />RU</TabsTrigger>
              <TabsTrigger value="en" className="gap-1.5"><Globe className="w-3 h-3" />EN</TabsTrigger>
            </TabsList>
            <TabsContent value="ru" className="space-y-4">
              <div>
                <Label>{isRu ? 'Заголовок (RU)' : 'Title (RU)'} *</Label>
                <Input value={form.titleRu} onChange={(e) => setForm(p => ({ ...p, titleRu: e.target.value }))} className="mt-1.5" placeholder={isRu ? 'Введите заголовок на русском' : 'Enter title in Russian'} />
              </div>
              <div>
                <Label>{isRu ? 'Анонс (RU)' : 'Excerpt (RU)'}</Label>
                <Textarea rows={2} value={form.excerptRu} onChange={(e) => setForm(p => ({ ...p, excerptRu: e.target.value }))} className="mt-1.5" />
              </div>
              <div>
                <Label>{isRu ? 'Содержание (RU)' : 'Content (RU)'}</Label>
                <Textarea rows={4} value={form.contentRu} onChange={(e) => setForm(p => ({ ...p, contentRu: e.target.value }))} className="mt-1.5" />
              </div>
            </TabsContent>
            <TabsContent value="en" className="space-y-4">
              <div>
                <Label>{isRu ? 'Заголовок (EN)' : 'Title (EN)'}</Label>
                <Input value={form.titleEn} onChange={(e) => setForm(p => ({ ...p, titleEn: e.target.value }))} className="mt-1.5" placeholder="Enter title in English" />
              </div>
              <div>
                <Label>{isRu ? 'Анонс (EN)' : 'Excerpt (EN)'}</Label>
                <Textarea rows={2} value={form.excerptEn} onChange={(e) => setForm(p => ({ ...p, excerptEn: e.target.value }))} className="mt-1.5" />
              </div>
              <div>
                <Label>{isRu ? 'Содержание (EN)' : 'Content (EN)'}</Label>
                <Textarea rows={4} value={form.contentEn} onChange={(e) => setForm(p => ({ ...p, contentEn: e.target.value }))} className="mt-1.5" />
              </div>
            </TabsContent>
          </Tabs>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{isRu ? 'Категория' : 'Category'}</Label>
              <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v }))}>
                <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.filter(c => c.value !== 'all').map(c => (
                    <SelectItem key={c.value} value={c.value}>{isRu ? c.labelRu : c.labelEn}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-6 pb-1">
              <div className="flex items-center gap-2">
                <Switch checked={form.isFeatured} onCheckedChange={(v) => setForm(p => ({ ...p, isFeatured: v }))} className="data-[state=checked]:bg-amber-500" />
                <Label className="flex items-center gap-1 text-sm"><Star className="w-3 h-3" />{isRu ? 'Избранное' : 'Featured'}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={form.isPublished} onCheckedChange={(v) => setForm(p => ({ ...p, isPublished: v }))} className="data-[state=checked]:bg-green-600" />
                <Label className="text-sm">{isRu ? 'Опубликовать' : 'Publish'}</Label>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-purple-600 hover:bg-purple-700 text-white">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isRu ? 'Сохранить' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
