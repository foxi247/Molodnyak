# 🚀 ПОЛНАЯ ИНСТРУКЦИЯ ПО ДЕПЛОЮ
# Молодёжный центр Дербента — Youth Center Platform

---

## 📋 СОДЕРЖАНИЕ

1. [Шаг 1: Настройка Supabase (SQL Editor)](#шаг-1-настройка-supabase)
2. [Шаг 2: Создание первого Super Admin](#шаг-2-создание-super-admin)
3. [Шаг 3: Загрузка в GitHub](#шаг-3-загрузка-в-github)
4. [Шаг 4: Деплой на Vercel](#шаг-4-деплой-на-vercel)
5. [Шаг 5: Проверка работы](#шаг-5-проверка-работы)
6. [Решение проблем](#решение-проблем)

---

## Шаг 1: Настройка Supabase

### 1.1 Откройте SQL Editor

1. Зайдите на https://supabase.com/dashboard
2. Выберите ваш проект: `lcssohcpppelkxgqtzld`
3. В левом меню нажмите **SQL Editor** (иконка с `</>`)

### 1.2 Выполните SQL — Создание всех таблиц

**Скопируйте и выполните ВЕСЬ следующий SQL за один раз:**

```sql
-- ============================================
-- YOUTH CENTER DERBENT - SUPABASE SCHEMA
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- PROFILES (extends Supabase auth.users)
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'volunteer' CHECK (role IN ('super_admin', 'admin', 'editor', 'volunteer')),
  phone TEXT,
  avatar_url TEXT,
  bio TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login_at TIMESTAMPTZ
);

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'role', 'volunteer')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- ROLE PERMISSIONS
-- ============================================
CREATE TABLE IF NOT EXISTS role_permissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'admin', 'editor', 'volunteer')),
  section TEXT NOT NULL,
  can_view BOOLEAN NOT NULL DEFAULT false,
  can_edit BOOLEAN NOT NULL DEFAULT false,
  can_delete BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(role, section)
);

-- Seed default permissions
INSERT INTO role_permissions (role, section, can_view, can_edit, can_delete) VALUES
-- super_admin: full access
('super_admin', 'dashboard', true, true, true),
('super_admin', 'cms-pages', true, true, true),
('super_admin', 'cms-news', true, true, true),
('super_admin', 'cms-events', true, true, true),
('super_admin', 'cms-projects', true, true, true),
('super_admin', 'cms-opportunities', true, true, true),
('super_admin', 'cms-gallery', true, true, true),
('super_admin', 'cms-faq', true, true, true),
('super_admin', 'cms-team', true, true, true),
('super_admin', 'cms-partners', true, true, true),
('super_admin', 'cms-documents', true, true, true),
('super_admin', 'crm-leads', true, true, true),
('super_admin', 'crm-contacts', true, true, true),
('super_admin', 'crm-applications', true, true, true),
('super_admin', 'crm-pipeline', true, true, true),
('super_admin', 'users', true, true, true),
('super_admin', 'tasks', true, true, true),
('super_admin', 'ai-config', true, true, true),
('super_admin', 'settings', true, true, true),
-- admin: full access
('admin', 'dashboard', true, true, true),
('admin', 'cms-pages', true, true, true),
('admin', 'cms-news', true, true, true),
('admin', 'cms-events', true, true, true),
('admin', 'cms-projects', true, true, true),
('admin', 'cms-opportunities', true, true, true),
('admin', 'cms-gallery', true, true, true),
('admin', 'cms-faq', true, true, true),
('admin', 'cms-team', true, true, true),
('admin', 'cms-partners', true, true, true),
('admin', 'cms-documents', true, true, true),
('admin', 'crm-leads', true, true, true),
('admin', 'crm-contacts', true, true, true),
('admin', 'crm-applications', true, true, true),
('admin', 'crm-pipeline', true, true, true),
('admin', 'users', true, true, true),
('admin', 'tasks', true, true, true),
('admin', 'ai-config', true, true, true),
('admin', 'settings', true, true, true),
-- editor: can view/edit CMS, tasks
('editor', 'dashboard', true, true, false),
('editor', 'cms-pages', true, true, false),
('editor', 'cms-news', true, true, false),
('editor', 'cms-events', true, true, false),
('editor', 'cms-projects', true, true, false),
('editor', 'cms-opportunities', true, true, false),
('editor', 'cms-gallery', true, true, false),
('editor', 'cms-faq', true, true, false),
('editor', 'cms-team', true, true, false),
('editor', 'cms-partners', true, true, false),
('editor', 'cms-documents', true, true, false),
('editor', 'tasks', true, true, false),
-- volunteer: only dashboard and tasks
('volunteer', 'dashboard', true, false, false),
('volunteer', 'tasks', true, false, false)
ON CONFLICT (role, section) DO NOTHING;

-- ============================================
-- TASKS & ACHIEVEMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_by UUID NOT NULL REFERENCES profiles(id),
  assigned_to UUID REFERENCES profiles(id),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'submitted', 'approved', 'rejected')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  photo_url TEXT,
  submission_notes TEXT,
  submitted_at TIMESTAMPTZ,
  reviewed_at TIMESTAMPTZ,
  reviewed_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id),
  task_id UUID REFERENCES tasks(id),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  badge_icon TEXT,
  points INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- CMS TABLES
-- ============================================
CREATE TABLE IF NOT EXISTS news (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_en TEXT,
  content TEXT NOT NULL DEFAULT '',
  content_en TEXT,
  excerpt TEXT,
  excerpt_en TEXT,
  image_url TEXT,
  category TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_en TEXT,
  description TEXT NOT NULL DEFAULT '',
  description_en TEXT,
  image_url TEXT,
  date DATE,
  time TEXT,
  location TEXT,
  location_en TEXT,
  category TEXT,
  is_published BOOLEAN NOT NULL DEFAULT false,
  max_participants INTEGER,
  current_participants INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS programs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_en TEXT,
  description TEXT NOT NULL DEFAULT '',
  description_en TEXT,
  image_url TEXT,
  icon TEXT,
  category TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_en TEXT,
  description TEXT NOT NULL DEFAULT '',
  description_en TEXT,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'planning' CHECK (status IN ('planning', 'active', 'completed', 'on_hold')),
  start_date DATE,
  end_date DATE,
  is_published BOOLEAN NOT NULL DEFAULT false,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS opportunities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_en TEXT,
  description TEXT NOT NULL DEFAULT '',
  description_en TEXT,
  type TEXT NOT NULL DEFAULT 'other' CHECK (type IN ('grant', 'internship', 'job', 'competition', 'volunteer', 'other')),
  deadline DATE,
  url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gallery_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_en TEXT,
  image_url TEXT NOT NULL,
  category TEXT,
  event_id UUID REFERENCES events(id) ON DELETE SET NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS faq_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question TEXT NOT NULL,
  question_en TEXT,
  answer TEXT NOT NULL,
  answer_en TEXT,
  category TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  name_en TEXT,
  role TEXT NOT NULL,
  role_en TEXT,
  bio TEXT,
  bio_en TEXT,
  photo_url TEXT,
  email TEXT,
  phone TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS partners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  name_en TEXT,
  logo_url TEXT,
  website TEXT,
  description TEXT,
  description_en TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  title_en TEXT,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  category TEXT,
  is_public BOOLEAN NOT NULL DEFAULT false,
  created_by UUID NOT NULL REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- CRM TABLES
-- ============================================
CREATE TABLE IF NOT EXISTS contact_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  subject TEXT,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'closed')),
  replied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS crm_leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  source TEXT NOT NULL DEFAULT 'other' CHECK (source IN ('website', 'telegram', 'instagram', 'referral', 'event', 'other')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'proposal', 'converted', 'lost')),
  notes TEXT,
  assigned_to UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  program TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================
-- SETTINGS & SEO
-- ============================================
CREATE TABLE IF NOT EXISTS site_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'general',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS page_seo (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  page_slug TEXT NOT NULL UNIQUE,
  seo_title TEXT,
  seo_description TEXT,
  seo_keywords TEXT,
  og_image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Seed default settings
INSERT INTO site_settings (key, value, category) VALUES
('site_name', 'Молодёжный центр Дербента', 'general'),
('site_description', 'Пространство возможностей для молодёжи', 'general'),
('site_email', 'info@youthcenter-derbent.ru', 'general'),
('site_phone', '+7 (87240) 4-55-66', 'general'),
('site_address', 'г. Дербент, ул. Ленина, 15', 'general'),
('primary_color', '#7c3aed', 'branding'),
('accent_color', '#a855f7', 'branding'),
('meta_title', 'Молодёжный центр Дербента', 'seo'),
('meta_description', 'Пространство возможностей для молодёжи. Образование, технологии, спорт и творчество.', 'seo'),
('meta_keywords', 'молодёжный центр, дербент, молодёжь, образование, технологии', 'seo'),
('email_notifications', 'true', 'notifications'),
('push_notifications', 'false', 'notifications'),
('chatbot_enabled', 'true', 'chatbot'),
('chatbot_greeting', 'Привет! Я ассистент Молодёжного центра. Чем могу помочь?', 'chatbot')
ON CONFLICT (key) DO NOTHING;

-- Seed default page SEO
INSERT INTO page_seo (page_slug, seo_title, seo_description, seo_keywords) VALUES
('home', 'Молодёжный центр Дербента | Youth Center Derbent', 'Пространство возможностей для молодёжи. Образование, технологии, спорт, волонтёрство.', 'молодёжный центр, дербент, молодёжь, программы, мероприятия'),
('about', 'О центре | Молодёжный центр Дербента', 'Узнайте больше о Молодёжном центре Дербента — нашей миссии, команде и ценностях.', 'о центре, миссия, команда, дербент'),
('programs', 'Программы | Молодёжный центр Дербента', 'Образовательные и развивающие программы для молодёжи в Дербенте.', 'программы, образование, технологии, спорт, творчество'),
('events', 'Мероприятия | Молодёжный центр Дербента', 'Анонсы и расписание мероприятий для молодёжи в Дербенте.', 'мероприятия, афиша, события, дербент'),
('news', 'Новости | Молодёжный центр Дербента', 'Последние новости и обновления Молодёжного центра Дербента.', 'новости, обновления, дербент'),
('projects', 'Проекты | Молодёжный центр Дербента', 'Текущие и завершённые проекты Молодёжного центра Дербента.', 'проекты, инициативы, дербент'),
('opportunities', 'Возможности | Молодёжный центр Дербента', 'Гранты, стажировки, конкурсы и другие возможности для молодёжи.', 'возможности, гранты, стажировки, конкурсы'),
('gallery', 'Галерея | Молодёжный центр Дербента', 'Фотогалерея мероприятий и проектов Молодёжного центра Дербента.', 'галерея, фото, мероприятия'),
('contact', 'Контакты | Молодёжный центр Дербента', 'Свяжитесь с Молодёжным центром Дербента.', 'контакты, связь, адрес, телефон')
ON CONFLICT (page_slug) DO NOTHING;

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can update any profile" ON profiles FOR UPDATE USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
);
CREATE POLICY "Admins can insert profiles" ON profiles FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
);

ALTER TABLE role_permissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Role permissions are viewable by authenticated users" ON role_permissions FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "Only admins can manage permissions" ON role_permissions FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own or assigned tasks" ON tasks FOR SELECT USING (
  auth.uid() = assigned_to OR auth.uid() = created_by OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);
CREATE POLICY "Admins and editors can create tasks" ON tasks FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);
CREATE POLICY "Users can update assigned tasks" ON tasks FOR UPDATE USING (
  auth.uid() = assigned_to OR auth.uid() = created_by OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own achievements" ON achievements FOR SELECT USING (
  auth.uid() = user_id OR
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);
CREATE POLICY "Admins and editors can create achievements" ON achievements FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE news ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published news is viewable by all" ON news FOR SELECT USING (is_published = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage news" ON news FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published events are viewable by all" ON events FOR SELECT USING (is_published = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage events" ON events FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active programs are viewable by all" ON programs FOR SELECT USING (is_active = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage programs" ON programs FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published projects are viewable by all" ON projects FOR SELECT USING (is_published = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage projects" ON projects FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE opportunities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active opportunities are viewable by all" ON opportunities FOR SELECT USING (is_active = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage opportunities" ON opportunities FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE gallery_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Gallery items are viewable by all" ON gallery_items FOR SELECT USING (true);
CREATE POLICY "Admins and editors can manage gallery" ON gallery_items FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE faq_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Published FAQ is viewable by all" ON faq_items FOR SELECT USING (is_published = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage FAQ" ON faq_items FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active team members are viewable by all" ON team_members FOR SELECT USING (is_active = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage team" ON team_members FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE partners ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Active partners are viewable by all" ON partners FOR SELECT USING (is_active = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor')));
CREATE POLICY "Admins and editors can manage partners" ON partners FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public documents are viewable by all" ON documents FOR SELECT USING (is_public = true OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Admins and editors can manage documents" ON documents FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage contact messages" ON contact_messages FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);
CREATE POLICY "Anyone can submit contact messages" ON contact_messages FOR INSERT WITH CHECK (true);

ALTER TABLE crm_leads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage leads" ON crm_leads FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

ALTER TABLE applications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage applications" ON applications FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);
CREATE POLICY "Anyone can submit applications" ON applications FOR INSERT WITH CHECK (true);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Settings are viewable by all" ON site_settings FOR SELECT USING (true);
CREATE POLICY "Only admins can manage settings" ON site_settings FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin'))
);

ALTER TABLE page_seo ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Page SEO is viewable by all" ON page_seo FOR SELECT USING (true);
CREATE POLICY "Only admins can manage page SEO" ON page_seo FOR ALL USING (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('super_admin', 'admin', 'editor'))
);

-- ============================================
-- UPDATED_AT TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tasks_updated_at BEFORE UPDATE ON tasks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER news_updated_at BEFORE UPDATE ON news FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER events_updated_at BEFORE UPDATE ON events FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER programs_updated_at BEFORE UPDATE ON programs FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER opportunities_updated_at BEFORE UPDATE ON opportunities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER faq_items_updated_at BEFORE UPDATE ON faq_items FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER crm_leads_updated_at BEFORE UPDATE ON crm_leads FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER applications_updated_at BEFORE UPDATE ON applications FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER site_settings_updated_at BEFORE UPDATE ON site_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER page_seo_updated_at BEFORE UPDATE ON page_seo FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

Нажмите **Run** (или `Ctrl+Enter`). Вы должны увидеть "Success" для всех команд.

---

## Шаг 2: Создание Super Admin

### Вариант А: Через Supabase Dashboard (рекомендуется)

1. В Supabase Dashboard откройте **Authentication** > **Users**
2. Нажмите **Add user** > **Create new user**
3. Заполните:
   - **Email**: `admin@youthcenter-derbent.ru`
   - **Password**: `Admin123!` (или ваш надёжный пароль)
   - **Auto Confirm User**: ВКЛЮЧИТЕ эту галочку!
4. Нажмите **Create user**
5. Скопируйте **User ID** (UUID) созданного пользователя
6. Вернитесь в **SQL Editor** и выполните:

```sql
-- Замените USER_ID_HERE на скопированный ID пользователя
UPDATE profiles
SET role = 'super_admin', name = 'Главный Администратор'
WHERE id = 'USER_ID_HERE';
```

### Вариант Б: Через SQL (если не хотите использовать Dashboard)

```sql
-- Создание пользователя через SQL (замените пароль на свой!)
-- ВНИМАНИЕ: Пароль должен быть минимум 6 символов
INSERT INTO auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_user_meta_data,
  raw_app_meta_data
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  uuid_generate_v4(),
  'authenticated',
  'authenticated',
  'admin@youthcenter-derbent.ru',
  crypt('Admin123!', gen_salt('bf')),
  now(),
  now(),
  now(),
  '{"name": "Главный Администратор", "role": "super_admin"}',
  '{"provider": "email", "providers": ["email"]}'
);

-- Триггер автоматически создаст профиль.
-- Обновите роль на super_admin:
UPDATE profiles
SET role = 'super_admin'
WHERE email = 'admin@youthcenter-derbent.ru';
```

---

## Шаг 3: Загрузка в GitHub

### 3.1 Получите Service Role Key из Supabase

1. В Supabase Dashboard: **Settings** > **API**
2. Скопируйте **service_role** key (секретный, НЕ публикуйте в GitHub!)
3. Он понадобится для `.env.local` и Vercel

### 3.2 Подготовьте проект локально

```bash
# Перейдите в папку проекта
cd /home/z/my-project

# Создайте .env.local с вашими ключами
cat > .env.local << 'EOF'
NEXT_PUBLIC_SUPABASE_URL=https://lcssohcpppelkxgqtzld.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_sjGDO3Nae4VeKFrwI1cPag_kSNxyF1X
SUPABASE_SERVICE_ROLE_KEY=ВСТАВЬТЕ_СЮДА_SERVICE_ROLE_KEY
EOF

# Установите зависимости
npm install

# Проверьте что проект собирается
npm run build
```

### 3.3 Создайте репозиторий на GitHub

1. Зайдите на https://github.com/new
2. Название: `youth-center-derbent`
3. **Private** (рекомендуется, т.к. содержит ключи в .env)
4. НЕ добавляйте README, .gitignore, license (они уже есть)
5. Нажмите **Create repository**

### 3.4 Загрузите код в GitHub

```bash
cd /home/z/my-project

# Инициализируйте git (если ещё не)
git init

# Добавьте все файлы (.env.local НЕ добавится — он в .gitignore)
git add .

# Проверьте что .env.local НЕ в списке
git status

# Сделайте первый коммит
git commit -m "Initial commit: Youth Center Derbent platform"

# Добавьте remote (замените USERNAME на ваш GitHub логин)
git remote add origin https://github.com/USERNAME/youth-center-derbent.git

# Установите главную ветку и отправьте
git branch -M main
git push -u origin main
```

---

## Шаг 4: Деплой на Vercel

### 4.1 Подключите Vercel

1. Зайдите на https://vercel.com
2. Нажмите **Add New** > **Project**
3. Выберите **Import Git Repository**
4. Найдите `youth-center-derbent` и нажмите **Import**

### 4.2 Настройте переменные окружения

**ЭТО САМЫЙ ВАЖНЫЙ ШАГ!** Без этих переменных проект не запустится.

В разделе **Environment Variables** добавьте ВСЕ три переменные:

| Имя (Name) | Значение (Value) |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://lcssohcpppelkxgqtzld.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `sb_publishable_sjGDO3Nae4VeKFrwI1cPag_kSNxyF1X` |
| `SUPABASE_SERVICE_ROLE_KEY` | *(вставьте service_role key из Supabase)* |

### 4.3 Настройки сборки

Vercel автоматически определит Next.js проект. Убедитесь:

- **Framework Preset**: Next.js
- **Build Command**: `next build` (по умолчанию)
- **Output Directory**: `.next` (по умолчанию)
- **Install Command**: `npm install` (по умолчанию)

### 4.4 Деплой

Нажмите **Deploy** и подождите 2-5 минут.

Vercel автоматически:
- Установит зависимости
- Соберёт проект
- Развернёт на CDN

После завершения вы получите URL вида:
`https://youth-center-derbent.vercel.app`

---

## Шаг 5: Проверка работы

### 5.1 Проверьте сайт

Откройте ваш URL и проверьте:
- Главная страница загружается
- Навигация работает
- AI чат-виджет работает
- Страницы переключаются

### 5.2 Проверьте админ-панель

1. Перейдите по адресу `https://ваш-домен.vercel.app`
2. Нажмите **Вход для администрации** (или перейдите к авторизации)
3. Войдите с данными super_admin:
   - Email: `admin@youthcenter-derbent.ru`
   - Пароль: ваш пароль
4. Проверьте что админ-панель открывается

### 5.3 Создайте первого пользователя

1. В админ-панели перейдите в **Пользователи**
2. Нажмите **Добавить пользователя**
3. Заполните данные и выберите роль
4. Попробуйте войти под новым пользователем

---

## Решение проблем

### Проблема: Build failed на Vercel

```bash
# Проверьте локально что проект собирается
cd /home/z/my-project
npm run build

# Если есть ошибки TypeScript — проект использует ignoreBuildErrors: true
# но лучше исправить реальные ошибки
```

### Проблема: "Invalid login credentials"

1. Проверьте что пользователь создан в Supabase Dashboard > Authentication
2. Проверьте что **email_confirmed_at** не пустой
3. Проверьте что профиль создан в таблице `profiles`

### Проблема: 500 ошибка на API

1. Проверьте что `SUPABASE_SERVICE_ROLE_KEY` добавлен в Vercel Environment Variables
2. В Supabase Dashboard проверьте что URL проекта совпадает
3. Проверьте логи: Vercel Dashboard > ваш проект > Deployments > Function Logs

### Проблема: Профиль не создаётся при регистрации

1. Проверьте что триггер `on_auth_user_created` создан
2. Выполните в SQL Editor:
```sql
SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
```
3. Если триггера нет — выполните SQL из Шага 1

### Проблема: Сброс базы данных (только для Super Admin)

Выполните в Supabase SQL Editor:

```sql
-- ОСТОРОЖНО: УДАЛЯЕТ ВСЕ ДАННЫЕ (кроме пользователей auth)
TRUNCATE tasks, achievements, news, events, programs, projects,
  opportunities, gallery_items, faq_items, team_members, partners,
  documents, contact_messages, crm_leads, applications,
  site_settings, page_seo, role_permissions RESTART IDENTITY CASCADE;

-- Пересоздайте начальные данные
INSERT INTO site_settings (key, value, category) VALUES
('site_name', 'Молодёжный центр Дербента', 'general'),
('site_description', 'Пространство возможностей для молодёжи', 'general'),
('site_email', 'info@youthcenter-derbent.ru', 'general'),
('site_phone', '+7 (87240) 4-55-66', 'general'),
('site_address', 'г. Дербент, ул. Ленина, 15', 'general'),
('primary_color', '#7c3aed', 'branding'),
('accent_color', '#a855f7', 'branding'),
('meta_title', 'Молодёжный центр Дербента', 'seo'),
('meta_description', 'Пространство возможностей для молодёжи.', 'seo'),
('meta_keywords', 'молодёжный центр, дербент, молодёжь', 'seo'),
('email_notifications', 'true', 'notifications'),
('chatbot_enabled', 'true', 'chatbot'),
('chatbot_greeting', 'Привет! Я ассистент Молодёжного центра. Чем могу помочь?', 'chatbot')
ON CONFLICT (key) DO NOTHING;

INSERT INTO page_seo (page_slug, seo_title, seo_description, seo_keywords) VALUES
('home', 'Молодёжный центр Дербента', 'Пространство возможностей для молодёжи.', 'молодёжный центр, дербент'),
('about', 'О центре | Молодёжный центр Дербента', 'О нас.', 'о центре, дербент'),
('programs', 'Программы | Молодёжный центр Дербента', 'Программы для молодёжи.', 'программы, образование'),
('events', 'Мероприятия | Молодёжный центр Дербента', 'Мероприятия.', 'мероприятия, дербент'),
('news', 'Новости | Молодёжный центр Дербента', 'Новости.', 'новости'),
('projects', 'Проекты | Молодёжный центр Дербента', 'Проекты.', 'проекты'),
('opportunities', 'Возможности | Молодёжный центр Дербента', 'Возможности.', 'возможности, гранты'),
('gallery', 'Галерея | Молодёжный центр Дербента', 'Галерея.', 'галерея, фото'),
('contact', 'Контакты | Молодёжный центр Дербента', 'Контакты.', 'контакты')
ON CONFLICT (page_slug) DO NOTHING;
```

---

## 📌 Быстрая сводка команд

```bash
# === ЛОКАЛЬНО ===
cd /home/z/my-project
npm install
npm run build        # проверить что собирается
npm run dev          # запустить локально на :3000

# === GITHUB ===
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/USERNAME/youth-center-derbent.git
git branch -M main
git push -u origin main

# === VERCEL ===
# Импортируйте репозиторий на vercel.com
# Добавьте 3 Environment Variables
# Deploy!
```

### Ключи Supabase (уже настроены):
- **URL**: `https://lcssohcpppelkxgqtzld.supabase.co`
- **Anon Key**: `sb_publishable_sjGDO3Nae4VeKFrwI1cPag_kSNxyF1X`
- **Service Role Key**: *(получите из Supabase Dashboard > Settings > API)*
