'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { cn } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  CheckSquare, Plus, Trophy, Upload, CheckCircle2, Clock, AlertCircle, XCircle,
  Send, Eye, Image as ImageIcon,
} from 'lucide-react'

interface Task {
  id: string
  title: string
  description: string
  created_by: string
  assigned_to: string | null
  status: 'pending' | 'in_progress' | 'submitted' | 'approved' | 'rejected'
  priority: 'low' | 'medium' | 'high'
  photo_url: string | null
  submission_notes: string | null
  submitted_at: string | null
  reviewed_at: string | null
  reviewed_by: string | null
  created_at: string
  updated_at: string
  creator?: { id: string; name: string; email: string }
  assignee?: { id: string; name: string; email: string }
  reviewer?: { id: string; name: string; email: string }
}

interface Achievement {
  id: string
  user_id: string
  task_id: string | null
  title: string
  description: string
  badge_icon: string | null
  points: number
  created_at: string
}

const statusConfig: Record<string, { labelRu: string; labelEn: string; color: string; icon: React.ElementType }> = {
  pending: { labelRu: 'Ожидает', labelEn: 'Pending', color: 'bg-yellow-500/10 text-yellow-600 border-yellow-300', icon: Clock },
  in_progress: { labelRu: 'В работе', labelEn: 'In Progress', color: 'bg-blue-500/10 text-blue-600 border-blue-300', icon: AlertCircle },
  submitted: { labelRu: 'На проверке', labelEn: 'Submitted', color: 'bg-purple-500/10 text-purple-600 border-purple-300', icon: Send },
  approved: { labelRu: 'Принято', labelEn: 'Approved', color: 'bg-green-500/10 text-green-600 border-green-300', icon: CheckCircle2 },
  rejected: { labelRu: 'Отклонено', labelEn: 'Rejected', color: 'bg-red-500/10 text-red-600 border-red-300', icon: XCircle },
}

const priorityConfig: Record<string, { labelRu: string; labelEn: string; color: string }> = {
  low: { labelRu: 'Низкий', labelEn: 'Low', color: 'bg-gray-500/10 text-gray-600' },
  medium: { labelRu: 'Средний', labelEn: 'Medium', color: 'bg-yellow-500/10 text-yellow-600' },
  high: { labelRu: 'Высокий', labelEn: 'High', color: 'bg-red-500/10 text-red-600' },
}

