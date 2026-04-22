'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import {
  Plus,
  Edit3,
  FileText,
  Globe,
  LayoutDashboard,
  Info,
  List,
  Mail,
} from 'lucide-react'

interface PageItem {
  id: number
  slug: string
  type: string
  titleRu: string
  titleEn: string
  enabled: boolean
  updatedAt: string
}

const initialPages: PageItem[] = [
  { id: 1, slug: '/', type: 'landing', titleRu: 'Главная', titleEn: 'Home', enabled: true, updatedAt: '2026-04-20' },
  { id: 2, slug: '/about', type: 'info', titleRu: 'О центре', titleEn: 'About', enabled: true, updatedAt: '2026-04-19' },
  { id: 3, slug: '/programs', type: 'listing', titleRu: 'Программы', titleEn: 'Programs', enabled: true, updatedAt: '2026-04-18' },
  { id: 4, slug: '/events', type: 'listing', titleRu: 'Мероприятия', titleEn: 'Events', enabled: true, updatedAt: '2026-04-17' },
  { id: 5, slug: '/news', type: 'listing', titleRu: 'Новости', titleEn: 'News', enabled: true, updatedAt: '2026-04-16' },
  { id: 6, slug: '/contact', type: 'form', titleRu: 'Контакты', titleEn: 'Contact', enabled: false, updatedAt: '2026-04-15' },
]

const typeIcons: Record<string, React.ElementType> = {
  landing: LayoutDashboard,
  info: Info,
  listing: List,
  form: Mail,
}

const typeLabels: Record<string, { ru: string; en: string }> = {
  landing: { ru: 'Главная', en: 'Landing' },
  info: { ru: 'Информация', en: 'Info' },
  listing: { ru: 'Список', en: 'Listing' },
  form: { ru: 'Форма', en: 'Form' },
}

