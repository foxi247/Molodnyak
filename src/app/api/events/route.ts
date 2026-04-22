import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/events — public: published events, admin: all events
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const category = searchParams.get('category')
    const status = searchParams.get('status')

    const admin = createAdminClient()

    let query = admin
      .from('events')
      .select('*, creator:profiles!events_created_by_fkey(id, name, email)', { count: 'exact' })
      .order('date', { ascending: false })
      .range(from, to)

    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      query = query.eq('is_published', true)
    }

    if (category) query = query.eq('category', category)
    if (status === 'published') query = query.eq('is_published', true)
    if (status === 'draft') query = query.eq('is_published', false)

    const { data, count, error } = await query

    if (error) {
      console.error('[EVENTS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[EVENTS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch events' }, { status: 500 })
  }
}

// POST /api/events — admin: create event
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, title_en, description, description_en, image_url, date, time, location, location_en, category, is_published, max_participants, seo_title, seo_description, seo_keywords } = body

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('events')
      .insert({
        title,
        title_en: title_en || null,
        description,
        description_en: description_en || null,
        image_url: image_url || null,
        date: date || null,
        time: time || null,
        location: location || null,
        location_en: location_en || null,
        category: category || null,
        is_published: is_published ?? false,
        max_participants: max_participants || null,
        current_participants: 0,
        seo_title: seo_title || null,
        seo_description: seo_description || null,
        seo_keywords: seo_keywords || null,
        created_by: authResult.user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('[EVENTS_POST]', error)
      return NextResponse.json({ error: 'Failed to create event' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[EVENTS_POST]', error)
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 })
  }
}

// PATCH /api/events — admin: update event
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, title_en, description, description_en, image_url, date, time, location, location_en, category, is_published, max_participants, current_participants, seo_title, seo_description, seo_keywords } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (title_en !== undefined) updateData.title_en = title_en
    if (description !== undefined) updateData.description = description
    if (description_en !== undefined) updateData.description_en = description_en
    if (image_url !== undefined) updateData.image_url = image_url
    if (date !== undefined) updateData.date = date
    if (time !== undefined) updateData.time = time
    if (location !== undefined) updateData.location = location
    if (location_en !== undefined) updateData.location_en = location_en
    if (category !== undefined) updateData.category = category
    if (is_published !== undefined) updateData.is_published = is_published
    if (max_participants !== undefined) updateData.max_participants = max_participants
    if (current_participants !== undefined) updateData.current_participants = current_participants
    if (seo_title !== undefined) updateData.seo_title = seo_title
    if (seo_description !== undefined) updateData.seo_description = seo_description
    if (seo_keywords !== undefined) updateData.seo_keywords = seo_keywords

    const { data, error } = await admin
      .from('events')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[EVENTS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update event' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[EVENTS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update event' }, { status: 500 })
  }
}

// DELETE /api/events — admin: delete event (id in body)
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
    const { error } = await admin.from('events').delete().eq('id', id)

    if (error) {
      console.error('[EVENTS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[EVENTS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete event' }, { status: 500 })
  }
}
