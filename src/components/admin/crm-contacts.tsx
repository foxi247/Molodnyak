'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Contact, Mail, Eye, Reply } from 'lucide-react'

type ContactStatus = 'new' | 'in_progress' | 'resolved' | 'closed'

interface ContactRequest {
  id: number
  name: string
  email: string
  subject: string
  source: string
  status: ContactStatus
  message: string
  createdAt: string
}

const statusConfig: Record<ContactStatus, { labelRu: string; labelEn: string; color: string }> = {
  new: { labelRu: 'Новый', labelEn: 'New', color: 'bg-blue-500/10 text-blue-600 border-blue-300' },
  in_progress: { labelRu: 'В работе', labelEn: 'In Progress', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-300' },
  resolved: { labelRu: 'Решён', labelEn: 'Resolved', color: 'bg-green-500/10 text-green-600 border-green-300' },
  closed: { labelRu: 'Закрыт', labelEn: 'Closed', color: 'bg-gray-500/10 text-gray-500 border-gray-300' },
}

const sourceLabels: Record<string, { ru: string; en: string }> = {
  website: { ru: 'Сайт', en: 'Website' },
  telegram: { ru: 'Telegram', en: 'Telegram' },
  instagram: { ru: 'Instagram', en: 'Instagram' },
  email: { ru: 'Email', en: 'Email' },
  phone: { ru: 'Телефон', en: 'Phone' },
}

const initialContacts: ContactRequest[] = [
  { id: 1, name: 'Ахмед Магомедов', email: 'ahmed@mail.ru', subject: 'Вопрос о программах', source: 'website', status: 'new', message: 'Здравствуйте! Хочу узнать подробнее о программе IT-направления.', createdAt: '2026-04-22' },
  { id: 2, name: 'Мария Петрова', email: 'maria@gmail.com', subject: 'Регистрация на хакатон', source: 'telegram', status: 'in_progress', message: 'Как зарегистрироваться на IT-хакатон?', createdAt: '2026-04-21' },
  { id: 3, name: 'Дмитрий Козлов', email: 'dmitry@yandex.ru', subject: 'Сотрудничество', source: 'email', status: 'resolved', message: 'Предлагаю сотрудничество от компании ТехноСтарт.', createdAt: '2026-04-20' },
  { id: 4, name: 'Фатима Алиева', email: 'fatima@mail.ru', subject: 'Волонтёрство', source: 'instagram', status: 'new', message: 'Хочу стать волонтёром в центре.', createdAt: '2026-04-19' },
  { id: 5, name: 'Артём Сидоров', email: 'artem@gmail.com', subject: 'Грант', source: 'phone', status: 'closed', message: 'Когда дедлайн по гранту Росмолодёжи?', createdAt: '2026-04-18' },
]

export function CrmContactsPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [contacts, setContacts] = useState<ContactRequest[]>(initialContacts)
  const [detailOpen, setDetailOpen] = useState(false)
  const [selectedContact, setSelectedContact] = useState<ContactRequest | null>(null)

  const openDetail = (contact: ContactRequest) => {
    setSelectedContact(contact)
    setDetailOpen(true)
  }

  const updateStatus = (id: number, status: ContactStatus) => {
    setContacts(prev => prev.map(c => c.id === id ? { ...c, status } : c))
    setSelectedContact(prev => prev && prev.id === id ? { ...prev, status } : prev)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Contact className="w-5 h-5 text-youth" />
          {isRu ? 'Контактные запросы' : 'Contact Requests'}
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          {Object.entries(statusConfig).map(([key, config]) => {
            const count = contacts.filter(c => c.status === key).length
            return (
              <Badge key={key} className={config.color} variant="outline">
                {isRu ? config.labelRu : config.labelEn}: {count}
              </Badge>
            )
          })}
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Имя' : 'Name'}</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>{isRu ? 'Тема' : 'Subject'}</TableHead>
                <TableHead>{isRu ? 'Источник' : 'Source'}</TableHead>
                <TableHead>{isRu ? 'Статус' : 'Status'}</TableHead>
                <TableHead>{isRu ? 'Дата' : 'Date'}</TableHead>
                <TableHead className="w-16">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contacts.map(contact => (
                <TableRow key={contact.id}>
                  <TableCell className="font-medium text-sm">{contact.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{contact.email}</TableCell>
                  <TableCell className="text-sm">{contact.subject}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {isRu ? sourceLabels[contact.source]?.ru : sourceLabels[contact.source]?.en}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusConfig[contact.status].color} variant="outline">
                      {isRu ? statusConfig[contact.status].labelRu : statusConfig[contact.status].labelEn}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{contact.createdAt}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDetail(contact)}>
                      <Eye className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-lg">
          {selectedContact && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Contact className="w-4 h-4 text-youth" />
                  {selectedContact.name}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-muted-foreground" />{selectedContact.email}</div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {isRu ? sourceLabels[selectedContact.source]?.ru : sourceLabels[selectedContact.source]?.en}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">{isRu ? 'Тема' : 'Subject'}</Label>
                  <p className="font-medium mt-0.5">{selectedContact.subject}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">{isRu ? 'Сообщение' : 'Message'}</Label>
                  <p className="text-sm mt-1 p-3 bg-muted/50 rounded-md">{selectedContact.message}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">{isRu ? 'Статус' : 'Status'}</Label>
                  <Select value={selectedContact.status} onValueChange={(v) => updateStatus(selectedContact.id, v as ContactStatus)}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusConfig).map(([key, cfg]) => (
                        <SelectItem key={key} value={key}>{isRu ? cfg.labelRu : cfg.labelEn}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDetailOpen(false)}>{isRu ? 'Закрыть' : 'Close'}</Button>
                <Button className="gap-2"><Reply className="w-4 h-4" />{isRu ? 'Ответить' : 'Reply'}</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
