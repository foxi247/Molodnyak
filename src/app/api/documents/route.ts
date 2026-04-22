import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/documents — public: public documents, admin: all documents
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const category = searchParams.get('category')
    const visibility = searchParams.get('visibility')

    const admin = createAdminClient()

    let query = admin
      .from('documents')
      .select('*, creator:profiles!documents_created_by_fkey(id, name, email)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      query = query.eq('is_public', true)
    }

    if (category) query = query.eq('category', category)
    if (visibility === 'public') query = query.eq('is_public', true)
    if (visibility === 'private') query = query.eq('is_public', false)

    const { data, count, error } = await query

    if (error) {
      console.error('[DOCUMENTS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[DOCUMENTS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch documents' }, { status: 500 })
  }
}

// POST /api/documents — admin: create document
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, title_en, file_url, file_type, file_size, category, is_public } = body

    if (!title || !file_url) {
      return NextResponse.json({ error: 'Title and file_url are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('documents')
      .insert({
        title,
        title_en: title_en || null,
        file_url,
        file_type: file_type || null,
        file_size: file_size || null,
        category: category || null,
        is_public: is_public ?? true,
        created_by: authResult.user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('[DOCUMENTS_POST]', error)
      return NextResponse.json({ error: 'Failed to create document' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[DOCUMENTS_POST]', error)
    return NextResponse.json({ error: 'Failed to create document' }, { status: 500 })
  }
}

// PATCH /api/documents — admin: update document
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, title_en, file_url, file_type, file_size, category, is_public } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (title_en !== undefined) updateData.title_en = title_en
    if (file_url !== undefined) updateData.file_url = file_url
    if (file_type !== undefined) updateData.file_type = file_type
    if (file_size !== undefined) updateData.file_size = file_size
    if (category !== undefined) updateData.category = category
    if (is_public !== undefined) updateData.is_public = is_public

    const { data, error } = await admin
      .from('documents')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[DOCUMENTS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update document' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[DOCUMENTS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update document' }, { status: 500 })
  }
}

// DELETE /api/documents — admin: delete document (id in body)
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
    const { error } = await admin.from('documents').delete().eq('id', id)

    if (error) {
      console.error('[DOCUMENTS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[DOCUMENTS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete document' }, { status: 500 })
  }
}
