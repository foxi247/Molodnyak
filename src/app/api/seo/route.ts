import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/seo — public: list page SEO metadata (also available without auth)
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const page_slug = searchParams.get('page_slug')

    const admin = createAdminClient()

    // If a specific page_slug is requested, return that page's SEO
    if (page_slug) {
      const { data, error } = await admin
        .from('page_seo')
        .select('*')
        .eq('page_slug', page_slug)
        .single()

      if (error) {
        console.error('[SEO_GET]', error)
        return NextResponse.json({ error: 'SEO data not found for this page' }, { status: 404 })
      }

      return NextResponse.json({ data })
    }

    // Admin can see all SEO entries, public too (for rendering)
    const { page, limit, from, to } = (() => {
      const p = Math.max(1, parseInt(searchParams.get('page') || '1', 10))
      const l = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '50', 10)))
      return { page: p, limit: l, from: (p - 1) * l, to: (p - 1) * l + l - 1 }
    })()

    const { data, count, error } = await admin
      .from('page_seo')
      .select('*', { count: 'exact' })
      .order('page_slug', { ascending: true })
      .range(from, to)

    if (error) {
      console.error('[SEO_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch SEO data' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[SEO_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch SEO data' }, { status: 500 })
  }
}

// POST /api/seo — admin: create page SEO entry
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { page_slug, seo_title, seo_description, seo_keywords, og_image_url } = body

    if (!page_slug || !seo_title || !seo_description) {
      return NextResponse.json({ error: 'Page slug, SEO title and description are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('page_seo')
      .insert({
        page_slug,
        seo_title,
        seo_description,
        seo_keywords: seo_keywords || '',
        og_image_url: og_image_url || null,
      })
      .select()
      .single()

    if (error) {
      console.error('[SEO_POST]', error)
      return NextResponse.json({ error: 'Failed to create SEO entry' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[SEO_POST]', error)
    return NextResponse.json({ error: 'Failed to create SEO entry' }, { status: 500 })
  }
}

// PATCH /api/seo — admin: update page SEO entry
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, page_slug, seo_title, seo_description, seo_keywords, og_image_url } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (page_slug !== undefined) updateData.page_slug = page_slug
    if (seo_title !== undefined) updateData.seo_title = seo_title
    if (seo_description !== undefined) updateData.seo_description = seo_description
    if (seo_keywords !== undefined) updateData.seo_keywords = seo_keywords
    if (og_image_url !== undefined) updateData.og_image_url = og_image_url

    const { data, error } = await admin
      .from('page_seo')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[SEO_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update SEO entry' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'SEO entry not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[SEO_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update SEO entry' }, { status: 500 })
  }
}

// DELETE /api/seo — admin: delete page SEO entry (id in body)
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { error } = await admin.from('page_seo').delete().eq('id', id)

    if (error) {
      console.error('[SEO_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete SEO entry' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[SEO_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete SEO entry' }, { status: 500 })
  }
}
