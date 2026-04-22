---
Task ID: 1
Agent: Main
Task: Complete Supabase migration with auth, roles, tasks, SEO, DB reset

Work Log:
- Installed @supabase/supabase-js and @supabase/ssr packages
- Created .env.local with Supabase credentials
- Created Supabase client utilities (client.ts, server.ts, types.ts, auth-helpers.ts)
- Created complete SQL schema for Supabase (001_initial_schema.sql) with all tables, RLS policies, triggers
- Rewrote auth system: login only (no registration), Supabase Auth with cookie-based sessions
- Auth API routes: /api/auth/login (Supabase signInWithPassword), /api/auth/me (getUser), /api/auth/register (admin-only user creation)
- Rewrote all API routes to use Supabase (news, events, projects, opportunities, contact, stats, seed, CRM leads/contacts/applications)
- Created new API routes: programs, gallery, faq, team, partners, documents, tasks, achievements, settings, seo, users
- Updated auth page: removed registration tab, login-only with Supabase Auth
- Updated store with role-based permissions (super_admin, admin, editor, volunteer)
- Updated admin layout with role-filtered sidebar navigation
- Created Tasks page with task creation, submission, review, and achievements
- Updated Users page to work with Supabase (create, update role, toggle active, delete)
- Updated Settings page with Supabase-backed settings and DB reset for super_admin
- Updated header to show "Войти" / "Админ" based on auth state
- Created middleware.ts for Supabase session refresh
- Added SEO fields to all content tables (seo_title, seo_description, seo_keywords)
- Created page_seo table and /api/seo route for per-page SEO management
- Build passes successfully with zero errors

Stage Summary:
- Full Supabase integration complete with 21 API routes
- Role-based access control: super_admin, admin, editor, volunteer
- Task/achievement system for volunteers with photo attachments and review workflow
- SEO fields on all content pages
- Super admin DB reset function
- Login-only auth (admin creates users)
- Project builds and runs successfully
