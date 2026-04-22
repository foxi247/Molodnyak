'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, Clock, Send, CheckCircle } from 'lucide-react'
import { useTranslation } from '@/hooks/use-translation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { useToast } from '@/hooks/use-toast'

const contactCards = [
  { icon: MapPin, color: 'from-youth to-violet-500' },
  { icon: Phone, color: 'from-emerald-500 to-teal-500' },
  { icon: Mail, color: 'from-amber-500 to-orange-500' },
  { icon: Clock, color: 'from-rose-500 to-pink-500' },
]

export function ContactPage() {
  const { t, locale } = useTranslation()
  const { toast } = useToast()
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setSent(true)
        setForm({ name: '', email: '', phone: '', subject: '', message: '' })
        toast({
          title: locale === 'ru' ? 'Отправлено!' : 'Sent!',
          description: locale === 'ru' ? 'Ваше сообщение отправлено' : 'Your message has been sent',
        })
      }
    } catch {
      toast({
        title: t.common.error,
        variant: 'destructive',
      })
    } finally {
      setSending(false)
    }
  }

  const contactInfo = [
    {
      icon: MapPin,
      color: 'from-youth to-violet-500',
      title: t.contact.address,
      value: locale === 'ru' ? 'г. Дербент, ул. Ленина, 15' : 'Derbent, 15 Lenin St.',
    },
    {
      icon: Phone,
      color: 'from-emerald-500 to-teal-500',
      title: t.contact.phone,
      value: '+7 (87240) 4-55-66',
    },
    {
      icon: Mail,
      color: 'from-amber-500 to-orange-500',
      title: t.contact.email,
      value: 'info@youthcenter-derbent.ru',
    },
    {
      icon: Clock,
      color: 'from-rose-500 to-pink-500',
      title: locale === 'ru' ? 'Часы работы' : 'Working Hours',
      value: locale === 'ru' ? 'Пн-Сб: 9:00 - 20:00' : 'Mon-Sat: 9:00 - 20:00',
    },
  ]

  const faqItems = [
    {
      question: locale === 'ru' ? 'Как стать участником центра?' : 'How to become a center member?',
      answer: locale === 'ru'
        ? 'Для участия в программах центра необходимо зарегистрироваться на сайте или прийти лично по адресу: г. Дербент, ул. Ленина, 15. Регистрация бесплатна.'
        : 'To participate in center programs, register on the website or visit us at: Derbent, 15 Lenin St. Registration is free.',
    },
    {
      question: locale === 'ru' ? 'Какие программы доступны?' : 'What programs are available?',
      answer: locale === 'ru'
        ? 'Мы предлагаем программы по образованию, технологиям, спорту, волонтёрству, предпринимательству, искусству, медиа и социальным проектам.'
        : 'We offer programs in education, technology, sports, volunteering, entrepreneurship, art, media, and social projects.',
    },
    {
      question: locale === 'ru' ? 'Есть ли возрастные ограничения?' : 'Are there age restrictions?',
      answer: locale === 'ru'
        ? 'Наши программы рассчитаны на молодых людей от 14 до 35 лет. Некоторые мероприятия могут иметь другие возрастные рамки.'
        : 'Our programs are designed for young people aged 14-35. Some events may have different age limits.',
    },
    {
      question: locale === 'ru' ? 'Как подать заявку на грант?' : 'How to apply for a grant?',
      answer: locale === 'ru'
        ? 'Информацию о доступных грантах и порядке подачи заявок можно найти в разделе «Возможности» на нашем сайте или обратиться к менеджерам центра.'
        : 'Information about available grants and application procedures can be found in the "Opportunities" section of our website or by contacting center managers.',
    },
  ]

  return (
    <div className="pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl sm:text-5xl font-extrabold gradient-text mb-4">{t.contact.title}</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">{t.contact.subtitle}</p>
        </motion.div>

        {/* Contact info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
          {contactInfo.map((info, i) => (
            <motion.div
              key={info.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="hover:-translate-y-1 hover:shadow-lg hover:shadow-youth/5 transition-all duration-300 border-youth/5">
                <CardContent className="p-5 text-center">
                  <div className={`w-11 h-11 mx-auto mb-3 rounded-xl bg-gradient-to-br ${info.color} flex items-center justify-center shadow-lg`}>
                    <info.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{info.title}</h3>
                  <p className="text-sm text-muted-foreground">{info.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="border-youth/5 shadow-lg">
              <CardContent className="p-6 sm:p-8">
                {sent ? (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <CheckCircle className="w-8 h-8 text-emerald-500" />
                    </div>
                    <h3 className="font-bold text-xl mb-2">
                      {locale === 'ru' ? 'Сообщение отправлено!' : 'Message sent!'}
                    </h3>
                    <p className="text-muted-foreground mb-6">
                      {locale === 'ru' ? 'Мы свяжемся с вами в ближайшее время' : 'We will get back to you soon'}
                    </p>
                    <Button
                      onClick={() => setSent(false)}
                      variant="outline"
                      className="border-youth/20 text-youth"
                    >
                      {locale === 'ru' ? 'Отправить ещё' : 'Send another'}
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t.contact.name} *</Label>
                        <Input
                          required
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          placeholder={locale === 'ru' ? 'Ваше имя' : 'Your name'}
                          className="border-youth/10 focus:border-youth/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{t.contact.email} *</Label>
                        <Input
                          required
                          type="email"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                          placeholder="email@example.com"
                          className="border-youth/10 focus:border-youth/30"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t.contact.phone}</Label>
                        <Input
                          type="tel"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          placeholder="+7 (___) ___-__-__"
                          className="border-youth/10 focus:border-youth/30"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>{t.contact.subject}</Label>
                        <Input
                          value={form.subject}
                          onChange={(e) => setForm({ ...form, subject: e.target.value })}
                          placeholder={locale === 'ru' ? 'Тема обращения' : 'Subject'}
                          className="border-youth/10 focus:border-youth/30"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>{t.contact.message} *</Label>
                      <Textarea
                        required
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        placeholder={locale === 'ru' ? 'Ваше сообщение...' : 'Your message...'}
                        rows={5}
                        className="border-youth/10 focus:border-youth/30 resize-none"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={sending}
                      className="w-full bg-youth hover:bg-youth/80 text-white h-11"
                    >
                      {sending ? (
                        <div className="flex items-center gap-2">
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          {t.common.loading}
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <Send className="w-4 h-4" />
                          {t.contact.send}
                        </div>
                      )}
                    </Button>
                  </form>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Map placeholder & FAQ */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-8"
          >
            {/* Map placeholder */}
            <Card className="border-youth/5 overflow-hidden">
              <CardContent className="p-0">
                <div className="aspect-video bg-gradient-to-br from-youth/5 to-youth-accent/5 flex items-center justify-center">
                  <div className="text-center">
                    <MapPin className="w-12 h-12 text-youth/40 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">
                      {locale === 'ru' ? 'г. Дербент, ул. Ленина, 15' : 'Derbent, 15 Lenin St.'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {locale === 'ru' ? 'Карта загрузится здесь' : 'Map will load here'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* FAQ */}
            <Card className="border-youth/5">
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4 gradient-text">{t.contact.faq}</h3>
                <Accordion type="single" collapsible className="w-full">
                  {faqItems.map((faq, i) => (
                    <AccordionItem key={i} value={`faq-${i}`} className="border-youth/5">
                      <AccordionTrigger className="text-sm font-medium text-left hover:text-youth transition-colors">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-sm text-muted-foreground leading-relaxed">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
