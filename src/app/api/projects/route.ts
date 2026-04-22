import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/projects — public: published projects, admin: all projects
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const category = searchParams.get('category')
    const status = searchParams.get('status')
    const projectStatus = searchParams.get('project_status')

    const admin = createAdminClient()

    let query = admin
      .from('projects')
      .select('*, creator:profiles!projects_created_by_fkey(id, name, email)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      query = query.eq('is_published', true)
    }

    if (category) query = query.eq('category', category)
    if (status === 'published') query = query.eq('is_published', true)
    if (status === 'draft') query = query.eq('is_published', false)
    if (projectStatus) query = query.eq('status', projectStatus)

    const { data, count, error } = await query

    if (error) {
      console.error('[PROJECTS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[PROJECTS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

// POST /api/projects — admin: create project
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, title_en, description, description_en, image_url, status, start_date, end_date, is_published, seo_title, seo_description, seo_keywords } = body

    if (!title || !description) {
      return NextResponse.json({ error: 'Title and description are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('projects')
      .insert({
        title,
        title_en: title_en || null,
        description,
        description_en: description_en || null,
        image_url: image_url || null,
        status: status || 'planning',
        start_date: start_date || null,
        end_date: end_date || null,
        is_published: is_published ?? false,
        seo_title: seo_title || null,
        seo_description: seo_description || null,
        seo_keywords: seo_keywords || null,
        created_by: authResult.user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('[PROJECTS_POST]', error)
      return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[PROJECTS_POST]', error)
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}

// PATCH /api/projects — admin: update project
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, title_en, description, description_en, image_url, status, start_date, end_date, is_published, seo_title, seo_description, seo_keywords } = body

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
    if (status !== undefined) updateData.status = status
    if (start_date !== undefined) updateData.start_date = start_date
    if (end_date !== undefined) updateData.end_date = end_date
    if (is_published !== undefined) updateData.is_published = is_published
    if (seo_title !== undefined) updateData.seo_title = seo_title
    if (seo_description !== undefined) updateData.seo_description = seo_description
    if (seo_keywords !== undefined) updateData.seo_keywords = seo_keywords

    const { data, error } = await admin
      .from('projects')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[PROJECTS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[PROJECTS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
  }
}

// DELETE /api/projects — admin: delete project (id in body)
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
    const { error } = await admin.from('projects').delete().eq('id', id)

    if (error) {
      console.error('[PROJECTS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[PROJECTS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}
