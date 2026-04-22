import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/crm/leads — admin: list leads with pagination and filters
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const status = searchParams.get('status')
    const source = searchParams.get('source')

    const admin = createAdminClient()

    let query = admin
      .from('crm_leads')
      .select('*, assignee:profiles!crm_leads_assigned_to_fkey(id, name, email)', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    if (status) query = query.eq('status', status)
    if (source) query = query.eq('source', source)

    const { data, count, error } = await query

    if (error) {
      console.error('[LEADS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[LEADS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch leads' }, { status: 500 })
  }
}

// POST /api/crm/leads — admin: create lead
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { name, email, phone, source, status, notes, assigned_to } = body

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('crm_leads')
      .insert({
        name,
        email: email || null,
        phone: phone || null,
        source: source || 'website',
        status: status || 'new',
        notes: notes || null,
        assigned_to: assigned_to || null,
      })
      .select('*, assignee:profiles!crm_leads_assigned_to_fkey(id, name, email)')
      .single()

    if (error) {
      console.error('[LEADS_POST]', error)
      return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[LEADS_POST]', error)
    return NextResponse.json({ error: 'Failed to create lead' }, { status: 500 })
  }
}

// PATCH /api/crm/leads — admin: update lead (including status changes)
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, name, email, phone, source, status, notes, assigned_to } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (phone !== undefined) updateData.phone = phone
    if (source !== undefined) updateData.source = source
    if (status !== undefined) updateData.status = status
    if (notes !== undefined) updateData.notes = notes
    if (assigned_to !== undefined) updateData.assigned_to = assigned_to

    const { data, error } = await admin
      .from('crm_leads')
      .update(updateData)
      .eq('id', id)
      .select('*, assignee:profiles!crm_leads_assigned_to_fkey(id, name, email)')
      .single()

    if (error) {
      console.error('[LEADS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Lead not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[LEADS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update lead' }, { status: 500 })
  }
}

// DELETE /api/crm/leads — admin: delete lead (id in body)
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
    const { error } = await admin.from('crm_leads').delete().eq('id', id)

    if (error) {
      console.error('[LEADS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete lead' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[LEADS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete lead' }, { status: 500 })
  }
}
