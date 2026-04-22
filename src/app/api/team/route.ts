import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/team — public: active team members, admin: all
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const status = searchParams.get('status')

    const admin = createAdminClient()

    let query = admin
      .from('team_members')
      .select('*', { count: 'exact' })
      .order('sort_order', { ascending: true })
      .range(from, to)

    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      query = query.eq('is_active', true)
    }

    if (status === 'active') query = query.eq('is_active', true)
    if (status === 'inactive') query = query.eq('is_active', false)

    const { data, count, error } = await query

    if (error) {
      console.error('[TEAM_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch team members' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[TEAM_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch team members' }, { status: 500 })
  }
}

// POST /api/team — admin: create team member
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { name, name_en, role, role_en, bio, bio_en, photo_url, email, phone, sort_order, is_active } = body

    if (!name || !role) {
      return NextResponse.json({ error: 'Name and role are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('team_members')
      .insert({
        name,
        name_en: name_en || null,
        role,
        role_en: role_en || null,
        bio: bio || null,
        bio_en: bio_en || null,
        photo_url: photo_url || null,
        email: email || null,
        phone: phone || null,
        sort_order: sort_order ?? 0,
        is_active: is_active ?? true,
      })
      .select()
      .single()

    if (error) {
      console.error('[TEAM_POST]', error)
      return NextResponse.json({ error: 'Failed to create team member' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[TEAM_POST]', error)
    return NextResponse.json({ error: 'Failed to create team member' }, { status: 500 })
  }
}

// PATCH /api/team — admin: update team member
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, name, name_en, role, role_en, bio, bio_en, photo_url, email, phone, sort_order, is_active } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (name_en !== undefined) updateData.name_en = name_en
    if (role !== undefined) updateData.role = role
    if (role_en !== undefined) updateData.role_en = role_en
    if (bio !== undefined) updateData.bio = bio
    if (bio_en !== undefined) updateData.bio_en = bio_en
    if (photo_url !== undefined) updateData.photo_url = photo_url
    if (email !== undefined) updateData.email = email
    if (phone !== undefined) updateData.phone = phone
    if (sort_order !== undefined) updateData.sort_order = sort_order
    if (is_active !== undefined) updateData.is_active = is_active

    const { data, error } = await admin
      .from('team_members')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[TEAM_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update team member' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Team member not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[TEAM_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update team member' }, { status: 500 })
  }
}

// DELETE /api/team — admin: delete team member (id in body)
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { error } = await admin.from('team_members').delete().eq('id', id)

    if (error) {
      console.error('[TEAM_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete team member' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[TEAM_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete team member' }, { status: 500 })
  }
}
