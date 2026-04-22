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
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { HelpCircle, Plus, Edit3, Trash2, Globe, ChevronUp, ChevronDown } from 'lucide-react'

interface FaqItem {
  id: number
  questionRu: string
  questionEn: string
  answerRu: string
  answerEn: string
  category: string
  published: boolean
}

const initialFaqs: FaqItem[] = [
  { id: 1, questionRu: 'Как стать участником центра?', questionEn: 'How to become a member?', answerRu: 'Зарегистрируйтесь на сайте или посетите центр лично.', answerEn: 'Register on the website or visit the center in person.', category: 'general', published: true },
  { id: 2, questionRu: 'Есть ли возрастные ограничения?', questionEn: 'Are there age restrictions?', answerRu: 'Программы доступны для молодёжи от 14 до 35 лет.', answerEn: 'Programs are available for youth aged 14 to 35.', category: 'general', published: true },
  { id: 3, questionRu: 'Участие бесплатное?', questionEn: 'Is participation free?', answerRu: 'Да, большинство программ и мероприятий бесплатны.', answerEn: 'Yes, most programs and events are free.', category: 'general', published: true },
  { id: 4, questionRu: 'Как подать заявку на грант?', questionEn: 'How to apply for a grant?', answerRu: 'Перейдите в раздел "Возможности" и выберите грант.', answerEn: 'Go to the "Opportunities" section and select a grant.', category: 'programs', published: false },
]

export function CmsFaqPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaqs)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<FaqItem | null>(null)
  const [form, setForm] = useState({ questionRu: '', questionEn: '', answerRu: '', answerEn: '', category: 'general', published: true })

  const openCreate = () => { setEditing(null); setForm({ questionRu: '', questionEn: '', answerRu: '', answerEn: '', category: 'general', published: true }); setDialogOpen(true) }
  const openEdit = (item: FaqItem) => { setEditing(item); setForm({ questionRu: item.questionRu, questionEn: item.questionEn, answerRu: item.answerRu, answerEn: item.answerEn, category: item.category, published: item.published }); setDialogOpen(true) }
  const handleSave = () => {
    if (editing) { setFaqs(prev => prev.map(f => f.id === editing.id ? { ...f, ...form } : f)) }
    else { setFaqs(prev => [...prev, { id: Date.now(), ...form }]) }
    setDialogOpen(false)
  }
  const moveFaq = (id: number, dir: 'up' | 'down') => {
    const idx = faqs.findIndex(f => f.id === id)
    if ((dir === 'up' && idx === 0) || (dir === 'down' && idx === faqs.length - 1)) return
    const arr = [...faqs]; const s = dir === 'up' ? idx - 1 : idx + 1; [arr[idx], arr[s]] = [arr[s], arr[idx]]; setFaqs(arr)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2"><HelpCircle className="w-5 h-5 text-youth" />{isRu ? 'Управление FAQ' : 'FAQ Management'}</h2>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />{isRu ? 'Добавить' : 'Add'}</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">{isRu ? 'Порядок' : 'Order'}</TableHead>
                <TableHead>{isRu ? 'Вопрос' : 'Question'}</TableHead>
                <TableHead>{isRu ? 'Категория' : 'Category'}</TableHead>
                <TableHead>{isRu ? 'Опубликован' : 'Published'}</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {faqs.map((faq) => (
                <TableRow key={faq.id}>
                  <TableCell>
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveFaq(faq.id, 'up')} className="p-0.5 hover:text-youth"><ChevronUp className="w-3 h-3" /></button>
                      <button onClick={() => moveFaq(faq.id, 'down')} className="p-0.5 hover:text-youth"><ChevronDown className="w-3 h-3" /></button>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{isRu ? faq.questionRu : faq.questionEn}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{faq.category}</Badge></TableCell>
                  <TableCell><Switch checked={faq.published} onCheckedChange={() => setFaqs(prev => prev.map(f => f.id === faq.id ? { ...f, published: !f.published } : f))} /></TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(faq)}><Edit3 className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setFaqs(prev => prev.filter(f => f.id !== faq.id))}><Trash2 className="w-3.5 h-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? (isRu ? 'Редактировать' : 'Edit') : (isRu ? 'Добавить' : 'Add')} FAQ</DialogTitle></DialogHeader>
          <Tabs defaultValue="ru">
            <TabsList className="mb-4">
              <TabsTrigger value="ru" className="gap-1.5"><Globe className="w-3 h-3" />RU</TabsTrigger>
              <TabsTrigger value="en" className="gap-1.5"><Globe className="w-3 h-3" />EN</TabsTrigger>
            </TabsList>
            <TabsContent value="ru" className="space-y-4">
              <div><Label>Вопрос (RU)</Label><Input value={form.questionRu} onChange={(e) => setForm(p => ({ ...p, questionRu: e.target.value }))} /></div>
              <div><Label>Ответ (RU)</Label><Textarea rows={3} value={form.answerRu} onChange={(e) => setForm(p => ({ ...p, answerRu: e.target.value }))} /></div>
            </TabsContent>
            <TabsContent value="en" className="space-y-4">
              <div><Label>Question (EN)</Label><Input value={form.questionEn} onChange={(e) => setForm(p => ({ ...p, questionEn: e.target.value }))} /></div>
              <div><Label>Answer (EN)</Label><Textarea rows={3} value={form.answerEn} onChange={(e) => setForm(p => ({ ...p, answerEn: e.target.value }))} /></div>
            </TabsContent>
          </Tabs>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleSave}>{isRu ? 'Сохранить' : 'Save'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
