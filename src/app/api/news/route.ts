import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/news — public: published news, admin: all news
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const category = searchParams.get('category')
    const status = searchParams.get('status')

    const admin = createAdminClient()

    let query = admin
      .from('news')
      .select('*, creator:profiles!news_created_by_fkey(id, name, email)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    // If no auth or not admin/editor, only show published
    const authUser = await getAuthUser(req)
    if (!authUser || !['super_admin', 'admin', 'editor'].includes(authUser.profile.role)) {
      query = query.eq('is_published', true)
    }

    if (category) query = query.eq('category', category)
    if (status === 'published') query = query.eq('is_published', true)
    if (status === 'draft') query = query.eq('is_published', false)

    const { data, count, error } = await query

    if (error) {
      console.error('[NEWS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[NEWS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 })
  }
}

// POST /api/news — admin: create news
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { title, title_en, content, content_en, excerpt, excerpt_en, image_url, category, is_published, seo_title, seo_description, seo_keywords } = body

    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('news')
      .insert({
        title,
        title_en: title_en || null,
        content,
        content_en: content_en || null,
        excerpt: excerpt || null,
        excerpt_en: excerpt_en || null,
        image_url: image_url || null,
        category: category || null,
        is_published: is_published ?? false,
        seo_title: seo_title || null,
        seo_description: seo_description || null,
        seo_keywords: seo_keywords || null,
        created_by: authResult.user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('[NEWS_POST]', error)
      return NextResponse.json({ error: 'Failed to create news' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[NEWS_POST]', error)
    return NextResponse.json({ error: 'Failed to create news' }, { status: 500 })
  }
}

// PATCH /api/news — admin: update news
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, title, title_en, content, content_en, excerpt, excerpt_en, image_url, category, is_published, seo_title, seo_description, seo_keywords } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (title !== undefined) updateData.title = title
    if (title_en !== undefined) updateData.title_en = title_en
    if (content !== undefined) updateData.content = content
    if (content_en !== undefined) updateData.content_en = content_en
    if (excerpt !== undefined) updateData.excerpt = excerpt
    if (excerpt_en !== undefined) updateData.excerpt_en = excerpt_en
    if (image_url !== undefined) updateData.image_url = image_url
    if (category !== undefined) updateData.category = category
    if (is_published !== undefined) updateData.is_published = is_published
    if (seo_title !== undefined) updateData.seo_title = seo_title
    if (seo_description !== undefined) updateData.seo_description = seo_description
    if (seo_keywords !== undefined) updateData.seo_keywords = seo_keywords

    const { data, error } = await admin
      .from('news')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[NEWS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update news' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'News not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[NEWS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update news' }, { status: 500 })
  }
}

// DELETE /api/news — admin: delete news (id in body)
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
    const { error } = await admin.from('news').delete().eq('id', id)

    if (error) {
      console.error('[NEWS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete news' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[NEWS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete news' }, { status: 500 })
  }
}
