import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireSuperAdmin } from '@/lib/supabase/auth-helpers'

// DELETE /api/seed — super_admin: reset and re-seed database
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireSuperAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const admin = createAdminClient()

    // Delete all data from tables (respecting foreign key order)
    const tablesToDelete = [
      'achievements',
      'tasks',
      'gallery_items',
      'documents',
      'faq_items',
      'team_members',
      'partners',
      'news',
      'events',
      'projects',
      'opportunities',
      'programs',
      'applications',
      'crm_leads',
      'contact_messages',
      'page_seo',
      'site_settings',
      'role_permissions',
    ]

    for (const table of tablesToDelete) {
      const { error } = await admin.from(table).delete().neq('id', '00000000-0000-0000-0000-000000000000')
      if (error) {
        console.error(`[SEED_DELETE] Error clearing ${table}:`, error)
      }
    }

    // Re-seed default settings
    const defaultSettings = [
      { key: 'site_name', value: 'Молодёжный центр Дербента', category: 'general' },
      { key: 'site_description', value: 'Пространство возможностей для молодёжи', category: 'general' },
      { key: 'site_email', value: 'info@youthcenter-derbent.ru', category: 'general' },
      { key: 'site_phone', value: '+7 (87240) 4-55-66', category: 'general' },
      { key: 'site_address', value: 'г. Дербент, ул. Ленина, 15', category: 'general' },
      { key: 'primary_color', value: '#7c3aed', category: 'branding' },
      { key: 'accent_color', value: '#a855f7', category: 'branding' },
      { key: 'meta_title', value: 'Молодёжный центр Дербента', category: 'seo' },
      { key: 'meta_description', value: 'Пространство возможностей для молодёжи. Образование, технологии, спорт и творчество.', category: 'seo' },
      { key: 'meta_keywords', value: 'молодёжный центр, дербент, молодёжь, образование, технологии', category: 'seo' },
      { key: 'email_notifications', value: 'true', category: 'notifications' },
      { key: 'push_notifications', value: 'false', category: 'notifications' },
      { key: 'chatbot_enabled', value: 'true', category: 'chatbot' },
      { key: 'chatbot_greeting', value: 'Привет! Я ассистент Молодёжного центра. Чем могу помочь?', category: 'chatbot' },
    ]

    const { error: settingsError } = await admin.from('site_settings').insert(defaultSettings)
    if (settingsError) {
      console.error('[SEED] Settings insert error:', settingsError)
    }

    // Re-seed default page SEO
    const defaultPageSeo = [
      { page_slug: 'home', seo_title: 'Молодёжный центр Дербента | Youth Center Derbent', seo_description: 'Пространство возможностей для молодёжи. Образование, технологии, спорт, волонтёрство.', seo_keywords: 'молодёжный центр, дербент, молодёжь, программы, мероприятия' },
      { page_slug: 'about', seo_title: 'О центре | Молодёжный центр Дербента', seo_description: 'Узнайте больше о Молодёжном центре Дербента — нашей миссии, команде и ценностях.', seo_keywords: 'о центре, миссия, команда, дербент' },
      { page_slug: 'programs', seo_title: 'Программы | Молодёжный центр Дербента', seo_description: 'Образовательные и развивающие программы для молодёжи в Дербенте.', seo_keywords: 'программы, образование, технологии, спорт, творчество' },
      { page_slug: 'events', seo_title: 'Мероприятия | Молодёжный центр Дербента', seo_description: 'Анонсы и расписание мероприятий для молодёжи в Дербенте.', seo_keywords: 'мероприятия, афиша, события, дербент' },
      { page_slug: 'news', seo_title: 'Новости | Молодёжный центр Дербента', seo_description: 'Последние новости и обновления Молодёжного центра Дербента.', seo_keywords: 'новости, обновления, дербент' },
      { page_slug: 'projects', seo_title: 'Проекты | Молодёжный центр Дербента', seo_description: 'Текущие и завершённые проекты Молодёжного центра Дербента.', seo_keywords: 'проекты, инициативы, дербент' },
      { page_slug: 'opportunities', seo_title: 'Возможности | Молодёжный центр Дербента', seo_description: 'Гранты, стажировки, конкурсы и другие возможности для молодёжи.', seo_keywords: 'возможности, гранты, стажировки, конкурсы' },
      { page_slug: 'gallery', seo_title: 'Галерея | Молодёжный центр Дербента', seo_description: 'Фотогалерея мероприятий и проектов Молодёжного центра Дербента.', seo_keywords: 'галерея, фото, мероприятия' },
      { page_slug: 'contact', seo_title: 'Контакты | Молодёжный центр Дербента', seo_description: 'Свяжитесь с Молодёжным центром Дербента.', seo_keywords: 'контакты, связь, адрес, телефон' },
    ]

    const { error: seoError } = await admin.from('page_seo').insert(defaultPageSeo)
    if (seoError) {
      console.error('[SEED] Page SEO insert error:', seoError)
    }

    // Get super_admin id for created_by fields
    const { data: superAdminProfile } = await admin
      .from('profiles')
      .select('id')
      .eq('role', 'super_admin')
      .limit(1)
      .single()

    const creatorId = superAdminProfile?.id || authResult.user.id

    // Seed sample programs
    const samplePrograms = [
      { title: 'Образование', title_en: 'Education', description: 'Образовательные программы и курсы', description_en: 'Educational programs and courses', icon: 'graduation-cap', category: 'education', is_active: true, sort_order: 1 },
      { title: 'Технологии', title_en: 'Technology', description: 'IT-направление и цифровые навыки', description_en: 'IT direction and digital skills', icon: 'laptop', category: 'technology', is_active: true, sort_order: 2 },
      { title: 'Спорт', title_en: 'Sports', description: 'Спортивные секции и турниры', description_en: 'Sports sections and tournaments', icon: 'trophy', category: 'sports', is_active: true, sort_order: 3 },
      { title: 'Волонтёрство', title_en: 'Volunteering', description: 'Волонтёрские программы и проекты', description_en: 'Volunteer programs and projects', icon: 'heart', category: 'volunteering', is_active: true, sort_order: 4 },
      { title: 'Предпринимательство', title_en: 'Entrepreneurship', description: 'Поддержка стартапов и бизнес-инкубатор', description_en: 'Startup support and business incubator', icon: 'rocket', category: 'entrepreneurship', is_active: true, sort_order: 5 },
      { title: 'Искусство', title_en: 'Art', description: 'Творческие мастерские и выставки', description_en: 'Creative workshops and exhibitions', icon: 'palette', category: 'art', is_active: true, sort_order: 6 },
      { title: 'Медиа', title_en: 'Media', description: 'Медиа-продакшн и журналистика', description_en: 'Media production and journalism', icon: 'camera', category: 'media', is_active: true, sort_order: 7 },
      { title: 'Сообщество', title_en: 'Community', description: 'Социальные проекты и инициативы', description_en: 'Social projects and initiatives', icon: 'users', category: 'community', is_active: true, sort_order: 8 },
    ]

    const { error: programsError } = await admin.from('programs').insert(samplePrograms)
    if (programsError) {
      console.error('[SEED] Programs insert error:', programsError)
    }

    // Seed sample news
    const sampleNews = [
      { title: 'Открытие нового сезона 2026', title_en: 'New Season 2026 Opening', content: 'Молодёжный центр Дербента открывает новый сезон программ и мероприятий!', content_en: 'Youth Center of Derbent opens a new season of programs and events!', excerpt: 'Открытие нового сезона', excerpt_en: 'New season opening', category: 'announcement', is_published: true, created_by: creatorId },
      { title: 'Новая технологическая лаборатория', title_en: 'New Technology Lab', content: 'В центре открылась новая лаборатория с современным оборудованием.', content_en: 'A new lab with modern equipment has opened at the center.', excerpt: 'Открытие лаборатории', excerpt_en: 'Lab opening', category: 'technology', is_published: true, created_by: creatorId },
      { title: 'Победители молодёжных грантов', title_en: 'Youth Grant Winners', content: 'Подведены итоги конкурса на молодёжные гранты 2026.', content_en: 'Results of the 2026 youth grants competition are in.', excerpt: 'Итоги грантового конкурса', excerpt_en: 'Grant competition results', category: 'community', is_published: true, created_by: creatorId },
    ]

    const { error: newsError } = await admin.from('news').insert(sampleNews)
    if (newsError) {
      console.error('[SEED] News insert error:', newsError)
    }

    // Seed sample events
    const sampleEvents = [
      { title: 'Хакатон «Код будущего»', title_en: 'Hackathon "Code of the Future"', description: '48-часовой хакатон для молодых разработчиков', description_en: '48-hour hackathon for young developers', date: '2026-05-15', time: '10:00', location: 'Молодёжный центр, зал А', location_en: 'Youth Center, Hall A', category: 'technology', is_published: true, max_participants: 100, current_participants: 0, created_by: creatorId },
      { title: 'Питчинг стартапов', title_en: 'Startup Pitch Session', description: 'Презентация стартап-проектов перед инвесторами', description_en: 'Startup project presentations to investors', date: '2026-05-20', time: '14:00', location: 'Коворкинг центр', location_en: 'Coworking Center', category: 'entrepreneurship', is_published: true, max_participants: 50, current_participants: 0, created_by: creatorId },
      { title: 'Волонтёрский субботник', title_en: 'Volunteer Cleanup', description: 'Совместная уборка набережной Дербента', description_en: 'Joint cleanup of the Derbent embankment', date: '2026-04-28', time: '09:00', location: 'Набережная Дербента', location_en: 'Derbent Embankment', category: 'community', is_published: true, max_participants: 200, current_participants: 0, created_by: creatorId },
    ]

    const { error: eventsError } = await admin.from('events').insert(sampleEvents)
    if (eventsError) {
      console.error('[SEED] Events insert error:', eventsError)
    }

    // Seed sample projects
    const sampleProjects = [
      { title: 'Умный город Дербент', title_en: 'Smart City Derbent', description: 'Инновационный проект умного города', description_en: 'Innovative smart city project', status: 'active', is_published: true, created_by: creatorId },
      { title: 'Эко-волонтёры', title_en: 'Eco Volunteers', description: 'Экологический волонтёрский проект', description_en: 'Environmental volunteer project', status: 'active', is_published: true, created_by: creatorId },
      { title: 'Цифровая грамотность', title_en: 'Digital Literacy', description: 'Программа цифровой грамотности для молодёжи', description_en: 'Digital literacy program for youth', status: 'active', is_published: true, created_by: creatorId },
    ]

    const { error: projectsError } = await admin.from('projects').insert(sampleProjects)
    if (projectsError) {
      console.error('[SEED] Projects insert error:', projectsError)
    }

    // Seed sample opportunities
    const sampleOpportunities = [
      { title: 'Президентский грант 2026', title_en: 'Presidential Grant 2026', description: 'Грантовая поддержка социальных проектов', description_en: 'Grant support for social projects', type: 'grant', deadline: '2026-06-30', is_active: true },
      { title: 'Стажировка в Яндекс', title_en: 'Yandex Tech Internship', description: 'Стажировка для начинающих IT-специалистов', description_en: 'Internship for aspiring IT specialists', type: 'internship', deadline: '2026-05-15', is_active: true },
      { title: 'Молодёжный конкурс 2026', title_en: 'Youth Competition 2026', description: 'Конкурс молодых талантов', description_en: 'Young talents competition', type: 'competition', deadline: '2026-07-01', is_active: true },
    ]

    const { error: oppError } = await admin.from('opportunities').insert(sampleOpportunities)
    if (oppError) {
      console.error('[SEED] Opportunities insert error:', oppError)
    }

    // Seed sample FAQ
    const sampleFaq = [
      { question: 'Как стать участником центра?', question_en: 'How to become a center member?', answer: 'Для участия в программах центра необходимо зарегистрироваться на сайте или прийти лично по адресу: г. Дербент, ул. Ленина, 15. Регистрация бесплатна.', answer_en: 'To participate in center programs, register on the website or visit us at: Derbent, 15 Lenin St. Registration is free.', category: 'general', sort_order: 1, is_published: true },
      { question: 'Какие программы доступны?', question_en: 'What programs are available?', answer: 'Мы предлагаем программы по образованию, технологиям, спорту, волонтёрству, предпринимательству, искусству, медиа и социальным проектам.', answer_en: 'We offer programs in education, technology, sports, volunteering, entrepreneurship, art, media, and social projects.', category: 'programs', sort_order: 2, is_published: true },
      { question: 'Есть ли возрастные ограничения?', question_en: 'Are there age restrictions?', answer: 'Наши программы рассчитаны на молодых людей от 14 до 35 лет. Некоторые мероприятия могут иметь другие возрастные рамки.', answer_en: 'Our programs are designed for young people aged 14-35. Some events may have different age limits.', category: 'general', sort_order: 3, is_published: true },
      { question: 'Как подать заявку на грант?', question_en: 'How to apply for a grant?', answer: 'Информацию о доступных грантах и порядке подачи заявок можно найти в разделе «Возможности» на нашем сайте или обратиться к менеджерам центра.', answer_en: 'Information about available grants and application procedures can be found in the "Opportunities" section of our website or by contacting center managers.', category: 'funding', sort_order: 4, is_published: true },
    ]

    const { error: faqError } = await admin.from('faq_items').insert(sampleFaq)
    if (faqError) {
      console.error('[SEED] FAQ insert error:', faqError)
    }

    // Seed sample team members
    const sampleTeam = [
      { name: 'Магомед Расулов', name_en: 'Magomed Rasulov', role: 'Директор центра', role_en: 'Center Director', bio: 'Руководитель с 10-летним опытом работы с молодёжью', bio_en: 'Leader with 10 years of youth work experience', email: 'director@youthcenter-derbent.ru', sort_order: 1, is_active: true },
      { name: 'Амина Магомедова', name_en: 'Amina Magomedova', role: 'Координатор программ', role_en: 'Programs Coordinator', bio: 'Координирует образовательные и творческие программы', bio_en: 'Coordinates educational and creative programs', email: 'programs@youthcenter-derbent.ru', sort_order: 2, is_active: true },
      { name: 'Артём Ким', name_en: 'Artem Kim', role: 'Руководитель IT-направления', role_en: 'IT Director', bio: 'Full-stack разработчик и ментор', bio_en: 'Full-stack developer and mentor', email: 'tech@youthcenter-derbent.ru', sort_order: 3, is_active: true },
    ]

    const { error: teamError } = await admin.from('team_members').insert(sampleTeam)
    if (teamError) {
      console.error('[SEED] Team insert error:', teamError)
    }

    // Seed sample partners
    const samplePartners = [
      { name: 'Министерство по делам молодёжи РД', name_en: 'Ministry of Youth Affairs RD', sort_order: 1, is_active: true },
      { name: 'Технопарк Дагестан', name_en: 'Technopark Dagestan', sort_order: 2, is_active: true },
      { name: 'Фонд президентских грантов', name_en: 'Presidential Grants Foundation', sort_order: 3, is_active: true },
    ]

    const { error: partnersError } = await admin.from('partners').insert(samplePartners)
    if (partnersError) {
      console.error('[SEED] Partners insert error:', partnersError)
    }

    // Seed sample CRM leads
    const sampleLeads = [
      { name: 'Ахмед Магомедов', email: 'ahmed@mail.ru', phone: '+7 928 123-45-67', source: 'website', status: 'new' },
      { name: 'Мария Петрова', email: 'maria@gmail.com', phone: '+7 918 987-65-43', source: 'telegram', status: 'contacted' },
      { name: 'Тимур Алиев', email: 'timur@yandex.ru', source: 'event', status: 'qualified' },
    ]

    const { error: leadsError } = await admin.from('crm_leads').insert(sampleLeads)
    if (leadsError) {
      console.error('[SEED] Leads insert error:', leadsError)
    }

    // Seed sample contact messages
    const sampleContacts = [
      { name: 'Фарид Муртузалиев', email: 'farid@mail.ru', subject: 'Запись на курсы программирования', message: 'Здравствуйте! Хочу записаться на курсы программирования. Какие есть варианты?', status: 'new' },
      { name: 'Аиша Гаджимурадова', email: 'aisha@gmail.com', subject: 'Волонтёрская программа', message: 'Подскажите, как можно присоединиться к волонтёрской программе?', status: 'read' },
    ]

    const { error: contactsError } = await admin.from('contact_messages').insert(sampleContacts)
    if (contactsError) {
      console.error('[SEED] Contacts insert error:', contactsError)
    }

    // Seed role permissions
    const sections = [
      'dashboard', 'cms-pages', 'cms-news', 'cms-events', 'cms-projects',
      'cms-opportunities', 'cms-gallery', 'cms-faq', 'cms-team', 'cms-partners',
      'cms-documents', 'crm-leads', 'crm-contacts', 'crm-applications', 'crm-pipeline',
      'users', 'tasks', 'ai-config', 'settings',
    ]

    const rolePerms = []
    for (const section of sections) {
      rolePerms.push({ role: 'super_admin', section, can_view: true, can_edit: true, can_delete: true })
      rolePerms.push({ role: 'admin', section, can_view: true, can_edit: true, can_delete: true })
      const isCmsOrTask = ['dashboard', 'cms-pages', 'cms-news', 'cms-events', 'cms-projects', 'cms-opportunities', 'cms-gallery', 'cms-faq', 'cms-team', 'cms-partners', 'cms-documents', 'tasks'].includes(section)
      rolePerms.push({ role: 'editor', section, can_view: isCmsOrTask, can_edit: isCmsOrTask, can_delete: false })
      const isDashboardOrTasks = ['dashboard', 'tasks'].includes(section)
      rolePerms.push({ role: 'volunteer', section, can_view: isDashboardOrTasks, can_edit: false, can_delete: false })
    }

    const { error: permError } = await admin.from('role_permissions').insert(rolePerms)
    if (permError) {
      console.error('[SEED] Permissions insert error:', permError)
    }

    return NextResponse.json({ success: true, message: 'Database reset and seeded successfully' })
  } catch (error) {
    console.error('[SEED_DELETE]', error)
    return NextResponse.json({ error: 'Failed to reset and seed database' }, { status: 500 })
  }
}

