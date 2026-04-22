'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Target, Plus, X, Mail, Phone, Clock, User, StickyNote } from 'lucide-react'

type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'converted' | 'lost'

interface LeadNote {
  id: number
  text: string
  date: string
}

interface Lead {
  id: number
  name: string
  email: string
  source: string
  status: LeadStatus
  value: number
  assignedTo: string
  notes: LeadNote[]
  createdAt: string
}

const statusConfig: Record<LeadStatus, { labelRu: string; labelEn: string; color: string; bg: string }> = {
  new: { labelRu: 'Новый', labelEn: 'New', color: 'text-blue-500', bg: 'bg-blue-500/10 border-blue-300' },
  contacted: { labelRu: 'Контакт', labelEn: 'Contacted', color: 'text-cyan-500', bg: 'bg-cyan-500/10 border-cyan-300' },
  qualified: { labelRu: 'Квалификация', labelEn: 'Qualified', color: 'text-yellow-500', bg: 'bg-yellow-500/10 border-yellow-300' },
  proposal: { labelRu: 'Предложение', labelEn: 'Proposal', color: 'text-orange-500', bg: 'bg-orange-500/10 border-orange-300' },
  converted: { labelRu: 'Конверсия', labelEn: 'Converted', color: 'text-green-500', bg: 'bg-green-500/10 border-green-300' },
  lost: { labelRu: 'Потерян', labelEn: 'Lost', color: 'text-red-500', bg: 'bg-red-500/10 border-red-300' },
}

const filterTabs: { key: string; labelRu: string; labelEn: string }[] = [
  { key: 'all', labelRu: 'Все', labelEn: 'All' },
  { key: 'new', labelRu: 'Новые', labelEn: 'New' },
  { key: 'contacted', labelRu: 'Контакт', labelEn: 'Contacted' },
  { key: 'qualified', labelRu: 'Квалиф.', labelEn: 'Qualified' },
  { key: 'proposal', labelRu: 'Предложение', labelEn: 'Proposal' },
  { key: 'converted', labelRu: 'Конверсия', labelEn: 'Converted' },
  { key: 'lost', labelRu: 'Потерян', labelEn: 'Lost' },
]

const initialLeads: Lead[] = [
  { id: 1, name: 'Ахмед Магомедов', email: 'ahmed@mail.ru', source: 'website', status: 'new', value: 15000, assignedTo: 'Мария', notes: [], createdAt: '2026-04-20' },
  { id: 2, name: 'Мария Иванова', email: 'maria@gmail.com', source: 'instagram', status: 'contacted', value: 25000, assignedTo: 'Админ', notes: [{ id: 1, text: 'Позвонил, интересуется IT-курсами', date: '2026-04-21' }], createdAt: '2026-04-18' },
  { id: 3, name: 'Дмитрий Козлов', email: 'dmitry@yandex.ru', source: 'telegram', status: 'qualified', value: 50000, assignedTo: 'Админ', notes: [{ id: 2, text: 'Квалифицирован как перспективный лид', date: '2026-04-19' }], createdAt: '2026-04-15' },
  { id: 4, name: 'Фатима Алиева', email: 'fatima@mail.ru', source: 'referral', status: 'proposal', value: 35000, assignedTo: 'Мария', notes: [], createdAt: '2026-04-12' },
  { id: 5, name: 'Артём Петров', email: 'artem@gmail.com', source: 'website', status: 'converted', value: 80000, assignedTo: 'Админ', notes: [{ id: 3, text: 'Успешная конверсия!', date: '2026-04-22' }], createdAt: '2026-04-10' },
  { id: 6, name: 'Елена Сидорова', email: 'elena@yandex.ru', source: 'instagram', status: 'lost', value: 10000, assignedTo: 'Мария', notes: [], createdAt: '2026-04-08' },
  { id: 7, name: 'Тимур Гасанов', email: 'timur@mail.ru', source: 'telegram', status: 'new', value: 20000, assignedTo: '', notes: [], createdAt: '2026-04-21' },
  { id: 8, name: 'Нармина Керимова', email: 'narmina@gmail.com', source: 'website', status: 'contacted', value: 18000, assignedTo: 'Админ', notes: [], createdAt: '2026-04-19' },
]

const sourceLabels: Record<string, { ru: string; en: string }> = {
  website: { ru: 'Сайт', en: 'Website' },
  instagram: { ru: 'Instagram', en: 'Instagram' },
  telegram: { ru: 'Telegram', en: 'Telegram' },
  referral: { ru: 'Реферал', en: 'Referral' },
}

