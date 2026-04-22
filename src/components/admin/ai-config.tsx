'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  Bot, Eye, EyeOff, Save, CheckCircle2, XCircle,
  Activity, Cpu, Zap, MessageSquare, Sparkles, Languages,
  FileText, Workflow, BarChart3, ArrowUpRight,
} from 'lucide-react'

interface AIProvider {
  id: string
  name: string
  icon: string
  enabled: boolean
  apiKey: string
  model: string
  availableModels: string[]
  status: 'connected' | 'error' | 'disabled'
}

interface AIPurpose {
  id: string
  nameRu: string
  nameEn: string
  icon: React.ElementType
  providerId: string
  model: string
  systemPromptRu: string
  systemPromptEn: string
  temperature: number
  maxTokens: number
}

const initialProviders: AIProvider[] = [
  { id: 'openai', name: 'OpenAI', icon: '🤖', enabled: true, apiKey: 'sk-proj-xxxxx', model: 'gpt-4o', availableModels: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'], status: 'connected' },
  { id: 'anthropic', name: 'Anthropic', icon: '🧠', enabled: false, apiKey: '', model: 'claude-3-5-sonnet-20241022', availableModels: ['claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307', 'claude-3-opus-20240229'], status: 'disabled' },
  { id: 'google', name: 'Google AI', icon: '✨', enabled: false, apiKey: '', model: 'gemini-1.5-pro', availableModels: ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.0-pro'], status: 'disabled' },
  { id: 'mistral', name: 'Mistral AI', icon: '🌀', enabled: false, apiKey: '', model: 'mistral-large-latest', availableModels: ['mistral-large-latest', 'mistral-medium-latest', 'mistral-small-latest'], status: 'disabled' },
  { id: 'groq', name: 'Groq', icon: '⚡', enabled: false, apiKey: '', model: 'llama-3.1-70b-versatile', availableModels: ['llama-3.1-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'], status: 'disabled' },
  { id: 'openrouter', name: 'OpenRouter', icon: '🌐', enabled: false, apiKey: '', model: 'meta-llama/llama-3.1-405b-instruct', availableModels: ['meta-llama/llama-3.1-405b-instruct', 'anthropic/claude-3.5-sonnet', 'google/gemini-pro-1.5'], status: 'disabled' },
  { id: 'custom', name: 'Custom Provider', icon: '🔧', enabled: false, apiKey: '', model: '', availableModels: [], status: 'disabled' },
]

const initialPurposes: AIPurpose[] = [
  { id: 'public_assistant', nameRu: 'Публичный ассистент', nameEn: 'Public Assistant', icon: MessageSquare, providerId: 'openai', model: 'gpt-4o-mini', systemPromptRu: 'Ты — ассистент Молодёжного центра Дербента. Помогай посетителям сайта.', systemPromptEn: 'You are an assistant for the Youth Center of Derbent. Help website visitors.', temperature: 0.7, maxTokens: 1024 },
  { id: 'admin_assistant', nameRu: 'Админ-ассистент', nameEn: 'Admin Assistant', icon: Sparkles, providerId: 'openai', model: 'gpt-4o', systemPromptRu: 'Ты — ИИ-ассистент администратора. Помогай с управлением контентом и аналитикой.', systemPromptEn: 'You are an admin AI assistant. Help with content management and analytics.', temperature: 0.5, maxTokens: 2048 },
  { id: 'translation', nameRu: 'Перевод', nameEn: 'Translation', icon: Languages, providerId: 'openai', model: 'gpt-4o-mini', systemPromptRu: 'Переводи контент между русским и английским. Сохраняй стиль и тон.', systemPromptEn: 'Translate content between Russian and English. Preserve style and tone.', temperature: 0.3, maxTokens: 2048 },
  { id: 'content_generation', nameRu: 'Генерация контента', nameEn: 'Content Generation', icon: FileText, providerId: 'openai', model: 'gpt-4o', systemPromptRu: 'Генерируй качественный контент: статьи, анонсы, описания для молодёжного центра.', systemPromptEn: 'Generate quality content: articles, announcements, descriptions for the youth center.', temperature: 0.8, maxTokens: 2048 },
  { id: 'automation', nameRu: 'Автоматизация', nameEn: 'Automation', icon: Workflow, providerId: 'openai', model: 'gpt-4o-mini', systemPromptRu: 'Автоматизируй рутинные задачи: ответы на вопросы, категоризация лидов.', systemPromptEn: 'Automate routine tasks: answer questions, categorize leads.', temperature: 0.4, maxTokens: 1024 },
]

const usageData = [
  { date: '2026-04-16', requests: 89, tokens: 45200 },
  { date: '2026-04-17', requests: 112, tokens: 58400 },
  { date: '2026-04-18', requests: 95, tokens: 42100 },
  { date: '2026-04-19', requests: 134, tokens: 67300 },
  { date: '2026-04-20', requests: 156, tokens: 78500 },
  { date: '2026-04-21', requests: 147, tokens: 71200 },
  { date: '2026-04-22', requests: 128, tokens: 63400 },
]

export function AiConfigPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [providers, setProviders] = useState<AIProvider[]>(initialProviders)
  const [purposes, setPurposes] = useState<AIPurpose[]>(initialPurposes)
  const [showApiKeys, setShowApiKeys] = useState<Record<string, boolean>>({})
  const [activeTab, setActiveTab] = useState('providers')

  const toggleProvider = (id: string) => {
    setProviders(prev => prev.map(p => p.id === id ? { ...p, enabled: !p.enabled, status: p.enabled ? 'disabled' : 'connected' } : p))
  }

  const updateApiKey = (id: string, apiKey: string) => {
    setProviders(prev => prev.map(p => p.id === id ? { ...p, apiKey } : p))
  }

  const updateModel = (id: string, model: string) => {
    setProviders(prev => prev.map(p => p.id === id ? { ...p, model } : p))
  }

  const updatePurpose = (id: string, field: string, value: string | number) => {
    setPurposes(prev => prev.map(p => p.id === id ? { ...p, [field]: value } : p))
  }

  const maskKey = (key: string) => {
    if (!key) return ''
    return key.slice(0, 7) + '••••••••••••' + key.slice(-4)
  }

  const totalTokens = usageData.reduce((a, s) => a + s.tokens, 0)
  const totalRequests = usageData.reduce((a, s) => a + s.requests, 0)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <Bot className="w-5 h-5 text-youth" />
          {isRu ? 'Конфигурация ИИ' : 'AI Configuration'}
        </h2>
        <Button className="gap-2"><Save className="w-4 h-4" />{isRu ? 'Сохранить всё' : 'Save All'}</Button>
      </div>

      {/* Usage Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-youth/10"><Activity className="w-4 h-4 text-youth" /></div>
            <div>
              <p className="text-[11px] text-muted-foreground">{isRu ? 'Запросов/нед.' : 'Req/week'}</p>
              <p className="text-lg font-bold">{totalRequests.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10"><Cpu className="w-4 h-4 text-cyan-500" /></div>
            <div>
              <p className="text-[11px] text-muted-foreground">{isRu ? 'Токенов/нед.' : 'Tokens/week'}</p>
              <p className="text-lg font-bold">{(totalTokens / 1000).toFixed(1)}K</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10"><CheckCircle2 className="w-4 h-4 text-green-500" /></div>
            <div>
              <p className="text-[11px] text-muted-foreground">{isRu ? 'Успешность' : 'Success rate'}</p>
              <p className="text-lg font-bold">98.7%</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10"><ArrowUpRight className="w-4 h-4 text-purple-500" /></div>
            <div>
              <p className="text-[11px] text-muted-foreground">{isRu ? 'Провайдеров' : 'Providers'}</p>
              <p className="text-lg font-bold">{providers.filter(p => p.enabled).length}/{providers.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="providers" className="gap-1.5"><Cpu className="w-3.5 h-3.5" />{isRu ? 'Провайдеры' : 'Providers'}</TabsTrigger>
          <TabsTrigger value="purposes" className="gap-1.5"><Zap className="w-3.5 h-3.5" />{isRu ? 'Назначения' : 'Purposes'}</TabsTrigger>
          <TabsTrigger value="usage" className="gap-1.5"><BarChart3 className="w-3.5 h-3.5" />{isRu ? 'Статистика' : 'Usage'}</TabsTrigger>
        </TabsList>

        {/* Providers Tab */}
        <TabsContent value="providers" className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {providers.map(provider => (
              <Card key={provider.id} className={`relative overflow-hidden ${!provider.enabled ? 'opacity-60' : ''}`}>
                <div className={`absolute top-0 left-0 w-1 h-full ${provider.status === 'connected' ? 'bg-green-500' : provider.status === 'error' ? 'bg-red-500' : 'bg-gray-400'}`} />
                <CardHeader className="pb-3 pl-5">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <span className="text-base">{provider.icon}</span>
                      {provider.name}
                    </CardTitle>
                    <Switch checked={provider.enabled} onCheckedChange={() => toggleProvider(provider.id)} />
                  </div>
                  <CardDescription className="flex items-center gap-1.5 mt-1 text-xs">
                    {provider.status === 'connected' && <><CheckCircle2 className="w-3 h-3 text-green-500" />{isRu ? 'Подключён' : 'Connected'}</>}
                    {provider.status === 'error' && <><XCircle className="w-3 h-3 text-red-500" />{isRu ? 'Ошибка' : 'Error'}</>}
                    {provider.status === 'disabled' && <><XCircle className="w-3 h-3 text-gray-400" />{isRu ? 'Отключён' : 'Disabled'}</>}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 pl-5">
                  <div>
                    <Label className="text-xs">API Key</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <Input
                        type={showApiKeys[provider.id] ? 'text' : 'password'}
                        value={showApiKeys[provider.id] ? provider.apiKey : maskKey(provider.apiKey)}
                        onChange={(e) => updateApiKey(provider.id, e.target.value)}
                        placeholder="sk-..."
                        className="text-xs font-mono h-8"
                        disabled={!provider.enabled}
                      />
                      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={() => setShowApiKeys(prev => ({ ...prev, [provider.id]: !prev[provider.id] }))} disabled={!provider.enabled}>
                        {showApiKeys[provider.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">{isRu ? 'Модель' : 'Model'}</Label>
                    <Select value={provider.model} onValueChange={(v) => updateModel(provider.id, v)} disabled={!provider.enabled || provider.availableModels.length === 0}>
                      <SelectTrigger className="mt-1 text-xs h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {provider.availableModels.map(m => (
                          <SelectItem key={m} value={m} className="text-xs font-mono">{m}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Purposes Tab */}
        <TabsContent value="purposes" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isRu ? 'Назначение' : 'Purpose'}</TableHead>
                    <TableHead>{isRu ? 'Провайдер' : 'Provider'}</TableHead>
                    <TableHead>{isRu ? 'Модель' : 'Model'}</TableHead>
                    <TableHead>{isRu ? 'Температура' : 'Temperature'}</TableHead>
                    <TableHead>{isRu ? 'Макс. токены' : 'Max Tokens'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purposes.map(purpose => {
                    const Icon = purpose.icon
                    const selProvider = providers.find(p => p.id === purpose.providerId)
                    return (
                      <TableRow key={purpose.id}>
                        <TableCell className="font-medium text-sm flex items-center gap-2">
                          <Icon className="w-4 h-4 text-youth" />
                          {isRu ? purpose.nameRu : purpose.nameEn}
                        </TableCell>
                        <TableCell>
                          <Select value={purpose.providerId} onValueChange={(v) => updatePurpose(purpose.id, 'providerId', v)}>
                            <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {providers.filter(p => p.enabled).map(p => (
                                <SelectItem key={p.id} value={p.id}>{p.icon} {p.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Select value={purpose.model} onValueChange={(v) => updatePurpose(purpose.id, 'model', v)}>
                            <SelectTrigger className="h-8 text-xs w-40 font-mono"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {(selProvider?.availableModels || []).map(m => (
                                <SelectItem key={m} value={m} className="text-xs font-mono">{m}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <div className="w-24">
                            <span className="text-xs mr-1">{purpose.temperature}</span>
                            <Slider value={[purpose.temperature]} onValueChange={([v]) => updatePurpose(purpose.id, 'temperature', v)} min={0} max={1} step={0.1} />
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="w-28">
                            <span className="text-xs mr-1">{purpose.maxTokens}</span>
                            <Slider value={[purpose.maxTokens]} onValueChange={([v]) => updatePurpose(purpose.id, 'maxTokens', v)} min={100} max={4000} step={100} />
                          </div>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* System Prompts */}
          <div className="mt-4 space-y-4">
            {purposes.map(purpose => {
              const Icon = purpose.icon
              return (
                <Card key={purpose.id}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Icon className="w-4 h-4 text-youth" />
                      {isRu ? purpose.nameRu : purpose.nameEn} — {isRu ? 'Системный промпт' : 'System Prompt'}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">RU</Label>
                      <Textarea rows={2} value={purpose.systemPromptRu} onChange={(e) => updatePurpose(purpose.id, 'systemPromptRu', e.target.value)} className="mt-1 text-xs" />
                    </div>
                    <div>
                      <Label className="text-xs">EN</Label>
                      <Textarea rows={2} value={purpose.systemPromptEn} onChange={(e) => updatePurpose(purpose.id, 'systemPromptEn', e.target.value)} className="mt-1 text-xs" />
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </TabsContent>

        {/* Usage Tab */}
        <TabsContent value="usage" className="mt-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{isRu ? 'Использование по дням' : 'Usage by Day'}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{isRu ? 'Дата' : 'Date'}</TableHead>
                    <TableHead>{isRu ? 'Запросы' : 'Requests'}</TableHead>
                    <TableHead>{isRu ? 'Токены' : 'Tokens'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usageData.map(stat => (
                    <TableRow key={stat.date}>
                      <TableCell className="text-sm">{stat.date}</TableCell>
                      <TableCell className="text-sm">{stat.requests}</TableCell>
                      <TableCell className="text-sm">{stat.tokens.toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  )
}