export function CmsPagesPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [pages, setPages] = useState<PageItem[]>(initialPages)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingPage, setEditingPage] = useState<PageItem | null>(null)
  const [form, setForm] = useState({
    slug: '',
    type: 'info',
    titleRu: '',
    titleEn: '',
    enabled: true,
  })

  const openCreate = () => {
    setEditingPage(null)
    setForm({ slug: '', type: 'info', titleRu: '', titleEn: '', enabled: true })
    setDialogOpen(true)
  }

  const openEdit = (page: PageItem) => {
    setEditingPage(page)
    setForm({
      slug: page.slug,
      type: page.type,
      titleRu: page.titleRu,
      titleEn: page.titleEn,
      enabled: page.enabled,
    })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (editingPage) {
      setPages(prev =>
        prev.map(p =>
          p.id === editingPage.id
            ? { ...p, ...form, updatedAt: new Date().toISOString().split('T')[0] }
            : p
        )
      )
    } else {
      const newPage: PageItem = {
        id: Math.max(...pages.map(p => p.id)) + 1,
        ...form,
        updatedAt: new Date().toISOString().split('T')[0],
      }
      setPages(prev => [...prev, newPage])
    }
    setDialogOpen(false)
  }

  const toggleEnabled = (id: number) => {
    setPages(prev => prev.map(p => (p.id === id ? { ...p, enabled: !p.enabled } : p)))
  }

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-xl font-semibold flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-purple-500/10">
              <FileText className="w-5 h-5 text-purple-500" />
            </div>
            {isRu ? 'Управление страницами' : 'Page Management'}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {isRu ? `${pages.length} страниц на сайте` : `${pages.length} pages on the site`}
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2 bg-purple-600 hover:bg-purple-700 text-white">
          <Plus className="w-4 h-4" />
          {isRu ? 'Добавить страницу' : 'Add Page'}
        </Button>
      </div>

      {/* Table */}
      <Card className="overflow-hidden border-border/50 shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="font-semibold">{isRu ? 'Заголовок' : 'Title'}</TableHead>
                <TableHead className="font-semibold">Slug</TableHead>
                <TableHead className="font-semibold">{isRu ? 'Тип' : 'Type'}</TableHead>
                <TableHead className="font-semibold">{isRu ? 'Статус' : 'Status'}</TableHead>
                <TableHead className="font-semibold">{isRu ? 'Обновлено' : 'Last Updated'}</TableHead>
                <TableHead className="font-semibold w-20">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pages.map((page, idx) => {
                const TypeIcon = typeIcons[page.type] || Info
                return (
                  <motion.tr
                    key={page.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.04 }}
                    className="group"
                  >
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-md bg-purple-500/10 shrink-0">
                          <TypeIcon className="w-4 h-4 text-purple-500" />
                        </div>
                        <span className="font-medium">{isRu ? page.titleRu : page.titleEn}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs font-mono bg-muted/60 px-2 py-0.5 rounded text-muted-foreground">
                        {page.slug}
                      </code>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs border-purple-200 text-purple-600 bg-purple-500/5">
                        {isRu ? typeLabels[page.type]?.ru : typeLabels[page.type]?.en}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={page.enabled}
                          onCheckedChange={() => toggleEnabled(page.id)}
                          className="data-[state=checked]:bg-purple-600"
                        />
                        <span className={`text-xs ${page.enabled ? 'text-green-600' : 'text-muted-foreground'}`}>
                          {page.enabled ? (isRu ? 'Вкл' : 'On') : (isRu ? 'Выкл' : 'Off')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{page.updatedAt}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-purple-500/10 hover:text-purple-600"
                        onClick={() => openEdit(page)}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </motion.tr>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-purple-500/10">
                <FileText className="w-4 h-4 text-purple-500" />
              </div>
              {editingPage ? (isRu ? 'Редактировать страницу' : 'Edit Page') : (isRu ? 'Добавить страницу' : 'Add Page')}
            </DialogTitle>
          </DialogHeader>

          <Tabs defaultValue="ru" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="ru" className="gap-1.5">
                <Globe className="w-3 h-3" />Русский
              </TabsTrigger>
              <TabsTrigger value="en" className="gap-1.5">
                <Globe className="w-3 h-3" />English
              </TabsTrigger>
            </TabsList>
            <TabsContent value="ru" className="space-y-4">
              <div>
                <Label>{isRu ? 'Заголовок (RU)' : 'Title (RU)'}</Label>
                <Input
                  value={form.titleRu}
                  onChange={(e) => setForm(prev => ({ ...prev, titleRu: e.target.value }))}
                  placeholder={isRu ? 'Введите заголовок на русском' : 'Enter title in Russian'}
                  className="mt-1.5"
                />
              </div>
            </TabsContent>
            <TabsContent value="en" className="space-y-4">
              <div>
                <Label>{isRu ? 'Заголовок (EN)' : 'Title (EN)'}</Label>
                <Input
                  value={form.titleEn}
                  onChange={(e) => setForm(prev => ({ ...prev, titleEn: e.target.value }))}
                  placeholder="Enter title in English"
                  className="mt-1.5"
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Slug</Label>
              <Input
                value={form.slug}
                onChange={(e) => setForm(prev => ({ ...prev, slug: e.target.value }))}
                placeholder="/page-slug"
                className="mt-1.5 font-mono"
              />
            </div>
            <div>
              <Label>{isRu ? 'Тип страницы' : 'Page Type'}</Label>
              <Select value={form.type} onValueChange={(v) => setForm(prev => ({ ...prev, type: v }))}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="landing">Landing</SelectItem>
                  <SelectItem value="info">Info</SelectItem>
                  <SelectItem value="listing">Listing</SelectItem>
                  <SelectItem value="form">Form</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              {isRu ? 'Отмена' : 'Cancel'}
            </Button>
            <Button onClick={handleSave} className="bg-purple-600 hover:bg-purple-700 text-white">
              {isRu ? 'Сохранить' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
