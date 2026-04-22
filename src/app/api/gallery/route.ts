import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/gallery — public: list gallery items
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const category = searchParams.get('category')
    const event_id = searchParams.get('event_id')

    const admin = createAdminClient()

    let query = admin
      .from('gallery_items')
      .select('*', { count: 'exact' })
      .order('sort_order', { ascending: true })
      .range(from, to)

    if (category) query = query.eq('category', category)
    if (event_id) query = query.eq('event_id', event_id)

    const { data, count, error } = await query

    if (error) {
      console.error('[GALLERY_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch gallery items' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[GALLERY_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch gallery items' }, { status: 500 })
  }
}

// POST /api/gallery — admin: create gallery item
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, title_en, image_url, category, event_id, sort_order } = body

    if (!title || !image_url) {
      return NextResponse.json({ error: 'Title and image_url are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('gallery_items')
      .insert({
        title,
        title_en: title_en || null,
        image_url,
        category: category || null,
        event_id: event_id || null,
        sort_order: sort_order ?? 0,
      })
      .select()
      .single()

    if (error) {
      console.error('[GALLERY_POST]', error)
      return NextResponse.json({ error: 'Failed to create gallery item' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[GALLERY_POST]', error)
    return NextResponse.json({ error: 'Failed to create gallery item' }, { status: 500 })
  }
}

// PATCH /api/gallery — admin: update gallery item
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, title_en, image_url, category, event_id, sort_order } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (title_en !== undefined) updateData.title_en = title_en
    if (image_url !== undefined) updateData.image_url = image_url
    if (category !== undefined) updateData.category = category
    if (event_id !== undefined) updateData.event_id = event_id
    if (sort_order !== undefined) updateData.sort_order = sort_order

    const { data, error } = await admin
      .from('gallery_items')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[GALLERY_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update gallery item' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Gallery item not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[GALLERY_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update gallery item' }, { status: 500 })
  }
}

// DELETE /api/gallery — admin: delete gallery item (id in body)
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
    const { error } = await admin.from('gallery_items').delete().eq('id', id)

    if (error) {
      console.error('[GALLERY_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete gallery item' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[GALLERY_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete gallery item' }, { status: 500 })
  }
}
