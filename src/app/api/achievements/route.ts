import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAuth, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/achievements — auth: list achievements
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAuth(req)
    if (authResult instanceof NextResponse) return authResult

    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const user_id = searchParams.get('user_id')

    const admin = createAdminClient()

    let query = admin
      .from('achievements')
      .select('*, user:profiles!achievements_user_id_fkey(id, name, email)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    // Volunteers can only see their own achievements
    if (authResult.profile.role === 'volunteer') {
      query = query.eq('user_id', authResult.user.id)
    } else if (user_id) {
      query = query.eq('user_id', user_id)
    }

    const { data, count, error } = await query

    if (error) {
      console.error('[ACHIEVEMENTS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch achievements' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[ACHIEVEMENTS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch achievements' }, { status: 500 })
  }
}

// POST /api/achievements — admin: create achievement
export async function POST(req: NextRequest) {
  try {
    const authUser = await requireAuth(req)
    if (authUser instanceof NextResponse) return authUser

    if (!['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      return NextResponse.json({ error: 'Forbidden: editor access required' }, { status: 403 })
    }

    const body = await req.json()
    const { user_id, task_id, title, description, badge_icon, points } = body

    if (!user_id || !title) {
      return NextResponse.json({ error: 'User ID and title are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('achievements')
      .insert({
        user_id,
        task_id: task_id || null,
        title,
        description: description || '',
        badge_icon: badge_icon || null,
        points: points ?? 0,
      })
      .select('*, user:profiles!achievements_user_id_fkey(id, name, email)')
      .single()

    if (error) {
      console.error('[ACHIEVEMENTS_POST]', error)
      return NextResponse.json({ error: 'Failed to create achievement' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[ACHIEVEMENTS_POST]', error)
    return NextResponse.json({ error: 'Failed to create achievement' }, { status: 500 })
  }
}

// PATCH /api/achievements — admin: update achievement
export async function PATCH(req: NextRequest) {
  try {
    const authUser = await requireAuth(req)
    if (authUser instanceof NextResponse) return authUser

    if (!['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      return NextResponse.json({ error: 'Forbidden: editor access required' }, { status: 403 })
    }

    const body = await req.json()
    const { id, title, description, badge_icon, points } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (badge_icon !== undefined) updateData.badge_icon = badge_icon
    if (points !== undefined) updateData.points = points

    const { data, error } = await admin
      .from('achievements')
      .update(updateData)
      .eq('id', id)
      .select('*, user:profiles!achievements_user_id_fkey(id, name, email)')
      .single()

    if (error) {
      console.error('[ACHIEVEMENTS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update achievement' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Achievement not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[ACHIEVEMENTS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update achievement' }, { status: 500 })
  }
}

// DELETE /api/achievements — admin: delete achievement (id in body)
export async function DELETE(req: NextRequest) {
  try {
    const authUser = await requireAuth(req)
    if (authUser instanceof NextResponse) return authUser

    if (!['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      return NextResponse.json({ error: 'Forbidden: editor access required' }, { status: 403 })
    }

    const body = await req.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { error } = await admin.from('achievements').delete().eq('id', id)

    if (error) {
      console.error('[ACHIEVEMENTS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete achievement' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[ACHIEVEMENTS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete achievement' }, { status: 500 })
  }
}
