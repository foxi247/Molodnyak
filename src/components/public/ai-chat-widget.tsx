'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { MessageCircle, X, Send, Bot, User, Sparkles, ExternalLink } from 'lucide-react'
import { useAppStore, type PublicPage } from '@/store/use-store'
import { useTranslation } from '@/hooks/use-translation'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  navigateTo?: string | null
}

const pageLabels: Record<string, { ru: string; en: string }> = {
  home: { ru: 'Главная', en: 'Home' },
  about: { ru: 'О центре', en: 'About' },
  programs: { ru: 'Программы', en: 'Programs' },
  events: { ru: 'Мероприятия', en: 'Events' },
  news: { ru: 'Новости', en: 'News' },
  projects: { ru: 'Проекты', en: 'Projects' },
  opportunities: { ru: 'Возможности', en: 'Opportunities' },
  gallery: { ru: 'Галерея', en: 'Gallery' },
  contact: { ru: 'Контакты', en: 'Contact' },
}

export function AiChatWidget() {
  const { aiChatOpen, setAiChatOpen, setCurrentPage } = useAppStore()
  const { t, locale } = useTranslation()
  const [messages, setMessages] = useState<Message[]>([
    { id: 'greeting', role: 'assistant', content: t.aiChat.greeting },
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  useEffect(() => {
    if (aiChatOpen) {
      setTimeout(() => inputRef.current?.focus(), 300)
    }
  }, [aiChatOpen])

  const handleNavigate = (page: string) => {
    setCurrentPage(page as PublicPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setIsTyping(true)

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage.content, locale }),
      })
      const data = await res.json()

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.reply || (locale === 'ru' ? 'Не удалось получить ответ.' : 'Could not get a response.'),
        navigateTo: data.navigateTo || null,
      }

      setMessages((prev) => [...prev, assistantMessage])

      // Auto-navigate after a short delay so the user sees the message first
      if (data.navigateTo) {
        setTimeout(() => {
          handleNavigate(data.navigateTo)
          // Optionally close chat after navigation
          // setAiChatOpen(false)
        }, 1500)
      }
    } catch {
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        role: 'assistant',
        content: locale === 'ru'
          ? 'Извините, произошла ошибка. Попробуйте ещё раз.'
          : 'Sorry, an error occurred. Please try again.',
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsTyping(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <>
      {/* Chat toggle button */}
      <motion.button
        onClick={() => setAiChatOpen(!aiChatOpen)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-gradient-to-br from-youth to-youth-accent text-white shadow-xl shadow-youth/30 hover:shadow-youth/50 flex items-center justify-center transition-shadow group"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <AnimatePresence mode="wait">
          {aiChatOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-6 h-6" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative"
            >
              <MessageCircle className="w-6 h-6" />
              {/* Pulse ring */}
              <span className="absolute inset-0 rounded-2xl animate-pulse-glow" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>

      {/* Chat window */}
      <AnimatePresence>
        {aiChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed bottom-24 right-6 z-50 w-[380px] max-w-[calc(100vw-48px)] bg-white dark:bg-youth-dark rounded-2xl shadow-2xl shadow-youth/20 border border-youth/10 overflow-hidden flex flex-col"
            style={{ maxHeight: 'min(600px, calc(100vh - 140px))' }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-youth to-youth-accent p-4 flex items-center gap-3 shrink-0">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">{t.aiChat.title}</h3>
                <p className="text-white/60 text-xs">{locale === 'ru' ? 'Молодёжный центр Дербента' : 'Youth Center of Derbent'}</p>
              </div>
            </div>

            {/* Messages */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-4"
              style={{ maxHeight: 'calc(min(600px, calc(100vh - 140px)) - 140px)' }}
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    msg.role === 'assistant'
                      ? 'bg-youth/10 text-youth'
                      : 'bg-youth-accent/10 text-youth-accent'
                  }`}>
                    {msg.role === 'assistant' ? (
                      <Bot className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                  <div className="max-w-[80%]">
                    <div className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'assistant'
                        ? 'bg-muted text-foreground'
                        : 'bg-youth text-white'
                    }`}>
                      {msg.content}
                    </div>
                    {/* Navigation button */}
                    {msg.navigateTo && msg.role === 'assistant' && (
                      <motion.button
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        onClick={() => handleNavigate(msg.navigateTo!)}
                        className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-youth/10 hover:bg-youth/20 text-youth text-xs font-medium transition-colors border border-youth/20 hover:border-youth/40"
                      >
                        <ExternalLink className="w-3 h-3" />
                        {locale === 'ru' ? 'Перейти в' : 'Go to'} "{pageLabels[msg.navigateTo]?.[locale] || msg.navigateTo}"
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              ))}

              {/* Typing indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-2"
                >
                  <div className="w-8 h-8 rounded-lg bg-youth/10 text-youth flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-muted rounded-2xl px-4 py-3">
                    <div className="flex gap-1.5">
                      <motion.div
                        className="w-2 h-2 rounded-full bg-youth/50"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                      />
                      <motion.div
                        className="w-2 h-2 rounded-full bg-youth/50"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }}
                      />
                      <motion.div
                        className="w-2 h-2 rounded-full bg-youth/50"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }}
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick action suggestions */}
            {messages.length <= 2 && (
              <div className="px-4 pb-2 shrink-0">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { page: 'programs', label: locale === 'ru' ? 'Программы' : 'Programs' },
                    { page: 'events', label: locale === 'ru' ? 'Мероприятия' : 'Events' },
                    { page: 'news', label: locale === 'ru' ? 'Новости' : 'News' },
                    { page: 'opportunities', label: locale === 'ru' ? 'Возможности' : 'Opportunities' },
                    { page: 'contact', label: locale === 'ru' ? 'Контакты' : 'Contact' },
                  ].map((item) => (
                    <button
                      key={item.page}
                      onClick={() => {
                        setInput(item.label)
                        // Auto-send the quick action
                        const userMsg: Message = {
                          id: `user-${Date.now()}`,
                          role: 'user',
                          content: item.label,
                        }
                        setMessages((prev) => [...prev, userMsg])
                        setIsTyping(true)

                        fetch('/api/ai-chat', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ message: item.label, locale }),
                        })
                          .then((r) => r.json())
                          .then((data) => {
                            const assistantMsg: Message = {
                              id: `assistant-${Date.now()}`,
                              role: 'assistant',
                              content: data.reply || (locale === 'ru' ? 'Не удалось получить ответ.' : 'Could not get a response.'),
                              navigateTo: data.navigateTo || null,
                            }
                            setMessages((prev) => [...prev, assistantMsg])
                            if (data.navigateTo) {
                              setTimeout(() => handleNavigate(data.navigateTo), 1500)
                            }
                          })
                          .catch(() => {
                            setMessages((prev) => [...prev, {
                              id: `error-${Date.now()}`,
                              role: 'assistant' as const,
                              content: locale === 'ru' ? 'Извините, произошла ошибка.' : 'Sorry, an error occurred.',
                            }])
                          })
                          .finally(() => setIsTyping(false))
                      }}
                      className="px-2.5 py-1 rounded-full bg-youth/5 hover:bg-youth/10 text-youth text-xs font-medium transition-colors border border-youth/10"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <div className="p-3 border-t border-youth/5 bg-white/50 dark:bg-youth-dark/50 shrink-0">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={t.aiChat.placeholder}
                  disabled={isTyping}
                  className="flex-1 bg-muted/50 border border-youth/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-youth/30 placeholder:text-muted-foreground disabled:opacity-50"
                />
                <motion.button
                  onClick={sendMessage}
                  disabled={!input.trim() || isTyping}
                  className="w-10 h-10 rounded-xl bg-youth hover:bg-youth/80 text-white flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                  whileTap={{ scale: 0.9 }}
                >
                  <Send className="w-4 h-4" />
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
