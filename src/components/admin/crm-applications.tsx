'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { ClipboardList } from 'lucide-react'

type AppStatus = 'pending' | 'reviewed' | 'accepted' | 'rejected'

interface Application {
  id: number
  applicantName: string
  email: string
  opportunityTitle: string
  status: AppStatus
  createdAt: string
}

const statusConfig: Record<AppStatus, { labelRu: string; labelEn: string; color: string }> = {
  pending: { labelRu: 'На рассмотрении', labelEn: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-300' },
  reviewed: { labelRu: 'Рассмотрена', labelEn: 'Reviewed', color: 'bg-blue-500/10 text-blue-600 border-blue-300' },
  accepted: { labelRu: 'Принята', labelEn: 'Accepted', color: 'bg-green-500/10 text-green-600 border-green-300' },
  rejected: { labelRu: 'Отклонена', labelEn: 'Rejected', color: 'bg-red-500/10 text-red-600 border-red-300' },
}

const filterTabs: { key: string; labelRu: string; labelEn: string }[] = [
  { key: 'all', labelRu: 'Все', labelEn: 'All' },
  { key: 'pending', labelRu: 'На рассмотрении', labelEn: 'Pending' },
  { key: 'reviewed', labelRu: 'Рассмотрены', labelEn: 'Reviewed' },
  { key: 'accepted', labelRu: 'Приняты', labelEn: 'Accepted' },
  { key: 'rejected', labelRu: 'Отклонены', labelEn: 'Rejected' },
]

const initialApplications: Application[] = [
  { id: 1, applicantName: 'Ахмед Магомедов', email: 'ahmed@mail.ru', opportunityTitle: 'Грант Росмолодёжи 2026', status: 'pending', createdAt: '2026-04-22' },
  { id: 2, applicantName: 'Мария Иванова', email: 'maria@gmail.com', opportunityTitle: 'Стажировка в Яндекс', status: 'reviewed', createdAt: '2026-04-21' },
  { id: 3, applicantName: 'Дмитрий Козлов', email: 'dmitry@yandex.ru', opportunityTitle: 'IT-хакатон 2026', status: 'accepted', createdAt: '2026-04-20' },
  { id: 4, applicantName: 'Фатима Алиева', email: 'fatima@mail.ru', opportunityTitle: 'Стипендия Потанина', status: 'rejected', createdAt: '2026-04-19' },
  { id: 5, applicantName: 'Артём Петров', email: 'artem@gmail.com', opportunityTitle: 'Курс Python для начинающих', status: 'pending', createdAt: '2026-04-18' },
]

export function CrmApplicationsPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [applications, setApplications] = useState<Application[]>(initialApplications)
  const [filter, setFilter] = useState('all')

  const filtered = filter === 'all' ? applications : applications.filter(a => a.status === filter)

  const updateStatus = (id: number, status: AppStatus) => {
    setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a))
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <ClipboardList className="w-5 h-5 text-youth" />
          {isRu ? 'Управление заявками' : 'Applications Management'}
        </h2>
        <div className="flex items-center gap-2 flex-wrap">
          {Object.entries(statusConfig).map(([key, config]) => {
            const count = applications.filter(a => a.status === key).length
            return (
              <Badge key={key} className={config.color} variant="outline">
                {isRu ? config.labelRu : config.labelEn}: {count}
              </Badge>
            )
          })}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {filterTabs.map(tab => (
          <Button
            key={tab.key}
            variant={filter === tab.key ? 'default' : 'outline'}
            size="sm"
            className="h-8 text-xs"
            onClick={() => setFilter(tab.key)}
          >
            {isRu ? tab.labelRu : tab.labelEn}
          </Button>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{isRu ? 'Заявитель' : 'Applicant'}</TableHead>
                <TableHead>{isRu ? 'Возможность' : 'Opportunity'}</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>{isRu ? 'Статус' : 'Status'}</TableHead>
                <TableHead>{isRu ? 'Дата' : 'Date'}</TableHead>
                <TableHead className="w-40">{isRu ? 'Изменить статус' : 'Update Status'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(app => (
                <TableRow key={app.id}>
                  <TableCell className="font-medium text-sm">{app.applicantName}</TableCell>
                  <TableCell className="text-sm">{app.opportunityTitle}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{app.email}</TableCell>
                  <TableCell>
                    <Badge className={statusConfig[app.status].color} variant="outline">
                      {isRu ? statusConfig[app.status].labelRu : statusConfig[app.status].labelEn}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{app.createdAt}</TableCell>
                  <TableCell>
                    <Select value={app.status} onValueChange={(v) => updateStatus(app.id, v as AppStatus)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(statusConfig).map(([key, cfg]) => (
                          <SelectItem key={key} value={key}>{isRu ? cfg.labelRu : cfg.labelEn}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  )
}
