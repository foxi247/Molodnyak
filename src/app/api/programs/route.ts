import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/programs — public: active programs, admin: all programs
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const category = searchParams.get('category')
    const status = searchParams.get('status')

    const admin = createAdminClient()

    let query = admin
      .from('programs')
      .select('*', { count: 'exact' })
      .order('sort_order', { ascending: true })
      .range(from, to)

    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      query = query.eq('is_active', true)
    }

    if (category) query = query.eq('category', category)
    if (status === 'active') query = query.eq('is_active', true)
    if (status === 'inactive') query = query.eq('is_active', false)

    const { data, count, error } = await query

    if (error) {
      console.error('[PROGRAMS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch programs' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[PROGRAMS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch programs' }, { status: 500 })
  }
}

// POST /api/programs — admin: create program
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, title_en, description, description_en, image_url, icon, category, is_active, sort_order, seo_title, seo_description, seo_keywords } = body

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('programs')
      .insert({
        title,
        title_en: title_en || null,
        description,
        description_en: description_en || null,
        image_url: image_url || null,
        icon: icon || null,
        category: category || null,
        is_active: is_active ?? true,
        sort_order: sort_order ?? 0,
        seo_title: seo_title || null,
        seo_description: seo_description || null,
        seo_keywords: seo_keywords || null,
      })
      .select()
      .single()

    if (error) {
      console.error('[PROGRAMS_POST]', error)
      return NextResponse.json({ error: 'Failed to create program' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[PROGRAMS_POST]', error)
    return NextResponse.json({ error: 'Failed to create program' }, { status: 500 })
  }
}

// PATCH /api/programs — admin: update program
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, title_en, description, description_en, image_url, icon, category, is_active, sort_order, seo_title, seo_description, seo_keywords } = body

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
    if (icon !== undefined) updateData.icon = icon
    if (category !== undefined) updateData.category = category
    if (is_active !== undefined) updateData.is_active = is_active
    if (sort_order !== undefined) updateData.sort_order = sort_order
    if (seo_title !== undefined) updateData.seo_title = seo_title
    if (seo_description !== undefined) updateData.seo_description = seo_description
    if (seo_keywords !== undefined) updateData.seo_keywords = seo_keywords

    const { data, error } = await admin
      .from('programs')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[PROGRAMS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update program' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Program not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[PROGRAMS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update program' }, { status: 500 })
  }
}

// DELETE /api/programs — admin: delete program (id in body)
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
    const { error } = await admin.from('programs').delete().eq('id', id)

    if (error) {
      console.error('[PROGRAMS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete program' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[PROGRAMS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete program' }, { status: 500 })
  }
}
