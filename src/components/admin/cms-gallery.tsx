'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Plus, Edit3, Trash2, ImageIcon, Upload } from 'lucide-react'

interface GalleryItem {
  id: number
  titleRu: string
  titleEn: string
  category: string
  url: string
  type: 'photo' | 'video'
  date: string
}

const initialGallery: GalleryItem[] = [
  { id: 1, titleRu: 'Хакатон 2025', titleEn: 'Hackathon 2025', category: 'events', url: '/gallery/hackathon-2025.jpg', type: 'photo', date: '2025-11-15' },
  { id: 2, titleRu: 'Мастер-класс по робототехнике', titleEn: 'Robotics Workshop', category: 'education', url: '/gallery/robotics.jpg', type: 'photo', date: '2025-10-20' },
  { id: 3, titleRu: 'Обзор центра', titleEn: 'Center Tour', category: 'center', url: '/gallery/tour.mp4', type: 'video', date: '2025-09-01' },
  { id: 4, titleRu: 'Спортивный турнир', titleEn: 'Sports Tournament', category: 'sports', url: '/gallery/sports.jpg', type: 'photo', date: '2025-08-10' },
]

export function CmsGalleryPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [items, setItems] = useState<GalleryItem[]>(initialGallery)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ titleRu: '', titleEn: '', category: 'events', type: 'photo' as 'photo' | 'video' })

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-youth" />
          {isRu ? 'Управление галереей' : 'Gallery Management'}
        </h2>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Upload className="w-4 h-4" />
          {isRu ? 'Загрузить' : 'Upload'}
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Превью' : 'Preview'}</TableHead>
                <TableHead>{isRu ? 'Название' : 'Title'}</TableHead>
                <TableHead>{isRu ? 'Категория' : 'Category'}</TableHead>
                <TableHead>{isRu ? 'Тип' : 'Type'}</TableHead>
                <TableHead>{isRu ? 'Дата' : 'Date'}</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="w-12 h-12 rounded bg-muted flex items-center justify-center">
                      {item.type === 'photo' ? <ImageIcon className="w-5 h-5 text-muted-foreground" /> : <span className="text-xs">▶</span>}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{isRu ? item.titleRu : item.titleEn}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{item.category}</Badge></TableCell>
                  <TableCell>
                    <Badge className={item.type === 'photo' ? 'bg-blue-500/10 text-blue-600 border-blue-200' : 'bg-red-500/10 text-red-600 border-red-200'} variant="outline">
                      {item.type === 'photo' ? (isRu ? 'Фото' : 'Photo') : (isRu ? 'Видео' : 'Video')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{item.date}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Edit3 className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setItems(prev => prev.filter(i => i.id !== item.id))}>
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isRu ? 'Загрузить медиа' : 'Upload Media'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{isRu ? 'Название (RU)' : 'Title (RU)'}</Label>
              <Input value={form.titleRu} onChange={(e) => setForm(p => ({ ...p, titleRu: e.target.value }))} />
            </div>
            <div>
              <Label>{isRu ? 'Название (EN)' : 'Title (EN)'}</Label>
              <Input value={form.titleEn} onChange={(e) => setForm(p => ({ ...p, titleEn: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>{isRu ? 'Категория' : 'Category'}</Label>
                <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="events">{isRu ? 'Мероприятия' : 'Events'}</SelectItem>
                    <SelectItem value="education">{isRu ? 'Образование' : 'Education'}</SelectItem>
                    <SelectItem value="sports">{isRu ? 'Спорт' : 'Sports'}</SelectItem>
                    <SelectItem value="center">{isRu ? 'Центр' : 'Center'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>{isRu ? 'Тип' : 'Type'}</Label>
                <Select value={form.type} onValueChange={(v) => setForm(p => ({ ...p, type: v as 'photo' | 'video' }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photo">{isRu ? 'Фото' : 'Photo'}</SelectItem>
                    <SelectItem value="video">{isRu ? 'Видео' : 'Video'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">{isRu ? 'Перетащите файл сюда' : 'Drag file here'}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={() => setDialogOpen(false)}>{isRu ? 'Загрузить' : 'Upload'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
