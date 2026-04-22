import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination, getAuthUser } from '@/lib/supabase/auth-helpers'

// GET /api/faq — public: published FAQ items, admin: all
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const category = searchParams.get('category')
    const status = searchParams.get('status')

    const admin = createAdminClient()

    let query = admin
      .from('faq_items')
      .select('*', { count: 'exact' })
      .order('sort_order', { ascending: true })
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
      console.error('[FAQ_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch FAQ items' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[FAQ_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch FAQ items' }, { status: 500 })
  }
}

// POST /api/faq — admin: create FAQ item
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { question, question_en, answer, answer_en, category, sort_order, is_published } = body

    if (!question || !answer) {
      return NextResponse.json({ error: 'Question and answer are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('faq_items')
      .insert({
        question,
        question_en: question_en || null,
        answer,
        answer_en: answer_en || null,
        category: category || null,
        sort_order: sort_order ?? 0,
        is_published: is_published ?? true,
      })
      .select()
      .single()

    if (error) {
      console.error('[FAQ_POST]', error)
      return NextResponse.json({ error: 'Failed to create FAQ item' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[FAQ_POST]', error)
    return NextResponse.json({ error: 'Failed to create FAQ item' }, { status: 500 })
  }
}

// PATCH /api/faq — admin: update FAQ item
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, question, question_en, answer, answer_en, category, sort_order, is_published } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (question !== undefined) updateData.question = question
    if (question_en !== undefined) updateData.question_en = question_en
    if (answer !== undefined) updateData.answer = answer
    if (answer_en !== undefined) updateData.answer_en = answer_en
    if (category !== undefined) updateData.category = category
    if (sort_order !== undefined) updateData.sort_order = sort_order
    if (is_published !== undefined) updateData.is_published = is_published

    const { data, error } = await admin
      .from('faq_items')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[FAQ_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update FAQ item' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'FAQ item not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[FAQ_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update FAQ item' }, { status: 500 })
  }
}

// DELETE /api/faq — admin: delete FAQ item (id in body)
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
    const { error } = await admin.from('faq_items').delete().eq('id', id)

    if (error) {
      console.error('[FAQ_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete FAQ item' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[FAQ_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete FAQ item' }, { status: 500 })
  }
}
