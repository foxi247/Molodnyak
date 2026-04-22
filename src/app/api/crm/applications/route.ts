import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/crm/applications — admin: list applications with pagination and filters
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const status = searchParams.get('status')
    const program = searchParams.get('program')

    const admin = createAdminClient()

    let query = admin
      .from('applications')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    if (status) query = query.eq('status', status)
    if (program) query = query.eq('program', program)

    const { data, count, error } = await query

    if (error) {
      console.error('[APPLICATIONS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[APPLICATIONS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch applications' }, { status: 500 })
  }
}

// POST /api/crm/applications — public: submit application
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone, program, message } = body

    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('applications')
      .insert({
        name,
        email,
        phone: phone || null,
        program: program || null,
        message: message || null,
        status: 'pending',
      })
      .select()
      .single()

    if (error) {
      console.error('[APPLICATIONS_POST]', error)
      return NextResponse.json({ error: 'Failed to submit application' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[APPLICATIONS_POST]', error)
    return NextResponse.json({ error: 'Failed to submit application' }, { status: 500 })
  }
}

// PATCH /api/crm/applications — admin: update application status
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, name, email, phone, program, message, status } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (phone !== undefined) updateData.phone = phone
    if (program !== undefined) updateData.program = program
    if (message !== undefined) updateData.message = message
    if (status !== undefined) updateData.status = status

    const { data, error } = await admin
      .from('applications')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[APPLICATIONS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update application' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[APPLICATIONS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update application' }, { status: 500 })
  }
}

// DELETE /api/crm/applications — admin: delete application (id in body)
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
    const { error } = await admin.from('applications').delete().eq('id', id)

    if (error) {
      console.error('[APPLICATIONS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[APPLICATIONS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete application' }, { status: 500 })
  }
}
