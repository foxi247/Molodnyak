import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAuth, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/tasks — auth: list tasks (filtered by role)
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req)
    if (authResult instanceof NextResponse) return authResult

    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const status = searchParams.get('status')
    const priority = searchParams.get('priority')
    const assigned_to = searchParams.get('assigned_to')

    const admin = createAdminClient()

    let query = admin
      .from('tasks')
      .select('*, creator:profiles!tasks_created_by_fkey(id, name, email), assignee:profiles!tasks_assigned_to_fkey(id, name, email), reviewer:profiles!tasks_reviewed_by_fkey(id, name, email)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    // Volunteers can only see tasks assigned to them or created by them
    if (authResult.profile.role === 'volunteer') {
      query = query.or(`assigned_to.eq.${authResult.user.id},created_by.eq.${authResult.user.id}`)
    }

    if (status) query = query.eq('status', status)
    if (priority) query = query.eq('priority', priority)
    if (assigned_to) query = query.eq('assigned_to', assigned_to)

    const { data, count, error } = await query

    if (error) {
      console.error('[TASKS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[TASKS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

// POST /api/tasks — auth: create task
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAuth(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, description, assigned_to, status, priority, photo_url } = body

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    // Only editor+ can assign tasks to others
    if (assigned_to && !['super_admin', 'admin', 'editor'].includes(authResult.profile.role)) {
      return NextResponse.json({ error: 'Forbidden: only editors can assign tasks' }, { status: 403 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('tasks')
      .insert({
        title,
        description: description || '',
        created_by: authResult.user.id,
        assigned_to: assigned_to || null,
        status: status || 'pending',
        priority: priority || 'medium',
        photo_url: photo_url || null,
      })
      .select('*, creator:profiles!tasks_created_by_fkey(id, name, email), assignee:profiles!tasks_assigned_to_fkey(id, name, email)')
      .single()

    if (error) {
      console.error('[TASKS_POST]', error)
      return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[TASKS_POST]', error)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}

// PATCH /api/tasks — auth: update task (role-based logic)
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireAuth(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, description, assigned_to, status, priority, photo_url, submission_notes, reviewed_by } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    // Fetch existing task to verify access
    const { data: existingTask, error: fetchError } = await admin
      .from('tasks')
      .select('*')
      .eq('id', id)
      .single()

    if (fetchError || !existingTask) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    // Volunteers can only update tasks assigned to them
    if (authResult.profile.role === 'volunteer' && existingTask.assigned_to !== authResult.user.id) {
      return NextResponse.json({ error: 'Forbidden: you can only update tasks assigned to you' }, { status: 403 })
    }

    const updateData: Record<string, unknown> = {}
    const isAdmin = ['super_admin', 'admin', 'editor'].includes(authResult.profile.role)

    if (isAdmin) {
      if (title !== undefined) updateData.title = title
      if (description !== undefined) updateData.description = description
      if (assigned_to !== undefined) updateData.assigned_to = assigned_to
      if (priority !== undefined) updateData.priority = priority
    }

    if (status !== undefined) {
      updateData.status = status

      // Auto-set timestamps based on status
      if (status === 'submitted') {
        updateData.submitted_at = new Date().toISOString()
        if (submission_notes !== undefined) updateData.submission_notes = submission_notes
        if (photo_url !== undefined) updateData.photo_url = photo_url
      }

      if (status === 'approved' || status === 'rejected') {
        updateData.reviewed_at = new Date().toISOString()
        updateData.reviewed_by = authResult.user.id
      }
    }

    if (isAdmin && photo_url !== undefined) updateData.photo_url = photo_url
    if (submission_notes !== undefined) updateData.submission_notes = submission_notes

    const { data, error } = await admin
      .from('tasks')
      .update(updateData)
      .eq('id', id)
      .select('*, creator:profiles!tasks_created_by_fkey(id, name, email), assignee:profiles!tasks_assigned_to_fkey(id, name, email), reviewer:profiles!tasks_reviewed_by_fkey(id, name, email)')
      .single()

    if (error) {
      console.error('[TASKS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[TASKS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}

// DELETE /api/tasks — admin: delete task (id in body)
export async function DELETE(req: NextRequest) {
  try {
    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      return NextResponse.json({ error: 'Forbidden: editor access required' }, { status: 403 })
    }

    const body = await req.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { error } = await admin.from('tasks').delete().eq('id', id)

    if (error) {
      console.error('[TASKS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[TASKS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 })
  }
}