export function CrmLeadsPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [statusFilter, setStatusFilter] = useState('all')
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [noteText, setNoteText] = useState('')

  const filteredLeads = statusFilter === 'all'
    ? leads
    : leads.filter(l => l.status === statusFilter)

  const openLead = (lead: Lead) => {
    setSelectedLead(lead)
    setSheetOpen(true)
  }

  const addNote = () => {
    if (!selectedLead || !noteText.trim()) return
    const newNote: LeadNote = { id: Date.now(), text: noteText, date: new Date().toISOString().split('T')[0] }
    setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, notes: [...l.notes, newNote] } : l))
    setSelectedLead(prev => prev ? { ...prev, notes: [...prev.notes, newNote] } : null)
    setNoteText('')
  }

  const updateStatus = (leadId: number, status: LeadStatus) => {
    setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status } : l))
    setSelectedLead(prev => prev && prev.id === leadId ? { ...prev, status } : prev)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Target className="w-5 h-5 text-youth" />
          {isRu ? 'Управление лидами' : 'Lead Management'}
        </h2>
        <Badge variant="secondary" className="text-xs">
          {filteredLeads.length} {isRu ? 'лидов' : 'leads'}
        </Badge>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map(tab => (
          <Button
            key={tab.key}
            variant={statusFilter === tab.key ? 'default' : 'outline'}
            size="sm"
            className="h-8 text-xs"
            onClick={() => setStatusFilter(tab.key)}
          >
            {isRu ? tab.labelRu : tab.labelEn}
            {tab.key !== 'all' && (
              <span className="ml-1.5 text-[10px] opacity-70">
                {leads.filter(l => l.status === tab.key).length}
              </span>
            )}
          </Button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Имя' : 'Name'}</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>{isRu ? 'Источник' : 'Source'}</TableHead>
                <TableHead>{isRu ? 'Статус' : 'Status'}</TableHead>
                <TableHead>{isRu ? 'Сумма' : 'Value'}</TableHead>
                <TableHead>{isRu ? 'Ответственный' : 'Assigned'}</TableHead>
                <TableHead className="w-16"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.map(lead => (
                <TableRow key={lead.id} className="cursor-pointer hover:bg-muted/30" onClick={() => openLead(lead)}>
                  <TableCell className="font-medium text-sm">{lead.name}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{lead.email}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">
                      {isRu ? sourceLabels[lead.source]?.ru : sourceLabels[lead.source]?.en}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusConfig[lead.status].bg} variant="outline">
                      {isRu ? statusConfig[lead.status].labelRu : statusConfig[lead.status].labelEn}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{lead.value.toLocaleString()} ₽</TableCell>
                  <TableCell className="text-sm">{lead.assignedTo || '—'}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-7 w-7" onClick={(e) => { e.stopPropagation(); openLead(lead) }}>
                      <User className="w-3.5 h-3.5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Lead Detail Sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          {selectedLead && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-youth" />
                  {selectedLead.name}
                </SheetTitle>
              </SheetHeader>
              <div className="mt-4 space-y-5">
                {/* Status & Value */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">{isRu ? 'Статус' : 'Status'}</Label>
                    <Select value={selectedLead.status} onValueChange={(v) => updateStatus(selectedLead.id, v as LeadStatus)}>
                      <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {Object.entries(statusConfig).map(([key, cfg]) => (
                          <SelectItem key={key} value={key}>{isRu ? cfg.labelRu : cfg.labelEn}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">{isRu ? 'Сумма' : 'Value'}</Label>
                    <p className="text-xl font-bold mt-1">{selectedLead.value.toLocaleString()} ₽</p>
                  </div>
                </div>

                <Separator />

                {/* Contact Info */}
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">{isRu ? 'Контакты' : 'Contact Info'}</Label>
                  <div className="flex items-center gap-2 text-sm"><Mail className="w-4 h-4 text-muted-foreground" />{selectedLead.email}</div>
                  <div className="flex items-center gap-2 text-sm">
                    <User className="w-4 h-4 text-muted-foreground" />
                    {isRu ? 'Источник' : 'Source'}: {isRu ? sourceLabels[selectedLead.source]?.ru : sourceLabels[selectedLead.source]?.en}
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    {selectedLead.createdAt}
                  </div>
                </div>

                <Separator />

                {/* Notes */}
                <div>
                  <Label className="text-xs text-muted-foreground flex items-center gap-1.5">
                    <StickyNote className="w-3 h-3" />
                    {isRu ? 'Заметки' : 'Notes'}
                  </Label>
                  <div className="space-y-2 mt-2">
                    {selectedLead.notes.map(note => (
                      <div key={note.id} className="p-2.5 rounded-md bg-muted/50 text-sm border">
                        <p>{note.text}</p>
                        <p className="text-[10px] text-muted-foreground mt-1">{note.date}</p>
                      </div>
                    ))}
                    {selectedLead.notes.length === 0 && (
                      <p className="text-sm text-muted-foreground">{isRu ? 'Нет заметок' : 'No notes yet'}</p>
                    )}
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Textarea
                      placeholder={isRu ? 'Добавить заметку...' : 'Add a note...'}
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      rows={2}
                      className="text-sm"
                    />
                    <Button onClick={addNote} disabled={!noteText.trim()} size="icon" className="shrink-0 h-10 w-10">
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </motion.div>
  )
}
