# Task: Admin Layout & Dashboard Components

## Summary
Created two admin component files for the Youth Center Derbent platform:

### 1. `/home/z/my-project/src/components/admin/admin-layout.tsx`
- Dark sidebar (280px, `bg-[oklch(0.12_0.03_280)]`) with 7 nav groups:
  - OVERVIEW: Dashboard (LayoutDashboard)
  - CMS: Pages (FileText), News (Newspaper), Events (Calendar), Projects (FolderKanban), Opportunities (Target), Gallery (Image), FAQ (HelpCircle), Team (Users), Partners (Handshake), Documents (File)
  - CRM: Leads (UserCheck), Contacts (MessageSquare), Applications (ClipboardList), Pipeline (GitBranch)
  - USERS: Users & Roles (Shield)
  - AI: Configuration (Brain), Admin Assistant (Bot)
  - INTEGRATIONS: Social (Share2)
  - SETTINGS: Settings (Settings), Site Builder (Layout)
- Active item has purple left border (`border-youth`) + slightly lighter bg (`bg-white/[0.08]`)
- Collapsible sidebar (280px ↔ 72px) with tooltip on collapsed state
- Mobile responsive overlay sidebar
- Header with breadcrumb, search, bell icon, user avatar, language toggle, "Back to Site" button
- Content area renders appropriate child component based on `currentAdminPage`
- Page transitions with framer-motion AnimatePresence
- Updated `page.tsx` to render AdminLayout when mode === 'admin'

### 2. `/home/z/my-project/src/components/admin/dashboard.tsx`
- 4 stat cards: Visitors (2,450 +12%), Registrations (184 +8%), Applications (56 +24%), Leads (32 -3%)
- LineChart for monthly visitors (12 months of mock data)
- BarChart for event registrations (6 events)
- Recent activity feed (5 items with icons and timestamps)
- Quick actions: "Add Event", "Create News", "New Lead", "View Applications"
- CRM pipeline mini-summary (5 stages with progress bars)
- AI stats card (queries today: 147, avg response time: 1.2s)
- Responsive grid layout with framer-motion staggered entrance animations

### Bug Fixes
- Fixed parsing error in `ai-admin-assistant.tsx` by extracting long string to module-level constants
- Added missing Table component import to `ai-config.tsx`
- Updated `page.tsx` to support admin mode rendering
