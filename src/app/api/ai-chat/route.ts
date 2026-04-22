import { NextRequest, NextResponse } from 'next/server'

// Map of keywords to pages for navigation
const pageKeywords: Record<string, { ru: string[]; en: string[]; page: string }> = {
  home: {
    ru: ['главная', 'домой', 'на главную', 'главную', 'дом', 'начало', 'на старт'],
    en: ['home', 'main', 'main page', 'start', 'homepage', 'landing'],
    page: 'home',
  },
  about: {
    ru: ['о нас', 'о центре', 'про центр', 'информация', 'узнать больше', 'кто мы', 'о проекте'],
    en: ['about', 'about us', 'info', 'information', 'who we are', 'about center'],
    page: 'about',
  },
  programs: {
    ru: ['программ', 'направлен', 'образован', 'технологи', 'спорт', 'волонтёр', 'предпринимательств', 'искусств', 'медиа', 'сообществ', 'курс', 'обучен', 'творчеств'],
    en: ['program', 'education', 'technology', 'sport', 'volunteer', 'entrepreneurship', 'art', 'media', 'community', 'course', 'training', 'creative'],
    page: 'programs',
  },
  events: {
    ru: ['мероприят', 'событи', 'хакатон', 'мастер-класс', 'турнир', 'выставк', 'встреч', 'конференц', 'фестиваль', 'конкурс'],
    en: ['event', 'hackathon', 'workshop', 'tournament', 'exhibition', 'meetup', 'conference', 'festival', 'competition'],
    page: 'events',
  },
  news: {
    ru: ['новост', 'ново', 'стать', 'анонс', 'объявлен', 'публикац', 'блог', 'что нового'],
    en: ['news', 'article', 'announcement', 'blog', 'what\'s new', 'latest', 'update'],
    page: 'news',
  },
  projects: {
    ru: ['проект', 'проекты', 'инициатив', 'стартап'],
    en: ['project', 'initiative', 'startup'],
    page: 'projects',
  },
  opportunities: {
    ru: ['возможност', 'грант', 'стажировк', 'стипенди', 'возможн'],
    en: ['opportunit', 'grant', 'internship', 'scholarship'],
    page: 'opportunities',
  },
  gallery: {
    ru: ['галере', 'фото', 'видео', 'медиатек', 'изображен', 'картинк'],
    en: ['gallery', 'photo', 'video', 'media', 'image', 'picture'],
    page: 'gallery',
  },
  contact: {
    ru: ['контакт', 'связ', 'адрес', 'телефон', 'почт', 'написать', 'сообщен', 'обратиться'],
    en: ['contact', 'reach', 'address', 'phone', 'email', 'write', 'message us'],
    page: 'contact',
  },
}

function detectPage(message: string, locale: string): string | null {
  const lowerMsg = message.toLowerCase()
  for (const [, config] of Object.entries(pageKeywords)) {
    const keywords = locale === 'ru' ? config.ru : config.en
    if (keywords.some(kw => lowerMsg.includes(kw))) {
      return config.page
    }
  }
  return null
}

