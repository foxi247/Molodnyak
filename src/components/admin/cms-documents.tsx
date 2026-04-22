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
import { FileArchive, Plus, Trash2, Download, Upload } from 'lucide-react'

interface DocumentItem {
  id: number
  name: string
  category: 'regulations' | 'reports' | 'grants' | 'contracts' | 'other'
  fileName: string
  size: string
  uploadedAt: string
}

const categoryLabels: Record<string, { ru: string; en: string; color: string }> = {
  regulations: { ru: 'Уставы', en: 'Regulations', color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
  reports: { ru: 'Отчёты', en: 'Reports', color: 'bg-green-500/10 text-green-600 border-green-200' },
  grants: { ru: 'Гранты', en: 'Grants', color: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  contracts: { ru: 'Договоры', en: 'Contracts', color: 'bg-purple-500/10 text-purple-600 border-purple-200' },
  other: { ru: 'Прочее', en: 'Other', color: 'bg-gray-500/10 text-gray-600 border-gray-200' },
}

const initialDocs: DocumentItem[] = [
  { id: 1, name: 'Устав Молодёжного центра', category: 'regulations', fileName: 'ustav-2026.pdf', size: '2.4 MB', uploadedAt: '2026-01-15' },
  { id: 2, name: 'Отчёт 2025', category: 'reports', fileName: 'report-2025.pdf', size: '5.1 MB', uploadedAt: '2026-02-01' },
  { id: 3, name: 'Грант Росмолодёжи — заявка', category: 'grants', fileName: 'grant-application.docx', size: '1.2 MB', uploadedAt: '2026-03-10' },
  { id: 4, name: 'Договор аренды помещения', category: 'contracts', fileName: 'rent-contract.pdf', size: '800 KB', uploadedAt: '2025-12-01' },
]

export function CmsDocumentsPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [docs, setDocs] = useState<DocumentItem[]>(initialDocs)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'other' as DocumentItem['category'] })

  const handleSave = () => {
    setDocs(prev => [...prev, { id: Date.now(), ...form, fileName: 'document.pdf', size: '0 KB', uploadedAt: new Date().toISOString().split('T')[0] }])
    setDialogOpen(false)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2"><FileArchive className="w-5 h-5 text-youth" />{isRu ? 'Управление документами' : 'Documents Management'}</h2>
        <Button onClick={() => setDialogOpen(true)} className="gap-2"><Upload className="w-4 h-4" />{isRu ? 'Загрузить' : 'Upload'}</Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Название' : 'Name'}</TableHead>
                <TableHead>{isRu ? 'Категория' : 'Category'}</TableHead>
                <TableHead>{isRu ? 'Файл' : 'File'}</TableHead>
                <TableHead>{isRu ? 'Размер' : 'Size'}</TableHead>
                <TableHead>{isRu ? 'Дата' : 'Date'}</TableHead>
                <TableHead className="w-24">{isRu ? 'Действия' : 'Actions'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {docs.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell className="font-medium">{doc.name}</TableCell>
                  <TableCell><Badge className={categoryLabels[doc.category].color} variant="outline">{isRu ? categoryLabels[doc.category].ru : categoryLabels[doc.category].en}</Badge></TableCell>
                  <TableCell className="text-sm text-muted-foreground font-mono">{doc.fileName}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{doc.size}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{doc.uploadedAt}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8"><Download className="w-3.5 h-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => setDocs(prev => prev.filter(d => d.id !== doc.id))}><Trash2 className="w-3.5 h-3.5" /></Button>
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
          <DialogHeader><DialogTitle>{isRu ? 'Загрузить документ' : 'Upload Document'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>{isRu ? 'Название' : 'Name'}</Label><Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} /></div>
            <div><Label>{isRu ? 'Категория' : 'Category'}</Label>
              <Select value={form.category} onValueChange={(v) => setForm(p => ({ ...p, category: v as DocumentItem['category'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(categoryLabels).map(([k, v]) => <SelectItem key={k} value={k}>{isRu ? v.ru : v.en}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">{isRu ? 'Перетащите файл сюда' : 'Drag file here'}</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleSave}>{isRu ? 'Загрузить' : 'Upload'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
