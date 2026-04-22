'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Handshake, Plus, Edit3, Trash2, ExternalLink } from 'lucide-react'

interface Partner {
  id: number
  name: string
  type: 'government' | 'business' | 'ngo' | 'education'
  website: string
  description: string
  active: boolean
}

const typeColors: Record<string, string> = {
  government: 'bg-blue-500/10 text-blue-600 border-blue-200',
  business: 'bg-green-500/10 text-green-600 border-green-200',
  ngo: 'bg-orange-500/10 text-orange-600 border-orange-200',
  education: 'bg-purple-500/10 text-purple-600 border-purple-200',
}

const typeLabels: Record<string, { ru: string; en: string }> = {
  government: { ru: 'Государство', en: 'Government' },
  business: { ru: 'Бизнес', en: 'Business' },
  ngo: { ru: 'НО', en: 'NGO' },
  education: { ru: 'Образование', en: 'Education' },
}

const initialPartners: Partner[] = [
  { id: 1, name: 'Росмолодёжь', type: 'government', website: 'https://ros-molodezh.ru', description: 'Федеральное агентство по делам молодёжи', active: true },
  { id: 2, name: 'Яндекс', type: 'business', website: 'https://yandex.ru', description: 'IT-партнёр', active: true },
  { id: 3, name: 'ДГУ', type: 'education', website: 'https://dgu.ru', description: 'Дагестанский государственный университет', active: true },
  { id: 4, name: 'Волонтёры России', type: 'ngo', website: '', description: 'Волонтёрская организация', active: false },
]

export function CmsPartnersPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [partners, setPartners] = useState<Partner[]>(initialPartners)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ name: '', type: 'business' as Partner['type'], website: '', description: '', active: true })

  const handleSave = () => {
    setPartners(prev => [...prev, { id: Date.now(), ...form }])
    setDialogOpen(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2"><Handshake className="w-5 h-5 text-youth" />{isRu ? 'Управление партнёрами' : 'Partners Management'}</h2>
        <Button onClick={() => setDialogOpen(true)} className="gap-2"><Plus className="w-4 h-4" />{isRu ? 'Добавить' : 'Add'}</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Название' : 'Name'}</TableHead>
                <TableHead>{isRu ? 'Тип' : 'Type'}</TableHead>
                <TableHead>{isRu ? 'Сайт' : 'Website'}</TableHead>
                <TableHead>{isRu ? 'Статус' : 'Status'}</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {partners.map((p) => (
                <TableRow key={p.id} className={!p.active ? 'opacity-50' : ''}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell><Badge className={typeColors[p.type]} variant="outline">{isRu ? typeLabels[p.type].ru : typeLabels[p.type].en}</Badge></TableCell>
                  <TableCell>
                    {p.website ? (
                      <a href={p.website} target="_blank" rel="noopener noreferrer" className="text-sm text-youth flex items-center gap-1"><ExternalLink className="w-3 h-3" />{p.website.replace('https://', '')}</a>
                    ) : <span className="text-sm text-muted-foreground">—</span>}
                  </TableCell>
                  <TableCell>
                    <Badge className={p.active ? 'bg-green-500/10 text-green-600 border-green-200' : 'bg-gray-500/10 text-gray-500 border-gray-200'} variant="outline">
                      {p.active ? (isRu ? 'Активен' : 'Active') : (isRu ? 'Неактивен' : 'Inactive')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Edit3 className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setPartners(prev => prev.filter(x => x.id !== p.id))}><Trash2 className="w-3.5 h-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{isRu ? 'Добавить партнёра' : 'Add Partner'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>{isRu ? 'Название' : 'Name'}</Label><Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div><Label>{isRu ? 'Тип' : 'Type'}</Label>
              <Select value={form.type} onValueChange={(v) => setForm(p => ({ ...p, type: v as Partner['type'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(typeLabels).map(([k, v]) => <SelectItem key={k} value={k}>{isRu ? v.ru : v.en}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div><Label>{isRu ? 'Сайт' : 'Website'}</Label><Input value={form.website} onChange={(e) => setForm(p => ({ ...p, website: e.target.value }))} /></div>
            <div><Label>{isRu ? 'Описание' : 'Description'}</Label><Input value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} /></div>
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