export async function POST(req: NextRequest) {
  try {
    const { message, locale } = await req.json()

    // Detect if user wants to navigate to a page
    const targetPage = detectPage(message, locale)

    // Use z-ai-web-dev-sdk for AI responses
    const ZAI = (await import('z-ai-web-dev-sdk')).default
    const zai = await ZAI.create()

    const systemPrompt = locale === 'ru'
      ? `Ты — ассистент Молодёжного центра Дербента. Отвечай на вопросы о программах, мероприятиях, возможностях центра. Будь дружелюбным и кратким. Помогай пользователям найти нужную информацию. Если спрашивают о программах — направляй в раздел "Программы". Если о мероприятиях — в раздел "Мероприятия". Если о возможностях — в раздел "Возможности". Если о контактах — в раздел "Контакты". Если о новостях — в раздел "Новости". Если о проектах — в раздел "Проекты". Если о галерее — в раздел "Галерея". Когда направляешь куда-то, просто скажи короткий ответ и не пиши длинные предложения.`
      : `You are an assistant for the Youth Center of Derbent. Answer questions about programs, events, opportunities. Be friendly and concise. Help users find information. If asked about programs — direct to "Programs". Events — "Events". Opportunities — "Opportunities". Contacts — "Contact". News — "News". Projects — "Projects". Gallery — "Gallery". When directing somewhere, keep it short and don't write long sentences.`

    const completion = await zai.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ],
    })

    const reply = completion.choices?.[0]?.message?.content || (locale === 'ru' ? 'Извините, не удалось получить ответ.' : 'Sorry, could not get a response.')

    return NextResponse.json({
      reply,
      navigateTo: targetPage,
    })
  } catch (error) {
    console.error('AI Chat error:', error)
    // Fallback response when AI is not available
    const { locale = 'ru', message: msg } = await req.json().catch(() => ({ locale: 'ru', message: '' }))
    const lowerMsg = msg?.toLowerCase() || ''
    const targetPage = detectPage(msg || '', locale)

    let reply = locale === 'ru'
      ? 'Привет! Я ассистент Молодёжного центра Дербента. Чем могу помочь? Спросите о программах, мероприятиях, новостях, возможностях или контактах.'
      : 'Hi! I\'m the Youth Center of Derbent assistant. How can I help? Ask about programs, events, news, opportunities, or contacts.'

    if (lowerMsg.includes('программ') || lowerMsg.includes('program')) {
      reply = locale === 'ru'
        ? 'У нас 8 направлений: Образование, Технологии, Спорт, Волонтёрство, Предпринимательство, Искусство, Медиа и Сообщество. Перенаправляю вас в раздел "Программы"!'
        : 'We offer 8 directions: Education, Technology, Sports, Volunteering, Entrepreneurship, Art, Media, and Community. Let me take you to Programs!'
    } else if (lowerMsg.includes('мероприят') || lowerMsg.includes('event')) {
      reply = locale === 'ru'
        ? 'У нас регулярно проходят мероприятия — хакатоны, мастер-классы, турниры и выставки. Перенаправляю вас в раздел "Мероприятия"!'
        : 'We regularly host events — hackathons, workshops, tournaments, and exhibitions. Let me take you to Events!'
    } else if (lowerMsg.includes('контакт') || lowerMsg.includes('contact') || lowerMsg.includes('адрес') || lowerMsg.includes('address')) {
      reply = locale === 'ru'
        ? 'Наш адрес: г. Дербент, ул. Ленина, 15. Перенаправляю вас в раздел "Контакты"!'
        : 'Our address: Derbent, 15 Lenin St. Let me take you to Contacts!'
    } else if (lowerMsg.includes('возможн') || lowerMsg.includes('opportunit') || lowerMsg.includes('грант') || lowerMsg.includes('grant')) {
      reply = locale === 'ru'
        ? 'У нас есть гранты, стажировки, конкурсы, стипендии и обучающие программы. Перенаправляю вас в раздел "Возможности"!'
        : 'We have grants, internships, competitions, scholarships, and training programs. Let me take you to Opportunities!'
    } else if (lowerMsg.includes('новост') || lowerMsg.includes('news')) {
      reply = locale === 'ru'
        ? 'Перенаправляю вас в раздел "Новости"!'
        : 'Let me take you to News!'
    } else if (lowerMsg.includes('проект') || lowerMsg.includes('project')) {
      reply = locale === 'ru'
        ? 'Перенаправляю вас в раздел "Проекты"!'
        : 'Let me take you to Projects!'
    } else if (lowerMsg.includes('галере') || lowerMsg.includes('gallery') || lowerMsg.includes('фото') || lowerMsg.includes('photo')) {
      reply = locale === 'ru'
        ? 'Перенаправляю вас в раздел "Галерея"!'
        : 'Let me take you to Gallery!'
    } else if (lowerMsg.includes('о нас') || lowerMsg.includes('about')) {
      reply = locale === 'ru'
        ? 'Перенаправляю вас в раздел "О центре"!'
        : 'Let me take you to About!'
    }

    return NextResponse.json({
      reply,
      navigateTo: targetPage,
    })
  }
}
