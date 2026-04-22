'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import {
  MessageSquare, Send, Bot, User, Sparkles, Languages,
  FileText, TrendingUp, CalendarPlus, Lightbulb, Loader2,
} from 'lucide-react'

interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const quickCommands = [
  { id: 'rewrite', icon: Sparkles, labelRu: 'Переписать контент', labelEn: 'Rewrite content', prompt: 'Перепиши следующий текст, сделай его более привлекательным для молодёжной аудитории:' },
  { id: 'translate', icon: Languages, labelRu: 'Перевести на EN', labelEn: 'Translate to EN', prompt: 'Переведи следующий текст на английский язык:' },
  { id: 'generate', icon: FileText, labelRu: 'Сгенерировать текст', labelEn: 'Generate page text', prompt: 'Сгенерируй текст для страницы "О центре" Молодёжного центра Дербента. Текст должен быть вдохновляющим и информативным.' },
  { id: 'seo', icon: TrendingUp, labelRu: 'Улучшить SEO', labelEn: 'Improve SEO', prompt: 'Проанализируй и предложи улучшения SEO для следующего контента:' },
  { id: 'event', icon: CalendarPlus, labelRu: 'Создать мероприятие', labelEn: 'Create event', prompt: 'Помоги создать описание для нового мероприятия в Молодёжном центре. Категория: IT/Технологии, формат: хакатон.' },
  { id: 'improve', icon: Lightbulb, labelRu: 'Предложить улучшения', labelEn: 'Suggest improvements', prompt: 'Проанализируй текущую структуру сайта Молодёжного центра и предложи улучшения для повышения вовлечённости молодёжи.' },
]

const welcomeRu = 'Привет! Я ИИ-ассистент администратора Молодёжного центра Дербента. Выберите быструю команду или задайте вопрос!'
const welcomeEn = 'Hello! I am the admin AI assistant for the Derbent Youth Center. Choose a quick command or ask a question!'

export function AiAdminAssistantPage() {
  const { locale } = useTranslation()
  const isRu = locale === 'ru'
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 1, role: 'assistant', content: isRu ? welcomeRu : welcomeEn, timestamp: new Date() },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return
    const userMsg: ChatMessage = { id: Date.now(), role: 'user', content: text, timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setIsLoading(true)

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, locale, type: 'admin' }),
      })
      const data = await res.json()
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: data.reply || (isRu ? 'Не удалось получить ответ.' : 'Could not get a response.'), timestamp: new Date() }])
    } catch {
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', content: isRu ? 'Ошибка при обращении к ИИ.' : 'Error contacting AI.', timestamp: new Date() }])
    } finally {
      setIsLoading(false)
    }
  }

  const formatMsg = (content: string) => {
    return content.split('\n').map((line, i) => {
      let f = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      if (f.startsWith('- ')) f = '• ' + f.slice(2)
      return <span key={i}><span dangerouslySetInnerHTML={{ __html: f }} />{i < content.split('\n').length - 1 && <br />}</span>
    })
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-youth" />
          {isRu ? 'ИИ-ассистент администратора' : 'Admin AI Assistant'}
        </h2>
        <Badge className="bg-green-500/10 text-green-600 border-green-200 gap-1" variant="outline">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          {isRu ? 'GPT-4o активен' : 'GPT-4o active'}
        </Badge>
      </div>

      {/* Quick Command Buttons at Top */}
      <div className="flex flex-wrap gap-2">
        {quickCommands.map(cmd => {
          const Icon = cmd.icon
          return (
            <Button
              key={cmd.id}
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5"
              onClick={() => sendMessage(cmd.prompt)}
              disabled={isLoading}
            >
              <Icon className="w-3.5 h-3.5 text-youth" />
              {isRu ? cmd.labelRu : cmd.labelEn}
            </Button>
          )
        })}
      </div>

      {/* Chat Card */}
      <Card className="h-[calc(100vh-280px)] flex flex-col">
        {/* Messages */}
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="space-y-4 max-w-3xl mx-auto">
            <AnimatePresence>
              {messages.map(msg => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-youth/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4 text-youth" />
                    </div>
                  )}
                  <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${msg.role === 'user' ? 'bg-youth text-youth-foreground' : 'bg-muted/50 border'}`}>
                    <div className="leading-relaxed">{formatMsg(msg.content)}</div>
                    <p className={`text-[10px] mt-1.5 ${msg.role === 'user' ? 'text-youth-foreground/60' : 'text-muted-foreground'}`}>
                      {msg.timestamp.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {isLoading && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-youth/10 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-youth" />
                </div>
                <div className="bg-muted/50 border rounded-xl px-4 py-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="w-3 h-3 animate-spin" />
                    {isRu ? 'Думаю...' : 'Thinking...'}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="border-t p-3">
          <div className="flex gap-2 max-w-3xl mx-auto">
            <Input
              placeholder={isRu ? 'Введите запрос...' : 'Enter a prompt...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) } }}
              disabled={isLoading}
              className="flex-1"
            />
            <Button onClick={() => sendMessage(input)} disabled={isLoading || !input.trim()} className="gap-2">
              <Send className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
