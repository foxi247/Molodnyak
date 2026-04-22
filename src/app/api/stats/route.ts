import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/auth-helpers'

// GET /api/stats — admin: dashboard stats from Supabase
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const admin = createAdminClient()

    // Run all count queries in parallel
    const [
      newsResult,
      eventsResult,
      projectsResult,
      opportunitiesResult,
      contactsResult,
      leadsResult,
      applicationsResult,
      usersResult,
      tasksResult,
      programsResult,
      faqResult,
      teamResult,
      partnersResult,
      galleryResult,
    ] = await Promise.all([
      admin.from('news').select('id', { count: 'exact', head: true }),
      admin.from('events').select('id', { count: 'exact', head: true }),
      admin.from('projects').select('id', { count: 'exact', head: true }),
      admin.from('opportunities').select('id', { count: 'exact', head: true }),
      admin.from('contact_messages').select('id', { count: 'exact', head: true }),
      admin.from('crm_leads').select('id', { count: 'exact', head: true }),
      admin.from('applications').select('id', { count: 'exact', head: true }),
      admin.from('profiles').select('id', { count: 'exact', head: true }),
      admin.from('tasks').select('id', { count: 'exact', head: true }),
      admin.from('programs').select('id', { count: 'exact', head: true }),
      admin.from('faq_items').select('id', { count: 'exact', head: true }),
      admin.from('team_members').select('id', { count: 'exact', head: true }),
      admin.from('partners').select('id', { count: 'exact', head: true }),
      admin.from('gallery_items').select('id', { count: 'exact', head: true }),
    ])

    // Get new contacts this week
    const oneWeekAgo = new Date()
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)

    const [newContacts, newLeads, newApplications, publishedNews, publishedEvents, activeProjects] = await Promise.all([
      admin.from('contact_messages').select('id', { count: 'exact', head: true }).gte('created_at', oneWeekAgo.toISOString()),
      admin.from('crm_leads').select('id', { count: 'exact', head: true }).gte('created_at', oneWeekAgo.toISOString()),
      admin.from('applications').select('id', { count: 'exact', head: true }).gte('created_at', oneWeekAgo.toISOString()),
      admin.from('news').select('id', { count: 'exact', head: true }).eq('is_published', true),
      admin.from('events').select('id', { count: 'exact', head: true }).eq('is_published', true),
      admin.from('projects').select('id', { count: 'exact', head: true }).eq('is_published', true),
    ])

    // Lead status breakdown
    const { data: leadStatuses } = await admin
      .from('crm_leads')
      .select('status')

    const leadsByStatus: Record<string, number> = {}
    if (leadStatuses) {
      for (const lead of leadStatuses) {
        leadsByStatus[lead.status] = (leadsByStatus[lead.status] || 0) + 1
      }
    }

    // Task status breakdown
    const { data: taskStatuses } = await admin
      .from('tasks')
      .select('status')

    const tasksByStatus: Record<string, number> = {}
    if (taskStatuses) {
      for (const task of taskStatuses) {
        tasksByStatus[task.status] = (tasksByStatus[task.status] || 0) + 1
      }
    }

    // Application status breakdown
    const { data: appStatuses } = await admin
      .from('applications')
      .select('status')

    const applicationsByStatus: Record<string, number> = {}
    if (appStatuses) {
      for (const app of appStatuses) {
        applicationsByStatus[app.status] = (applicationsByStatus[app.status] || 0) + 1
      }
    }

    return NextResponse.json({
      data: {
        counts: {
          news: newsResult.count ?? 0,
          events: eventsResult.count ?? 0,
          projects: projectsResult.count ?? 0,
          opportunities: opportunitiesResult.count ?? 0,
          contacts: contactsResult.count ?? 0,
          leads: leadsResult.count ?? 0,
          applications: applicationsResult.count ?? 0,
          users: usersResult.count ?? 0,
          tasks: tasksResult.count ?? 0,
          programs: programsResult.count ?? 0,
          faq: faqResult.count ?? 0,
          team: teamResult.count ?? 0,
          partners: partnersResult.count ?? 0,
          gallery: galleryResult.count ?? 0,
        },
        published: {
          news: publishedNews.count ?? 0,
          events: publishedEvents.count ?? 0,
          projects: activeProjects.count ?? 0,
        },
        thisWeek: {
          contacts: newContacts.count ?? 0,
          leads: newLeads.count ?? 0,
          applications: newApplications.count ?? 0,
        },
        breakdowns: {
          leadsByStatus,
          tasksByStatus,
          applicationsByStatus,
        },
      },
    })
  } catch (error) {
    console.error('[STATS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
