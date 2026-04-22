'use client'

import { useAppStore } from '@/store/use-store'
import { translations, type Locale } from '@/i18n/translations'

export function useTranslation() {
  const locale = useAppStore((s) => s.locale)
  const t = translations[locale]

  const setLocale = useAppStore((s) => s.setLocale)
  const toggleLocale = () => {
    setLocale(locale === 'ru' ? 'en' : 'ru')
  }

  return { t, locale, setLocale, toggleLocale }
}
