# Task: Rewrite All API Routes to Supabase

## Summary

Successfully rewrote all 10 existing API routes and created 11 new API routes, migrating from Prisma to Supabase across the entire Youth Center Derbent project.

## Routes Rewritten (10)

### Existing Routes (already using Supabase, updated to new spec)
1. **`/api/news/route.ts`** — Changed PUT→PATCH, DELETE now uses body instead of query params
2. **`/api/events/route.ts`** — Same changes as news
3. **`/api/projects/route.ts`** — Same changes as news
4. **`/api/opportunities/route.ts`** — Same changes as news
5. **`/api/contact/route.ts`** — Same changes, reordered methods (GET first)
6. **`/api/stats/route.ts`** — No method changes needed, kept as-is
7. **`/api/seed/route.ts`** — No method changes needed, kept as-is

### CRM Routes (migrated from Prisma `db` to Supabase `createAdminClient()`)
8. **`/api/crm/leads/route.ts`** — Full rewrite from Prisma to Supabase. Uses `crm_leads` table with pagination, filters (status, source). Removed old `crmNotes`/`crmActivities` joins (not in Supabase schema). Added auth with `requireEditor`.
9. **`/api/crm/contacts/route.ts`** — Full rewrite. Maps to `contact_messages` table. Removed old `contactRequest`/Prisma model. Added pagination, auth, PATCH for status updates.
10. **`/api/crm/applications/route.ts`** — Full rewrite. Uses `applications` table. Added public POST for submitting applications. Admin PATCH/DELETE with auth.

## Routes Created (11)

11. **`/api/programs/route.ts`** — Programs CRUD with `is_active` visibility filter for public
12. **`/api/gallery/route.ts`** — Gallery items CRUD with category/event filters
13. **`/api/faq/route.ts`** — FAQ items with `is_published` visibility filter, sort_order
14. **`/api/team/route.ts`** — Team members with `is_active` visibility filter, sort_order
15. **`/api/partners/route.ts`** — Partners with `is_active` visibility filter, sort_order
16. **`/api/documents/route.ts`** — Documents with `is_public` visibility filter, creator join
17. **`/api/tasks/route.ts`** — Tasks with role-based access (volunteers see only own tasks, auto-timestamps on status changes)
18. **`/api/achievements/route.ts`** — Achievements with role-based visibility, admin creation
19. **`/api/settings/route.ts`** — Site settings with upsert pattern, batch update, key-value map output
20. **`/api/seo/route.ts`** — Page SEO metadata, public GET for rendering, admin CRUD
21. **`/api/users/route.ts`** — User management with Supabase Auth integration, last-super-admin protection

## Key Patterns Used

- **`createAdminClient()`** from `@/lib/supabase/server` for all DB operations (bypasses RLS)
- **Auth verification**: `getAuthUser()` for optional auth, `requireEditor()`/`requireAdmin()`/`requireSuperAdmin()` for required auth
- **HTTP methods**: GET (list), POST (create), PATCH (update with id in body), DELETE (with id in body)
- **Pagination**: `getPagination(searchParams)` → `{ page, limit, from, to }` with `.range(from, to)`
- **Public vs Admin visibility**: Public users see only published/active items; admin/editor see all
- **Consistent error handling**: Try/catch with `console.error` and JSON error responses

## Lint Status

All API routes pass ESLint with zero errors. The only existing lint error is in `src/lib/supabase/server.ts` (pre-existing `require()` import in `createAdminClient`), which is outside the scope of this task.