export function TasksPage() {
  const { locale, userRole } = useAppStore()
  const isRu = locale === 'ru'
  const isAdmin = ['super_admin', 'admin', 'editor'].includes(userRole)

  const [tasks, setTasks] = useState<Task[]>([])
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [submitDialogOpen, setSubmitDialogOpen] = useState(false)
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [activeTab, setActiveTab] = useState('tasks')

  // Form state for creating task
  const [form, setForm] = useState({
    title: '',
    description: '',
    assigned_to: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
  })

  // Form state for submitting task
  const [submitForm, setSubmitForm] = useState({
    photo_url: '',
    submission_notes: '',
  })

  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch('/api/tasks?limit=50')
      const data = await res.json()
      if (res.ok) setTasks(data.data || [])
    } catch (err) {
      console.error('Failed to fetch tasks:', err)
    }
  }, [])

  const fetchAchievements = useCallback(async () => {
    try {
      const res = await fetch('/api/achievements?limit=50')
      const data = await res.json()
      if (res.ok) setAchievements(data.data || [])
    } catch (err) {
      console.error('Failed to fetch achievements:', err)
    }
  }, [])

  useEffect(() => {
    setLoading(true)
    Promise.all([fetchTasks(), fetchAchievements()]).finally(() => setLoading(false))
  }, [fetchTasks, fetchAchievements])

  const handleCreateTask = async () => {
    if (!form.title.trim()) return
    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title,
          description: form.description,
          assigned_to: form.assigned_to || null,
          priority: form.priority,
        }),
      })
      if (res.ok) {
        setForm({ title: '', description: '', assigned_to: '', priority: 'medium' })
        setDialogOpen(false)
        fetchTasks()
      }
    } catch (err) {
      console.error('Failed to create task:', err)
    }
  }

  const handleSubmitTask = async () => {
    if (!selectedTask) return
    try {
      const res = await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedTask.id,
          status: 'submitted',
          photo_url: submitForm.photo_url || null,
          submission_notes: submitForm.submission_notes || null,
        }),
      })
      if (res.ok) {
        setSubmitDialogOpen(false)
        setSelectedTask(null)
        setSubmitForm({ photo_url: '', submission_notes: '' })
        fetchTasks()
      }
    } catch (err) {
      console.error('Failed to submit task:', err)
    }
  }

  const handleReviewTask = async (taskId: string, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, status }),
      })
      if (res.ok) fetchTasks()
    } catch (err) {
      console.error('Failed to review task:', err)
    }
  }

  const handleStartTask = async (taskId: string) => {
    try {
      const res = await fetch('/api/tasks', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: taskId, status: 'in_progress' }),
      })
      if (res.ok) fetchTasks()
    } catch (err) {
      console.error('Failed to start task:', err)
    }
  }

  const totalPoints = achievements.reduce((sum, a) => sum + a.points, 0)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <CheckSquare className="w-5 h-5 text-youth" />
          {isRu ? 'Задачи и достижения' : 'Tasks & Achievements'}
        </h2>
        {isAdmin && (
          <Button onClick={() => setDialogOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            {isRu ? 'Новая задача' : 'New Task'}
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-youth">{tasks.length}</p>
            <p className="text-xs text-muted-foreground">{isRu ? 'Всего задач' : 'Total Tasks'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-blue-500">{tasks.filter(t => t.status === 'in_progress').length}</p>
            <p className="text-xs text-muted-foreground">{isRu ? 'В работе' : 'In Progress'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-green-500">{tasks.filter(t => t.status === 'approved').length}</p>
            <p className="text-xs text-muted-foreground">{isRu ? 'Выполнено' : 'Completed'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-yellow-500">{totalPoints}</p>
            <p className="text-xs text-muted-foreground">{isRu ? 'Очки' : 'Points'}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="tasks" className="gap-1.5">
            <CheckSquare className="w-3.5 h-3.5" />
            {isRu ? 'Задачи' : 'Tasks'}
          </TabsTrigger>
          <TabsTrigger value="achievements" className="gap-1.5">
            <Trophy className="w-3.5 h-3.5" />
            {isRu ? 'Достижения' : 'Achievements'}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-4">
          <Card>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-8 text-center text-muted-foreground">
                  {isRu ? 'Загрузка...' : 'Loading...'}
                </div>
              ) : tasks.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  {isRu ? 'Задач пока нет' : 'No tasks yet'}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{isRu ? 'Задача' : 'Task'}</TableHead>
                      <TableHead>{isRu ? 'Статус' : 'Status'}</TableHead>
                      <TableHead>{isRu ? 'Приоритет' : 'Priority'}</TableHead>
                      {isAdmin && <TableHead>{isRu ? 'Исполнитель' : 'Assignee'}</TableHead>}
                      <TableHead>{isRu ? 'Действия' : 'Actions'}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tasks.map(task => {
                      const statusCfg = statusConfig[task.status]
                      const priorityCfg = priorityConfig[task.priority]
                      const StatusIcon = statusCfg?.icon || Clock
                      return (
                        <TableRow key={task.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium text-sm">{task.title}</p>
                              {task.description && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{task.description}</p>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={cn('text-[10px] gap-1', statusCfg?.color)} variant="outline">
                              <StatusIcon className="w-3 h-3" />
                              {isRu ? statusCfg?.labelRu : statusCfg?.labelEn}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <span className={cn('text-xs font-medium', priorityCfg?.color)}>
                              {isRu ? priorityCfg?.labelRu : priorityCfg?.labelEn}
                            </span>
                          </TableCell>
                          {isAdmin && (
                            <TableCell className="text-sm text-muted-foreground">
                              {task.assignee?.name || (isRu ? 'Не назначен' : 'Unassigned')}
                            </TableCell>
                          )}
                          <TableCell>
                            <div className="flex items-center gap-1">
                              {task.status === 'pending' && (
                                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => handleStartTask(task.id)}>
                                  <Clock className="w-3 h-3" />
                                  {isRu ? 'Начать' : 'Start'}
                                </Button>
                              )}
                              {task.status === 'in_progress' && (
                                <Button size="sm" variant="outline" className="h-7 text-xs gap-1" onClick={() => {
                                  setSelectedTask(task)
                                  setSubmitDialogOpen(true)
                                }}>
                                  <Send className="w-3 h-3" />
                                  {isRu ? 'Сдать' : 'Submit'}
                                </Button>
                              )}
                              {task.status === 'submitted' && isAdmin && (
                                <>
                                  <Button size="sm" className="h-7 text-xs gap-1 bg-green-500 hover:bg-green-600" onClick={() => handleReviewTask(task.id, 'approved')}>
                                    <CheckCircle2 className="w-3 h-3" />
                                    {isRu ? 'Принять' : 'Approve'}
                                  </Button>
                                  <Button size="sm" variant="outline" className="h-7 text-xs gap-1 text-red-500" onClick={() => handleReviewTask(task.id, 'rejected')}>
                                    <XCircle className="w-3 h-3" />
                                  </Button>
                                </>
                              )}
                              {task.photo_url && (
                                <a href={task.photo_url} target="_blank" rel="noopener noreferrer">
                                  <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                                    <ImageIcon className="w-3 h-3" />
                                  </Button>
                                </a>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="mt-4">
          <Card>
            <CardContent className="p-0">
              {loading ? (
                <div className="p-8 text-center text-muted-foreground">
                  {isRu ? 'Загрузка...' : 'Loading...'}
                </div>
              ) : achievements.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">
                  {isRu ? 'Достижений пока нет' : 'No achievements yet'}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
                  {achievements.map(achievement => (
                    <div key={achievement.id} className="flex items-center gap-3 p-4 rounded-lg border bg-card">
                      <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5 text-yellow-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{achievement.title}</p>
                        {achievement.description && (
                          <p className="text-xs text-muted-foreground line-clamp-1">{achievement.description}</p>
                        )}
                        <p className="text-xs text-yellow-600 font-semibold mt-0.5">+{achievement.points} {isRu ? 'очков' : 'pts'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Task Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isRu ? 'Новая задача' : 'New Task'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{isRu ? 'Название' : 'Title'}</Label>
              <Input value={form.title} onChange={(e) => setForm(p => ({ ...p, title: e.target.value }))} placeholder={isRu ? 'Введите название задачи' : 'Enter task title'} />
            </div>
            <div>
              <Label>{isRu ? 'Описание' : 'Description'}</Label>
              <Textarea value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} placeholder={isRu ? 'Опишите задачу' : 'Describe the task'} rows={3} />
            </div>
            <div>
              <Label>{isRu ? 'Приоритет' : 'Priority'}</Label>
              <Select value={form.priority} onValueChange={(v) => setForm(p => ({ ...p, priority: v as 'low' | 'medium' | 'high' }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">{isRu ? 'Низкий' : 'Low'}</SelectItem>
                  <SelectItem value="medium">{isRu ? 'Средний' : 'Medium'}</SelectItem>
                  <SelectItem value="high">{isRu ? 'Высокий' : 'High'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{isRu ? 'Назначить на (ID пользователя)' : 'Assign to (User ID)'}</Label>
              <Input value={form.assigned_to} onChange={(e) => setForm(p => ({ ...p, assigned_to: e.target.value }))} placeholder={isRu ? 'Оставьте пустым для всех' : 'Leave empty for all'} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleCreateTask}>{isRu ? 'Создать' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Submit Task Dialog */}
      <Dialog open={submitDialogOpen} onOpenChange={setSubmitDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isRu ? 'Сдать задачу' : 'Submit Task'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{isRu ? 'Фото (URL)' : 'Photo (URL)'}</Label>
              <Input value={submitForm.photo_url} onChange={(e) => setSubmitForm(p => ({ ...p, photo_url: e.target.value }))} placeholder={isRu ? 'URL фото (необязательно)' : 'Photo URL (optional)'} />
            </div>
            <div>
              <Label>{isRu ? 'Комментарий' : 'Notes'}</Label>
              <Textarea value={submitForm.submission_notes} onChange={(e) => setSubmitForm(p => ({ ...p, submission_notes: e.target.value }))} placeholder={isRu ? 'Комментарий к сдаче' : 'Submission notes'} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSubmitDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleSubmitTask} className="gap-2">
              <Send className="w-4 h-4" />
              {isRu ? 'Отправить на проверку' : 'Submit for Review'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
