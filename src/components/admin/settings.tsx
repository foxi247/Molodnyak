'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Settings, Save, Palette, BarChart3, Bell, Bot, Globe, Database, AlertTriangle, Loader2 } from 'lucide-react'

interface SettingItem {
  key: string
  value: string
  category: string
}

export function SettingsPage() {
  const { locale, userRole } = useAppStore()
  const isRu = locale === 'ru'
  const isSuperAdmin = userRole === 'super_admin'

  const [settings, setSettings] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [resetDialogOpen, setResetDialogOpen] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [activeTab, setActiveTab] = useState('general')

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings')
      const data = await res.json()
      if (res.ok && data.data) {
        const map: Record<string, string> = {}
        for (const item of data.data) {
          map[item.key] = item.value
        }
        setSettings(map)
      }
    } catch (err) {
      console.error('Failed to fetch settings:', err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchSettings()
  }, [fetchSettings])

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }))
  }

  const saveCategory = async (category: string) => {
    setSaving(true)
    try {
      const categorySettings = getCategorySettings(category)
      const updates = categorySettings
        .filter(s => settings[s.key] !== undefined)
        .map(s => ({ key: s.key, value: settings[s.key] }))

      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ settings: updates }),
      })

      if (res.ok) {
        // Success feedback
      }
    } catch (err) {
      console.error('Failed to save settings:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleResetDb = async () => {
    setResetting(true)
    try {
      const res = await fetch('/api/seed', { method: 'DELETE' })
      if (res.ok) {
        setResetDialogOpen(false)
        fetchSettings()
      } else {
        const data = await res.json()
        alert(data.error || 'Failed to reset database')
      }
    } catch (err) {
      console.error('Failed to reset database:', err)
      alert('Failed to reset database')
    } finally {
      setResetting(false)
    }
  }

  interface CategorySetting {
    key: string
    labelRu: string
    labelEn: string
    type: 'text' | 'textarea' | 'switch'
  }

  interface CategoryTab {
    id: string
    icon: React.ElementType
    labelRu: string
    labelEn: string
    settings: CategorySetting[]
  }

  const getCategorySettings = (categoryId: string): CategorySetting[] => {
    const tab = tabs.find(t => t.id === categoryId)
    return tab ? tab.settings : []
  }

  const tabs: CategoryTab[] = [
    {
      id: 'general',
      icon: Settings,
      labelRu: 'Общие',
      labelEn: 'General',
      settings: [
        { key: 'site_name', labelRu: 'Название сайта', labelEn: 'Site Name', type: 'text' },
        { key: 'site_description', labelRu: 'Описание', labelEn: 'Description', type: 'textarea' },
        { key: 'site_email', labelRu: 'Email', labelEn: 'Email', type: 'text' },
        { key: 'site_phone', labelRu: 'Телефон', labelEn: 'Phone', type: 'text' },
        { key: 'site_address', labelRu: 'Адрес', labelEn: 'Address', type: 'text' },
      ],
    },
    {
      id: 'branding',
      icon: Palette,
      labelRu: 'Брендинг',
      labelEn: 'Branding',
      settings: [
        { key: 'primary_color', labelRu: 'Основной цвет', labelEn: 'Primary Color', type: 'text' },
        { key: 'accent_color', labelRu: 'Акцентный цвет', labelEn: 'Accent Color', type: 'text' },
      ],
    },
    {
      id: 'seo',
      icon: Globe,
      labelRu: 'SEO',
      labelEn: 'SEO',
      settings: [
        { key: 'meta_title', labelRu: 'Meta Title', labelEn: 'Meta Title', type: 'text' },
        { key: 'meta_description', labelRu: 'Meta Description', labelEn: 'Meta Description', type: 'textarea' },
        { key: 'meta_keywords', labelRu: 'Ключевые слова', labelEn: 'Keywords', type: 'textarea' },
      ],
    },
    {
      id: 'analytics',
      icon: BarChart3,
      labelRu: 'Аналитика',
      labelEn: 'Analytics',
      settings: [
        { key: 'tracking_code', labelRu: 'Код отслеживания', labelEn: 'Tracking Code', type: 'textarea' },
        { key: 'yandex_metrika', labelRu: 'Yandex Metrika ID', labelEn: 'Yandex Metrika ID', type: 'text' },
        { key: 'google_analytics', labelRu: 'Google Analytics ID', labelEn: 'Google Analytics ID', type: 'text' },
      ],
    },
    {
      id: 'notifications',
      icon: Bell,
      labelRu: 'Уведомления',
      labelEn: 'Notifications',
      settings: [
        { key: 'email_notifications', labelRu: 'Email уведомления', labelEn: 'Email Notifications', type: 'switch' },
        { key: 'push_notifications', labelRu: 'Push уведомления', labelEn: 'Push Notifications', type: 'switch' },
      ],
    },
    {
      id: 'chatbot',
      icon: Bot,
      labelRu: 'Чат-бот',
      labelEn: 'Chatbot',
      settings: [
        { key: 'chatbot_enabled', labelRu: 'Включить чат-бот', labelEn: 'Enable Chatbot', type: 'switch' },
        { key: 'chatbot_greeting', labelRu: 'Приветствие', labelEn: 'Greeting Message', type: 'textarea' },
      ],
    },
  ]

  const renderSetting = (setting: CategorySetting) => {
    const value = settings[setting.key] ?? ''
    switch (setting.type) {
      case 'text':
        return (
          <Input
            value={value}
            onChange={(e) => updateSetting(setting.key, e.target.value)}
            placeholder={isRu ? 'Введите значение...' : 'Enter value...'}
          />
        )
      case 'textarea':
        return (
          <Textarea
            rows={3}
            value={value}
            onChange={(e) => updateSetting(setting.key, e.target.value)}
            placeholder={isRu ? 'Введите значение...' : 'Enter value...'}
          />
        )
      case 'switch':
        return (
          <div className="flex items-center gap-3">
            <Switch
              checked={value === 'true'}
              onCheckedChange={(v) => updateSetting(setting.key, v ? 'true' : 'false')}
            />
            <span className="text-sm text-muted-foreground">
              {value === 'true' ? (isRu ? 'Включено' : 'Enabled') : (isRu ? 'Выключено' : 'Disabled')}
            </span>
          </div>
        )
    }
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Settings className="w-5 h-5 text-youth" />
          {isRu ? 'Настройки' : 'Settings'}
        </h2>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-8 text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin mr-2" />
          {isRu ? 'Загрузка...' : 'Loading...'}
        </div>
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="flex flex-wrap h-auto gap-1 bg-muted/50 p-1">
            {tabs.map(tab => {
              const Icon = tab.icon
              return (
                <TabsTrigger key={tab.id} value={tab.id} className="gap-1.5 text-xs data-[state=active]:bg-background">
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{isRu ? tab.labelRu : tab.labelEn}</span>
                </TabsTrigger>
              )
            })}
            {isSuperAdmin && (
              <TabsTrigger value="database" className="gap-1.5 text-xs data-[state=active]:bg-background text-red-500">
                <Database className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{isRu ? 'База данных' : 'Database'}</span>
              </TabsTrigger>
            )}
          </TabsList>

          {tabs.map(tab => (
            <TabsContent key={tab.id} value={tab.id} className="mt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <tab.icon className="w-4 h-4 text-youth" />
                    {isRu ? tab.labelRu : tab.labelEn}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {tab.settings.map((setting, idx) => (
                    <div key={setting.key}>
                      <div className="flex items-start justify-between gap-8">
                        <div className="flex-1">
                          <Label className="text-sm">{isRu ? setting.labelRu : setting.labelEn}</Label>
                          <div className="mt-1.5 max-w-md">
                            {renderSetting(setting)}
                          </div>
                        </div>
                      </div>
                      {idx < tab.settings.length - 1 && <Separator className="mt-6" />}
                    </div>
                  ))}
                  <div className="pt-4">
                    <Button className="gap-2" onClick={() => saveCategory(tab.id)} disabled={saving}>
                      <Save className="w-4 h-4" />
                      {saving
                        ? (isRu ? 'Сохранение...' : 'Saving...')
                        : (isRu ? 'Сохранить раздел' : 'Save Section')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}

          {isSuperAdmin && (
            <TabsContent value="database" className="mt-4">
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2 text-red-600">
                    <Database className="w-4 h-4" />
                    {isRu ? 'Управление базой данных' : 'Database Management'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 bg-red-50 dark:bg-red-500/5 rounded-lg border border-red-200">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-red-700 dark:text-red-400">
                          {isRu ? 'Опасная зона' : 'Danger Zone'}
                        </p>
                        <p className="text-sm text-red-600/80 dark:text-red-400/80 mt-1">
                          {isRu
                            ? 'Сброс базы данных удалит все данные (новости, мероприятия, проекты и т.д.) и заполнит демонстрационными данными. Пользователи будут сохранены. Это действие необратимо!'
                            : 'Resetting the database will delete all data (news, events, projects, etc.) and fill with demo data. Users will be preserved. This action is irreversible!'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Button
                      variant="destructive"
                      className="gap-2"
                      onClick={() => setResetDialogOpen(true)}
                      disabled={resetting}
                    >
                      <Database className="w-4 h-4" />
                      {isRu ? 'Сбросить базу данных' : 'Reset Database'}
                    </Button>
                    <Button
                      variant="outline"
                      className="gap-2"
                      onClick={async () => {
                        try {
                          const res = await fetch('/api/seed', { method: 'GET' })
                          if (res.ok) fetchSettings()
                        } catch {}
                      }}
                    >
                      {isRu ? 'Заполнить данными' : 'Seed Data'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      )}

      {/* Reset Database Confirmation Dialog */}
      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              {isRu ? 'Подтвердите сброс базы данных' : 'Confirm Database Reset'}
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            {isRu
              ? 'Все данные будут удалены и заменены демонстрационными. Пользователи будут сохранены. Это действие нельзя отменить!'
              : 'All data will be deleted and replaced with demo data. Users will be preserved. This cannot be undone!'}
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setResetDialogOpen(false)}>
              {isRu ? 'Отмена' : 'Cancel'}
            </Button>
            <Button variant="destructive" onClick={handleResetDb} disabled={resetting} className="gap-2">
              {resetting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isRu ? 'Сбросить' : 'Reset'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  )
}
