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
import { Plus, Edit3, Trash2, CalendarDays, Globe, Users } from 'lucide-react'

interface EventItem {
  id: number
  titleRu: string
  titleEn: string
  category: string
  date: string
  location: string
  registrationOpen: boolean
  registrationCount: number
  maxCapacity: number
  descriptionRu: string
  descriptionEn: string
}

const initialEvents: EventItem[] = [
  { id: 1, titleRu: 'IT-хакатон 2026', titleEn: 'IT Hackathon 2026', category: 'technology', date: '2026-05-15', location: 'МЦ Дербент', registrationOpen: true, registrationCount: 45, maxCapacity: 80, descriptionRu: '24-часовой хакатон', descriptionEn: '24-hour hackathon' },
  { id: 2, titleRu: 'Мастер-класс по робототехнике', titleEn: 'Robotics Workshop', category: 'technology', date: '2026-05-10', location: 'Лаборатория', registrationOpen: true, registrationCount: 20, maxCapacity: 30, descriptionRu: 'Основы робототехники', descriptionEn: 'Robotics basics' },
  { id: 3, titleRu: 'Спортивный турнир', titleEn: 'Sports Tournament', category: 'sports', date: '2026-05-20', location: 'Стадион', registrationOpen: false, registrationCount: 64, maxCapacity: 64, descriptionRu: 'Ежегодный турнир', descriptionEn: 'Annual tournament' },
  { id: 4, titleRu: 'Арт-вечеринка', titleEn: 'Art Party', category: 'art', date: '2026-05-25', location: 'Творческая мастерская', registrationOpen: true, registrationCount: 12, maxCapacity: 40, descriptionRu: 'Творческий вечер', descriptionEn: 'Creative evening' },
  { id: 5, titleRu: 'Лекция о предпринимательстве', titleEn: 'Entrepreneurship Lecture', category: 'entrepreneurship', date: '2026-05-08', location: 'Конференц-зал', registrationOpen: true, registrationCount: 30, maxCapacity: 50, descriptionRu: 'Как начать свой бизнес', descriptionEn: 'How to start a business' },
]

const eventCategories = [
  { value: 'all', labelRu: 'Все', labelEn: 'All' },
  { value: 'technology', labelRu: 'Технологии', labelEn: 'Technology' },
  { value: 'sports', labelRu: 'Спорт', labelEn: 'Sports' },
  { value: 'art', labelRu: 'Искусство', labelEn: 'Art' },
  { value: 'entrepreneurship', labelRu: 'Предпринимательство', labelEn: 'Entrepreneurship' },
  { value: 'education', labelRu: 'Образование', labelEn: 'Education' },
]

export function CmsEventsPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [events, setEvents] = useState<EventItem[]>(initialEvents)
  const [filter, setFilter] = useState('all')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<EventItem | null>(null)
  const [form, setForm] = useState({ titleRu: '', titleEn: '', category: 'technology', date: '', location: '', registrationOpen: true, maxCapacity: 50, descriptionRu: '', descriptionEn: '' })

  const filtered = filter === 'all' ? events : events.filter(e => e.category === filter)

  const openCreate = () => {
    setEditing(null)
    setForm({ titleRu: '', titleEn: '', category: 'technology', date: '', location: '', registrationOpen: true, maxCapacity: 50, descriptionRu: '', descriptionEn: '' })
    setDialogOpen(true)
  }

  const openEdit = (item: EventItem) => {
    setEditing(item)
    setForm({ titleRu: item.titleRu, titleEn: item.titleEn, category: item.category, date: item.date, location: item.location, registrationOpen: item.registrationOpen, maxCapacity: item.maxCapacity, descriptionRu: item.descriptionRu, descriptionEn: item.descriptionEn })
    setDialogOpen(true)
  }

  const handleSave = () => {
    if (editing) {
      setEvents(prev => prev.map(e => e.id === editing.id ? { ...e, ...form } : e))
    } else {
      const newItem: EventItem = {
        id: Math.max(...events.map(e => e.id)) + 1,
        ...form,
        registrationCount: 0,
      }
      setEvents(prev => [...prev, newItem])
    }
    setDialogOpen(false)
  }

  const deleteItem = (id: number) => {
    setEvents(prev => prev.filter(e => e.id !== id))
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-youth" />
          {isRu ? 'Управление мероприятиями' : 'Event Management'}
        </h2>
        <div className="flex items-center gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              {eventCategories.map(c => (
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
                <TableHead>{isRu ? 'Дата' : 'Date'}</TableHead>
                <TableHead>{isRu ? 'Название' : 'Title'}</TableHead>
                <TableHead>{isRu ? 'Категория' : 'Category'}</TableHead>
                <TableHead>{isRu ? 'Место' : 'Location'}</TableHead>
                <TableHead>{isRu ? 'Регистрация' : 'Registration'}</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="text-sm">{item.date}</TableCell>
                  <TableCell className="font-medium">{isRu ? item.titleRu : item.titleEn}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs capitalize">{item.category}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.location}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Badge className={item.registrationOpen ? 'bg-green-500/10 text-green-600 border-green-200' : 'bg-red-500/10 text-red-500 border-red-200'} variant="outline">
                        {item.registrationOpen ? (isRu ? 'Открыта' : 'Open') : (isRu ? 'Закрыта' : 'Closed')}
                      </Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Users className="w-3 h-3" />{item.registrationCount}/{item.maxCapacity}
                      </span>
                    </div>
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
            <DialogTitle>{editing ? (isRu ? 'Редактировать мероприятие' : 'Edit Event') : (isRu ? 'Создать мероприятие' : 'Create Event')}</DialogTitle>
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
              <Label>{isRu ? 'Категория' : 'Category'}</Label>
              <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {eventCategories.filter(c => c.value !== 'all').map(c => (
                    <SelectItem key={c.value} value={c.value}>{isRu ? c.labelRu : c.labelEn}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{isRu ? 'Дата' : 'Date'}</Label>
              <Input type="date" value={form.date} onChange={(e) => setForm(p => ({ ...p, date: e.target.value }))} />
            </div>
            <div>
              <Label>{isRu ? 'Место' : 'Location'}</Label>
              <Input value={form.location} onChange={(e) => setForm(p => ({ ...p, location: e.target.value }))} />
            </div>
            <div>
              <Label>{isRu ? 'Макс. участников' : 'Max Capacity'}</Label>
              <Input type="number" value={form.maxCapacity} onChange={(e) => setForm(p => ({ ...p, maxCapacity: parseInt(e.target.value) || 0 }))} />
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
