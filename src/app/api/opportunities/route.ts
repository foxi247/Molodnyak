import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/opportunities — public: active opportunities, admin: all
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const type = searchParams.get('type')
    const status = searchParams.get('status')

    const admin = createAdminClient()

    let query = admin
      .from('opportunities')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      query = query.eq('is_active', true)
    }

    if (type) query = query.eq('type', type)
    if (status === 'active') query = query.eq('is_active', true)
    if (status === 'inactive') query = query.eq('is_active', false)

    const { data, count, error } = await query

    if (error) {
      console.error('[OPPORTUNITIES_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch opportunities' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[OPPORTUNITIES_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch opportunities' }, { status: 500 })
  }
}

// POST /api/opportunities — admin: create opportunity
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, title_en, description, description_en, type, deadline, url, is_active, seo_title, seo_description, seo_keywords } = body

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('opportunities')
      .insert({
        title,
        title_en: title_en || null,
        description,
        description_en: description_en || null,
        type: type || 'other',
        deadline: deadline || null,
        url: url || null,
        is_active: is_active ?? true,
        seo_title: seo_title || null,
        seo_description: seo_description || null,
        seo_keywords: seo_keywords || null,
      })
      .select()
      .single()

    if (error) {
      console.error('[OPPORTUNITIES_POST]', error)
      return NextResponse.json({ error: 'Failed to create opportunity' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[OPPORTUNITIES_POST]', error)
    return NextResponse.json({ error: 'Failed to create opportunity' }, { status: 500 })
  }
}

// PATCH /api/opportunities — admin: update opportunity
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, title_en, description, description_en, type, deadline, url, is_active, seo_title, seo_description, seo_keywords } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (title_en !== undefined) updateData.title_en = title_en
    if (description !== undefined) updateData.description = description
    if (description_en !== undefined) updateData.description_en = description_en
    if (type !== undefined) updateData.type = type
    if (deadline !== undefined) updateData.deadline = deadline
    if (url !== undefined) updateData.url = url
    if (is_active !== undefined) updateData.is_active = is_active
    if (seo_title !== undefined) updateData.seo_title = seo_title
    if (seo_description !== undefined) updateData.seo_description = seo_description
    if (seo_keywords !== undefined) updateData.seo_keywords = seo_keywords

    const { data, error } = await admin
      .from('opportunities')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[OPPORTUNITIES_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update opportunity' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[OPPORTUNITIES_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update opportunity' }, { status: 500 })
  }
}

// DELETE /api/opportunities — admin: delete opportunity (id in body)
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
    const { error } = await admin.from('opportunities').delete().eq('id', id)

    if (error) {
      console.error('[OPPORTUNITIES_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete opportunity' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[OPPORTUNITIES_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete opportunity' }, { status: 500 })
  }
}
