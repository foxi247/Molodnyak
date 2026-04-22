'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Save, CheckCircle2, XCircle, Clock, Send, MessageCircle, Wifi, Loader2 } from 'lucide-react'

interface Integration {
  id: string
  name: string
  icon: React.ElementType
  iconColor: string
  enabled: boolean
  connected: boolean
  comingSoon?: boolean
  fields: { key: string; labelRu: string; labelEn: string; value: string; type: 'text' | 'password' }[]
}

interface Message {
  id: number
  platform: string
  from: string
  text: string
  time: string
}

const initialIntegrations: Integration[] = [
  {
    id: 'telegram',
    name: 'Telegram',
    icon: Send,
    iconColor: 'text-blue-500',
    enabled: true,
    connected: true,
    fields: [
      { key: 'botToken', labelRu: 'Bot Token', labelEn: 'Bot Token', value: '7123456789:AAH•••••••••••••', type: 'password' },
      { key: 'chatId', labelRu: 'Chat ID', labelEn: 'Chat ID', value: '-1001234567890', type: 'text' },
    ],
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: MessageCircle,
    iconColor: 'text-pink-500',
    enabled: true,
    connected: true,
    fields: [
      { key: 'accessToken', labelRu: 'Access Token', labelEn: 'Access Token', value: 'IGQVJ•••••••••••••', type: 'password' },
      { key: 'businessId', labelRu: 'Business Account ID', labelEn: 'Business Account ID', value: '1784140053', type: 'text' },
    ],
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp Business',
    icon: MessageCircle,
    iconColor: 'text-green-500',
    enabled: false,
    connected: false,
    comingSoon: true,
    fields: [],
  },
]

const recentMessages: Message[] = [
  { id: 1, platform: 'Telegram', from: '@ahmed_m', text: 'Здравствуйте! Хочу узнать о программах центра', time: '14:32' },
  { id: 2, platform: 'Instagram', from: '@maria_iv', text: 'Когда следующий хакатон? 🔥', time: '13:15' },
  { id: 3, platform: 'Telegram', from: '@dmitry_k', text: 'Подал заявку на грант, ждём ответ', time: '11:45' },
  { id: 4, platform: 'Instagram', from: '@fatima_a', text: 'Спасибо за мастер-класс!', time: '10:20' },
  { id: 5, platform: 'Telegram', from: '@timur_g', text: 'Можно записаться на курс Python?', time: '09:00' },
]

export function SocialPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [integrations, setIntegrations] = useState<Integration[]>(initialIntegrations)
  const [testing, setTesting] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, 'success' | 'fail' | null>>({})

  const toggleEnabled = (id: string) => {
    setIntegrations(prev => prev.map(i => i.id === id ? { ...i, enabled: !i.enabled } : i))
  }

  const updateField = (integrationId: string, fieldKey: string, value: string) => {
    setIntegrations(prev => prev.map(i =>
      i.id === integrationId ? { ...i, fields: i.fields.map(f => f.key === fieldKey ? { ...f, value } : f) } : i
    ))
  }

  const testConnection = async (id: string) => {
    setTesting(id)
    setTestResults(prev => ({ ...prev, [id]: null }))
    // Simulate test
    await new Promise(r => setTimeout(r, 1500))
    const integration = integrations.find(i => i.id === id)
    setTestResults(prev => ({ ...prev, [id]: integration?.connected ? 'success' : 'fail' }))
    setTesting(null)
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">
          {isRu ? 'Социальные интеграции' : 'Social Integrations'}
        </h2>
        <Button className="gap-2"><Save className="w-4 h-4" />{isRu ? 'Сохранить' : 'Save'}</Button>
      </div>

      {/* Integration Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {integrations.map(integration => {
          const Icon = integration.icon
          return (
            <Card key={integration.id} className={`relative overflow-hidden ${!integration.enabled ? 'opacity-60' : ''}`}>
              <div className={`absolute top-0 left-0 w-1 h-full ${integration.connected ? 'bg-green-500' : integration.comingSoon ? 'bg-yellow-500' : 'bg-gray-400'}`} />
              <CardHeader className="pl-5">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Icon className={`w-5 h-5 ${integration.iconColor}`} />
                    {integration.name}
                  </CardTitle>
                  <div className="flex items-center gap-3">
                    {integration.connected ? (
                      <Badge className="bg-green-500/10 text-green-600 border-green-200 gap-1" variant="outline">
                        <CheckCircle2 className="w-3 h-3" />
                        {isRu ? 'Подключён' : 'Connected'}
                      </Badge>
                    ) : integration.comingSoon ? (
                      <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-200 gap-1" variant="outline">
                        <Clock className="w-3 h-3" />
                        {isRu ? 'Скоро' : 'Coming Soon'}
                      </Badge>
                    ) : (
                      <Badge className="bg-gray-500/10 text-gray-500 border-gray-200 gap-1" variant="outline">
                        <XCircle className="w-3 h-3" />
                        {isRu ? 'Не подключён' : 'Disconnected'}
                      </Badge>
                    )}
                    <Switch checked={integration.enabled} onCheckedChange={() => toggleEnabled(integration.id)} disabled={integration.comingSoon} />
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pl-5">
                {integration.comingSoon ? (
                  <p className="text-sm text-muted-foreground">{isRu ? 'Интеграция будет доступна скоро.' : 'Integration coming soon.'}</p>
                ) : (
                  <div className="space-y-3">
                    {integration.fields.map(field => (
                      <div key={field.key}>
                        <Label className="text-xs">{isRu ? field.labelRu : field.labelEn}</Label>
                        <Input
                          type={field.type}
                          value={field.value}
                          onChange={(e) => updateField(integration.id, field.key, e.target.value)}
                          placeholder={isRu ? 'Введите значение...' : 'Enter value...'}
                          className="mt-1 text-xs font-mono h-8"
                          disabled={!integration.enabled}
                        />
                      </div>
                    ))}
                    {/* Test Connection Button */}
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full gap-2 text-xs"
                      onClick={() => testConnection(integration.id)}
                      disabled={testing === integration.id || !integration.enabled}
                    >
                      {testing === integration.id ? (
                        <><Loader2 className="w-3 h-3 animate-spin" />{isRu ? 'Проверка...' : 'Testing...'}</>
                      ) : (
                        <><Wifi className="w-3 h-3" />{isRu ? 'Проверить связь' : 'Test Connection'}</>
                      )}
                    </Button>
                    {testResults[integration.id] && (
                      <div className={`text-xs flex items-center gap-1 ${testResults[integration.id] === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                        {testResults[integration.id] === 'success' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                        {testResults[integration.id] === 'success' ? (isRu ? 'Подключение успешно' : 'Connection successful') : (isRu ? 'Ошибка подключения' : 'Connection failed')}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Messages */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">{isRu ? 'Последние сообщения' : 'Recent Messages'}</CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-64">
            <div className="space-y-2">
              {recentMessages.map(msg => (
                <div key={msg.id} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/30 transition-colors">
                  <div className="w-8 h-8 rounded-full bg-youth/10 flex items-center justify-center shrink-0">
                    <Send className="w-3.5 h-3.5 text-youth" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{msg.from}</span>
                      <Badge variant="outline" className="text-[10px]">{msg.platform}</Badge>
                      <span className="text-[10px] text-muted-foreground ml-auto">{msg.time}</span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{msg.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </motion.div>
  )
}