// GET /api/seed — super_admin: seed data (without reset)
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireSuperAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const admin = createAdminClient()

    // Seed default settings (upsert-like: skip if exists)
    const defaultSettings = [
      { key: 'site_name', value: 'Молодёжный центр Дербента', category: 'general' },
      { key: 'site_description', value: 'Пространство возможностей для молодёжи', category: 'general' },
      { key: 'site_email', value: 'info@youthcenter-derbent.ru', category: 'general' },
      { key: 'site_phone', value: '+7 (87240) 4-55-66', category: 'general' },
      { key: 'site_address', value: 'г. Дербент, ул. Ленина, 15', category: 'general' },
      { key: 'primary_color', value: '#7c3aed', category: 'branding' },
      { key: 'accent_color', value: '#a855f7', category: 'branding' },
      { key: 'meta_title', value: 'Молодёжный центр Дербента', category: 'seo' },
      { key: 'meta_description', value: 'Пространство возможностей для молодёжи. Образование, технологии, спорт и творчество.', category: 'seo' },
      { key: 'meta_keywords', value: 'молодёжный центр, дербент, молодёжь, образование, технологии', category: 'seo' },
      { key: 'email_notifications', value: 'true', category: 'notifications' },
      { key: 'push_notifications', value: 'false', category: 'notifications' },
      { key: 'chatbot_enabled', value: 'true', category: 'chatbot' },
      { key: 'chatbot_greeting', value: 'Привет! Я ассистент Молодёжного центра. Чем могу помочь?', category: 'chatbot' },
    ]

    for (const setting of defaultSettings) {
      const { data: existing } = await admin.from('site_settings').select('id').eq('key', setting.key).single()
      if (!existing) {
        await admin.from('site_settings').insert(setting)
      }
    }

    // Seed default page SEO (skip if exists)
    const defaultPageSeo = [
      { page_slug: 'home', seo_title: 'Молодёжный центр Дербента | Youth Center Derbent', seo_description: 'Пространство возможностей для молодёжи. Образование, технологии, спорт, волонтёрство.', seo_keywords: 'молодёжный центр, дербент, молодёжь, программы, мероприятия' },
      { page_slug: 'about', seo_title: 'О центре | Молодёжный центр Дербента', seo_description: 'Узнайте больше о Молодёжном центре Дербента — нашей миссии, команде и ценностях.', seo_keywords: 'о центре, миссия, команда, дербент' },
      { page_slug: 'programs', seo_title: 'Программы | Молодёжный центр Дербента', seo_description: 'Образовательные и развивающие программы для молодёжи в Дербенте.', seo_keywords: 'программы, образование, технологии, спорт, творчество' },
      { page_slug: 'events', seo_title: 'Мероприятия | Молодёжный центр Дербента', seo_description: 'Анонсы и расписание мероприятий для молодёжи в Дербенте.', seo_keywords: 'мероприятия, афиша, события, дербент' },
      { page_slug: 'news', seo_title: 'Новости | Молодёжный центр Дербента', seo_description: 'Последние новости и обновления Молодёжного центра Дербента.', seo_keywords: 'новости, обновления, дербент' },
      { page_slug: 'projects', seo_title: 'Проекты | Молодёжный центр Дербента', seo_description: 'Текущие и завершённые проекты Молодёжного центра Дербента.', seo_keywords: 'проекты, инициативы, дербент' },
      { page_slug: 'opportunities', seo_title: 'Возможности | Молодёжный центр Дербента', seo_description: 'Гранты, стажировки, конкурсы и другие возможности для молодёжи.', seo_keywords: 'возможности, гранты, стажировки, конкурсы' },
      { page_slug: 'gallery', seo_title: 'Галерея | Молодёжный центр Дербента', seo_description: 'Фотогалерея мероприятий и проектов Молодёжного центра Дербента.', seo_keywords: 'галерея, фото, мероприятия' },
      { page_slug: 'contact', seo_title: 'Контакты | Молодёжный центр Дербента', seo_description: 'Свяжитесь с Молодёжным центром Дербента.', seo_keywords: 'контакты, связь, адрес, телефон' },
    ]

    for (const seo of defaultPageSeo) {
      const { data: existing } = await admin.from('page_seo').select('id').eq('page_slug', seo.page_slug).single()
      if (!existing) {
        await admin.from('page_seo').insert(seo)
      }
    }

    return NextResponse.json({ success: true, message: 'Seed data inserted (skipped existing)' })
  } catch (error) {
    console.error('[SEED_GET]', error)
    return NextResponse.json({ error: 'Failed to seed database' }, { status: 500 })
  }
}
