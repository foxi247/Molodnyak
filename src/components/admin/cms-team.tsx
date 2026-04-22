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
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Users, Plus, Edit3, Trash2, Globe } from 'lucide-react'

interface TeamMember {
  id: number
  nameRu: string
  nameEn: string
  roleRu: string
  roleEn: string
  bioRu: string
  bioEn: string
  email: string
  order: number
}

const initialTeam: TeamMember[] = [
  { id: 1, nameRu: 'Ахмед Расулов', nameEn: 'Ahmed Rasulov', roleRu: 'Директор', roleEn: 'Director', bioRu: 'Руководитель центра с 2020 года', bioEn: 'Center director since 2020', email: 'ahmed@youthcenter.ru', order: 1 },
  { id: 2, nameRu: 'Мария Иванова', nameEn: 'Maria Ivanova', roleRu: 'Координатор программ', roleEn: 'Program Coordinator', bioRu: 'Отвечает за образовательные программы', bioEn: 'Manages educational programs', email: 'maria@youthcenter.ru', order: 2 },
  { id: 3, nameRu: 'Дмитрий Козлов', nameEn: 'Dmitry Kozlov', roleRu: 'IT-специалист', roleEn: 'IT Specialist', bioRu: 'Разработка и поддержка IT-инфраструктуры', bioEn: 'IT infrastructure development and support', email: 'dmitry@youthcenter.ru', order: 3 },
]

export function CmsTeamPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [team, setTeam] = useState<TeamMember[]>(initialTeam)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<TeamMember | null>(null)
  const [form, setForm] = useState({ nameRu: '', nameEn: '', roleRu: '', roleEn: '', bioRu: '', bioEn: '', email: '' })

  const openCreate = () => { setEditing(null); setForm({ nameRu: '', nameEn: '', roleRu: '', roleEn: '', bioRu: '', bioEn: '', email: '' }); setDialogOpen(true) }
  const openEdit = (m: TeamMember) => { setEditing(m); setForm({ nameRu: m.nameRu, nameEn: m.nameEn, roleRu: m.roleRu, roleEn: m.roleEn, bioRu: m.bioRu, bioEn: m.bioEn, email: m.email }); setDialogOpen(true) }
  const handleSave = () => {
    if (editing) { setTeam(prev => prev.map(t => t.id === editing.id ? { ...t, ...form } : t)) }
    else { setTeam(prev => [...prev, { id: Date.now(), ...form, order: prev.length + 1 }]) }
    setDialogOpen(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2"><Users className="w-5 h-5 text-youth" />{isRu ? 'Управление командой' : 'Team Management'}</h2>
        <Button onClick={openCreate} className="gap-2"><Plus className="w-4 h-4" />{isRu ? 'Добавить' : 'Add'}</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Участник' : 'Member'}</TableHead>
                <TableHead>{isRu ? 'Роль' : 'Role'}</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {team.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="h-8 w-8"><AvatarFallback className="bg-youth/10 text-youth text-xs">{(isRu ? m.nameRu : m.nameEn).split(' ').map(w => w[0]).join('')}</AvatarFallback></Avatar>
                      <span className="font-medium">{isRu ? m.nameRu : m.nameEn}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{isRu ? m.roleRu : m.roleEn}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{m.email}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openEdit(m)}><Edit3 className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setTeam(prev => prev.filter(t => t.id !== m.id))}><Trash2 className="w-3.5 h-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{editing ? (isRu ? 'Редактировать' : 'Edit') : (isRu ? 'Добавить' : 'Add')} {isRu ? 'участника' : 'member'}</DialogTitle></DialogHeader>
          <Tabs defaultValue="ru">
            <TabsList className="mb-4"><TabsTrigger value="ru" className="gap-1.5"><Globe className="w-3 h-3" />RU</TabsTrigger><TabsTrigger value="en" className="gap-1.5"><Globe className="w-3 h-3" />EN</TabsTrigger></TabsList>
            <TabsContent value="ru" className="space-y-4">
              <div><Label>Имя (RU)</Label><Input value={form.nameRu} onChange={(e) => setForm(p => ({ ...p, nameRu: e.target.value }))} /></div>
              <div><Label>Роль (RU)</Label><Input value={form.roleRu} onChange={(e) => setForm(p => ({ ...p, roleRu: e.target.value }))} /></div>
              <div><Label>О себе (RU)</Label><Textarea rows={2} value={form.bioRu} onChange={(e) => setForm(p => ({ ...p, bioRu: e.target.value }))} /></div>
            </TabsContent>
            <TabsContent value="en" className="space-y-4">
              <div><Label>Name (EN)</Label><Input value={form.nameEn} onChange={(e) => setForm(p => ({ ...p, nameEn: e.target.value }))} /></div>
              <div><Label>Role (EN)</Label><Input value={form.roleEn} onChange={(e) => setForm(p => ({ ...p, roleEn: e.target.value }))} /></div>
              <div><Label>Bio (EN)</Label><Textarea rows={2} value={form.bioEn} onChange={(e) => setForm(p => ({ ...p, bioEn: e.target.value }))} /></div>
            </TabsContent>
          </Tabs>
          <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} /></div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleSave}>{isRu ? 'Сохранить' : 'Save'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
