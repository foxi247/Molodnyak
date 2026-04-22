'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Plus, Edit3, Trash2, Lightbulb, Globe, Clock } from 'lucide-react'

interface OpportunityItem {
  id: number
  titleRu: string
  titleEn: string
  category: 'grants' | 'internships' | 'competitions' | 'scholarships' | 'training'
  deadline: string
  descriptionRu: string
  descriptionEn: string
  published: boolean
}

const initialOpportunities: OpportunityItem[] = [
  { id: 1, titleRu: 'Грант Росмолодёжи 2026', titleEn: 'Rosmolodezh Grant 2026', category: 'grants', deadline: '2026-06-30', descriptionRu: 'Подай заявку на грант до 500 000 ₽', descriptionEn: 'Apply for a grant up to 500,000 ₽', published: true },
  { id: 2, titleRu: 'Стажировка в Яндекс', titleEn: 'Yandex Internship', category: 'internships', deadline: '2026-05-15', descriptionRu: 'Летняя стажировка в Яндексе', descriptionEn: 'Summer internship at Yandex', published: true },
  { id: 3, titleRu: 'Конкурс &quot;Лидеры России&quot;', titleEn: 'Leaders of Russia Contest', category: 'competitions', deadline: '2026-07-01', descriptionRu: 'Всероссийский конкурс управленцев', descriptionEn: 'All-Russian management contest', published: true },
  { id: 4, titleRu: 'Стипендия Потанина', titleEn: 'Potanin Scholarship', category: 'scholarships', deadline: '2026-04-30', descriptionRu: 'Молодёжная стипендиальная программа', descriptionEn: 'Youth scholarship program', published: false },
  { id: 5, titleRu: 'Курс Python для начинающих', titleEn: 'Python Course for Beginners', category: 'training', deadline: '2026-05-20', descriptionRu: 'Бесплатный курс программирования', descriptionEn: 'Free programming course', published: true },
]

const oppCategories = [
  { value: 'all', labelRu: 'Все', labelEn: 'All' },
  { value: 'grants', labelRu: 'Гранты', labelEn: 'Grants' },
  { value: 'internships', labelRu: 'Стажировки', labelEn: 'Internships' },
  { value: 'competitions', labelRu: 'Конкурсы', labelEn: 'Competitions' },
  { value: 'scholarships', labelRu: 'Стипендии', labelEn: 'Scholarships' },
  { value: 'training', labelRu: 'Обучение', labelEn: 'Training' },
]

const categoryColors: Record<string, string> = {
  grants: 'bg-green-500/10 text-green-600 border-green-200',
  internships: 'bg-blue-500/10 text-blue-600 border-blue-200',
  competitions: 'bg-orange-500/10 text-orange-600 border-orange-200',
  scholarships: 'bg-purple-500/10 text-purple-600 border-purple-200',
  training: 'bg-cyan-500/10 text-cyan-600 border-cyan-200',
}

export function CmsOpportunitiesPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [opportunities, setOpportunities] = useState<OpportunityItem[]>(initialOpportunities)
  const [filter, setFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<OpportunityItem | null>(null)
  const [form, setForm] = useState({ titleRu: '', titleEn: '', category: 'grants' as OpportunityItem['category'], deadline: '', descriptionRu: '', descriptionEn: '', published: false })

  const filtered = filter === 'all' ? opportunities : opportunities.filter(o => o.category === filter)

  const openCreate = () => {
    setEditing(null)
    setForm({ titleRu: '', titleEn: '', category: 'grants', deadline: '', descriptionRu: '', descriptionEn: '', published: false })
    setDialogOpen(true)
  }

  const openEdit = (item: OpportunityItem) => {
    setEditing(item)
    setForm({ titleRu: item.titleRu, titleEn: item.titleEn, category: item.category, deadline: item.deadline, descriptionRu: item.descriptionRu, descriptionEn: item.descriptionEn, published: item.published })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (editing) {
      setOpportunities(prev => prev.map(o => o.id === editing.id ? { ...o, ...form } : o))
    } else {
      const newItem: OpportunityItem = {
        id: Math.max(...opportunities.map(o => o.id)) + 1,
        ...form,
      }
      setOpportunities(prev => [...prev, newItem])
    }
    setDialogOpen(false)
  }

  const deleteItem = (id: number) => {
    setOpportunities(prev => prev.filter(o => o.id !== id))
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-youth" />
          {isRu ? 'Управление возможностями' : 'Opportunities Management'}
        </h2>
        <div className="flex items-center gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              {oppCategories.map(c => (
                <SelectItem key={c.value} value={c.value}>{isRu ? c.labelRu : c.labelEn}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="w-4 h-4" />
            {isRu ? 'Создать' : 'Create'}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Название' : 'Title'}</TableHead>
                <TableHead>{isRu ? 'Категория' : 'Category'}</TableHead>
                <TableHead>{isRu ? 'Дедлайн' : 'Deadline'}</TableHead>
                <TableHead>{isRu ? 'Статус' : 'Status'}</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{isRu ? item.titleRu : item.titleEn}</TableCell>
                  <TableCell>
                    <Badge className={categoryColors[item.category]} variant="outline">
                      {oppCategories.find(c => c.value === item.category)?.[isRu ? 'labelRu' : 'labelEn']}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-sm text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.deadline}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge className={item.published ? 'bg-green-500/10 text-green-600 border-green-200' : 'bg-gray-500/10 text-gray-500 border-gray-200'} variant="outline">
                      {item.published ? (isRu ? 'Опубликовано' : 'Published') : (isRu ? 'Черновик' : 'Draft')}
                    </Badge>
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
            <DialogTitle>{editing ? (isRu ? 'Редактировать возможность' : 'Edit Opportunity') : (isRu ? 'Создать возможность' : 'Create Opportunity')}</DialogTitle>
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
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label>{isRu ? 'Категория' : 'Category'}</Label>
              <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v as OpportunityItem['category'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {oppCategories.filter(c => c.value !== 'all').map(c => (
                    <SelectItem key={c.value} value={c.value}>{isRu ? c.labelRu : c.labelEn}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{isRu ? 'Дедлайн' : 'Deadline'}</Label>
              <Input type="date" value={form.deadline} onChange={(e) => setForm(p => ({ ...p, deadline: e.target.value }))} />
            </div>
            <div className="flex items-end">
              <Button
                variant={form.published ? 'default' : 'outline'}
                onClick={() => setForm(p => ({ ...p, published: !p.published }))}
                className="w-full"
              >
                {form.published ? (isRu ? 'Опубликовано' : 'Published') : (isRu ? 'Черновик' : 'Draft')}
              </Button>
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
