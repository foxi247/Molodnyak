'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { cn } from '@/lib/utils'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table'
import { UserCog, Plus, Shield, Trash2, Loader2 } from 'lucide-react'
import type { UserRole } from '@/lib/supabase/types'

interface UserItem {
  id: string
  name: string
  email: string
  role: UserRole
  is_active: boolean
  phone?: string
  last_login_at?: string
  created_at: string
}

const roleConfig: Record<UserRole, { labelRu: string; labelEn: string; color: string }> = {
  super_admin: { labelRu: 'Суперадмин', labelEn: 'Super Admin', color: 'bg-red-500/10 text-red-600 border-red-300' },
  admin: { labelRu: 'Администратор', labelEn: 'Admin', color: 'bg-orange-500/10 text-orange-600 border-orange-300' },
  editor: { labelRu: 'Редактор', labelEn: 'Editor', color: 'bg-blue-500/10 text-blue-600 border-blue-300' },
  volunteer: { labelRu: 'Волонтёр', labelEn: 'Volunteer', color: 'bg-green-500/10 text-green-600 border-green-300' },
}

export function UsersPage() {
  const { locale, userRole } = useAppStore()
  const isRu = locale === 'ru'
  const isSuperAdmin = userRole === 'super_admin'

  const [users, setUsers] = useState<UserItem[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'volunteer' as UserRole,
    phone: '',
  })

  const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/users?limit=100')
      const data = await res.json()
      if (res.ok) {
        setUsers(data.data || [])
      }
    } catch (err) {
      console.error('Failed to fetch users:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleAdd = async () => {
    if (!form.name.trim() || !form.email.trim() || !form.password.trim()) return
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setForm({ name: '', email: '', password: '', role: 'volunteer', phone: '' })
        setDialogOpen(false)
        fetchUsers()
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to create user')
      }
    } catch (err) {
      console.error('Failed to create user:', err)
    }
  }

  const toggleActive = async (id: string, currentActive: boolean) => {
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, is_active: !currentActive }),
      })
      if (res.ok) fetchUsers()
      else {
        const data = await res.json()
        alert(data.error || 'Failed to update user')
      }
    } catch (err) {
      console.error('Failed to toggle active:', err)
    }
  }

  const updateRole = async (id: string, role: UserRole) => {
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, role }),
      })
      if (res.ok) fetchUsers()
      else {
        const data = await res.json()
        alert(data.error || 'Failed to update role')
      }
    } catch (err) {
      console.error('Failed to update role:', err)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(isRu ? 'Удалить пользователя?' : 'Delete this user?')) return
    try {
      const res = await fetch('/api/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (res.ok) fetchUsers()
      else {
        const data = await res.json()
        alert(data.error || 'Failed to delete user')
      }
    } catch (err) {
      console.error('Failed to delete user:', err)
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <UserCog className="w-5 h-5 text-youth" />
          {isRu ? 'Пользователи и роли' : 'Users & Roles'}
        </h2>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="w-4 h-4" />
          {isRu ? 'Добавить' : 'Add User'}
        </Button>
      </div>

      {/* Role summary */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(roleConfig).map(([key, config]) => {
          const count = users.filter(u => u.role === key).length
          if (count === 0) return null
          return (
            <Badge key={key} className={config.color} variant="outline">
              <Shield className="w-3 h-3 mr-1" />
              {isRu ? config.labelRu : config.labelEn}: {count}
            </Badge>
          )
        })}
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              {isRu ? 'Загрузка...' : 'Loading...'}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{isRu ? 'Имя' : 'Name'}</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>{isRu ? 'Роль' : 'Role'}</TableHead>
                  <TableHead>{isRu ? 'Активен' : 'Active'}</TableHead>
                  <TableHead>{isRu ? 'Последний вход' : 'Last Login'}</TableHead>
                  {isSuperAdmin && <TableHead></TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map(user => (
                  <TableRow key={user.id} className={!user.is_active ? 'opacity-50' : ''}>
                    <TableCell className="font-medium text-sm">{user.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{user.email}</TableCell>
                    <TableCell>
                      <Select value={user.role} onValueChange={(v) => updateRole(user.id, v as UserRole)}>
                        <SelectTrigger className="h-8 text-xs w-36">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(roleConfig).map(([key, cfg]) => (
                            <SelectItem key={key} value={key}>{isRu ? cfg.labelRu : cfg.labelEn}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Switch checked={user.is_active} onCheckedChange={() => toggleActive(user.id, user.is_active)} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {user.last_login_at ? new Date(user.last_login_at).toLocaleDateString() : '—'}
                    </TableCell>
                    {isSuperAdmin && (
                      <TableCell>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-red-400 hover:text-red-500" onClick={() => handleDelete(user.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Add User Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{isRu ? 'Добавить пользователя' : 'Add User'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>{isRu ? 'Имя' : 'Name'}</Label>
              <Input value={form.name} onChange={(e) => setForm(p => ({ ...p, name: e.target.value }))} placeholder={isRu ? 'Введите имя' : 'Enter name'} />
            </div>
            <div>
              <Label>Email</Label>
              <Input type="email" value={form.email} onChange={(e) => setForm(p => ({ ...p, email: e.target.value }))} placeholder="email@example.com" />
            </div>
            <div>
              <Label>{isRu ? 'Пароль' : 'Password'}</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm(p => ({ ...p, password: e.target.value }))} placeholder={isRu ? 'Минимум 6 символов' : 'Minimum 6 characters'} />
            </div>
            <div>
              <Label>{isRu ? 'Роль' : 'Role'}</Label>
              <Select value={form.role} onValueChange={(v) => setForm(p => ({ ...p, role: v as UserRole }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">{isRu ? 'Администратор' : 'Admin'}</SelectItem>
                  <SelectItem value="editor">{isRu ? 'Редактор' : 'Editor'}</SelectItem>
                  <SelectItem value="volunteer">{isRu ? 'Волонтёр' : 'Volunteer'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>{isRu ? 'Телефон' : 'Phone'}</Label>
              <Input value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+7 (XXX) XXX-XX-XX" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>{isRu ? 'Отмена' : 'Cancel'}</Button>
            <Button onClick={handleAdd}>{isRu ? 'Создать' : 'Create'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
