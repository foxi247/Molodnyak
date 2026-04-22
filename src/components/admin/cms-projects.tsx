'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Slider } from '@/components/ui/slider'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Plus, Edit3, Trash2, FolderKanban, Globe } from 'lucide-react'

interface ProjectItem {
  id: number
  titleRu: string
  titleEn: string
  status: 'active' | 'completed' | 'planning'
  progress: number
  descriptionRu: string
  descriptionEn: string
  startDate: string
  endDate: string
}

const initialProjects: ProjectItem[] = [
  { id: 1, titleRu: 'Цифровая лаборатория', titleEn: 'Digital Lab', status: 'active', progress: 72, descriptionRu: 'Создание IT-лаборатории', descriptionEn: 'Creating IT lab', startDate: '2026-01-15', endDate: '2026-08-30' },
  { id: 2, titleRu: 'Молодёжный портал', titleEn: 'Youth Portal', status: 'active', progress: 45, descriptionRu: 'Веб-портал для молодёжи', descriptionEn: 'Web portal for youth', startDate: '2026-03-01', endDate: '2026-09-30' },
  { id: 3, titleRu: 'Коворкинг-пространство', titleEn: 'Coworking Space', status: 'planning', progress: 10, descriptionRu: 'Проект коворкинга', descriptionEn: 'Coworking project', startDate: '2026-06-01', endDate: '2026-12-31' },
  { id: 4, titleRu: 'Медиа-студия', titleEn: 'Media Studio', status: 'completed', progress: 100, descriptionRu: 'Оборудование студии', descriptionEn: 'Studio equipment', startDate: '2025-09-01', endDate: '2026-03-15' },
]

const statusColors: Record<string, string> = {
  active: 'bg-green-500/10 text-green-600 border-green-200',
  completed: 'bg-blue-500/10 text-blue-600 border-blue-200',
  planning: 'bg-yellow-500/10 text-yellow-600 border-yellow-200',
}

const statusLabels = {
  active: { ru: 'Активный', en: 'Active' },
  completed: { ru: 'Завершён', en: 'Completed' },
  planning: { ru: 'В разработке', en: 'Planning' },
}

export function CmsProjectsPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<ProjectItem | null>(null)
  const [form, setForm] = useState({ titleRu: '', titleEn: '', status: 'planning' as ProjectItem['status'], progress: 0, descriptionRu: '', descriptionEn: '', startDate: '', endDate: '' })

  const openCreate = () => {
    setEditing(null)
    setForm({ titleRu: '', titleEn: '', status: 'planning', progress: 0, descriptionRu: '', descriptionEn: '', startDate: '', endDate: '' })
    setDialogOpen(true)
  }

  const openEdit = (item: ProjectItem) => {
    setEditing(item)
    setForm({ titleRu: item.titleRu, titleEn: item.titleEn, status: item.status, progress: item.progress, descriptionRu: item.descriptionRu, descriptionEn: item.descriptionEn, startDate: item.startDate, endDate: item.endDate })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (editing) {
      setProjects(prev => prev.map(p => p.id === editing.id ? { ...p, ...form } : p))
    } else {
      const newItem: ProjectItem = {
        id: Math.max(...projects.map(p => p.id)) + 1,
        ...form,
      }
      setProjects(prev => [...prev, newItem])
    }
    setDialogOpen(false)
  }

  const deleteItem = (id: number) => {
    setProjects(prev => prev.filter(p => p.id !== id))
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <FolderKanban className="w-5 h-5 text-youth" />
          {isRu ? 'Управление проектами' : 'Project Management'}
        </h2>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="w-4 h-4" />
          {isRu ? 'Создать' : 'Create'}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Название' : 'Title'}</TableHead>
                <TableHead>{isRu ? 'Статус' : 'Status'}</TableHead>
                <TableHead>{isRu ? 'Прогресс' : 'Progress'}</TableHead>
                <TableHead>{isRu ? 'Период' : 'Period'}</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {projects.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{isRu ? item.titleRu : item.titleEn}</TableCell>
                  <TableCell>
                    <Badge className={statusColors[item.status]} variant="outline">
                      {isRu ? statusLabels[item.status].ru : statusLabels[item.status].en}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3 min-w-[160px]">
                      <Progress value={item.progress} className="h-2 flex-1" />
                      <span className="text-xs font-medium w-9 text-right">{item.progress}%</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {item.startDate} — {item.endDate}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(item)}>
                        <Edit3 className="w-3.5 h-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => deleteItem(item.id)}>
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? (isRu ? 'Редактировать проект' : 'Edit Project') : (isRu ? 'Создать проект' : 'Create Project')}</DialogTitle>
          </DialogHeader>
          <Tabs defaultValue="ru" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="ru" className="gap-1.5"><Globe className="w-3 h-3" />RU</TabsTrigger>
              <TabsTrigger value="en" className="gap-1.5"><Globe className="w-3 h-3" />EN</TabsTrigger>
            </TabsList>
            <TabsContent value="ru" className="space-y-4">
              <div>
                <Label>{isRu ? 'Название (RU)' : 'Title (RU)'}</Label>
                <Input value={form.titleRu} onChange={(e) => setForm(p => ({ ...p, titleRu: e.target.value }))} />
              </div>
              <div>
                <Label>{isRu ? 'Описание (RU)' : 'Description (RU)'}</Label>
                <Textarea rows={3} value={form.descriptionRu} onChange={(e) => setForm(p => ({ ...p, descriptionRu: e.target.value }))} />
              </div>
            </TabsContent>
            <TabsContent value="en" className="space-y-4">
              <div>
                <Label>{isRu ? 'Название (EN)' : 'Title (EN)'}</Label>
                <Input value={form.titleEn} onChange={(e) => setForm(p => ({ ...p, titleEn: e.target.value }))} />
              </div>
              <div>
                <Label>{isRu ? 'Описание (EN)' : 'Description (EN)'}</Label>
                <Textarea rows={3} value={form.descriptionEn} onChange={(e) => setForm(p => ({ ...p, descriptionEn: e.target.value }))} />
              </div>
            </TabsContent>
          </Tabs>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>{isRu ? 'Статус' : 'Status'}</Label>
              <Select value={form.status} onValueChange={(v) => setForm(p => ({ ...p, status: v as ProjectItem['status'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">{isRu ? 'В разработке' : 'Planning'}</SelectItem>
                  <SelectItem value="active">{isRu ? 'Активный' : 'Active'}</SelectItem>
                  <SelectItem value="completed">{isRu ? 'Завершён' : 'Completed'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{isRu ? 'Прогресс' : 'Progress'}: {form.progress}%</Label>
              <Slider value={[form.progress]} onValueChange={([v]) => setForm(p => ({ ...p, progress: v }))} max={100} step={5} className="mt-3" />
            </div>
            <div>
              <Label>{isRu ? 'Дата начала' : 'Start Date'}</Label>
              <Input type="date" value={form.startDate} onChange={(e) => setForm(p => ({ ...p, startDate: e.target.value }))} />
            </div>
            <div>
              <Label>{isRu ? 'Дата окончания' : 'End Date'}</Label>
              <Input type="date" value={form.endDate} onChange={(e) => setForm(p => ({ ...p, endDate: e.target.value }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleSave}>{isRu ? 'Сохранить' : 'Save'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
