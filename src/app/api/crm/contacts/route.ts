import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/crm/contacts — admin: list contact messages with pagination and filters
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const status = searchParams.get('status')

    const admin = createAdminClient()

    let query = admin
      .from('contact_messages')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    if (status) query = query.eq('status', status)

    const { data, count, error } = await query

    if (error) {
      console.error('[CONTACTS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[CONTACTS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch contacts' }, { status: 500 })
  }
}

// PATCH /api/crm/contacts — admin: update contact message (status, etc.)
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, name, email, phone, subject, message, status } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (phone !== undefined) updateData.phone = phone
    if (subject !== undefined) updateData.subject = subject
    if (message !== undefined) updateData.message = message
    if (status !== undefined) {
      updateData.status = status
      if (status === 'replied') {
        updateData.replied_at = new Date().toISOString()
      }
    }

    const { data, error } = await admin
      .from('contact_messages')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[CONTACTS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Contact not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[CONTACTS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update contact' }, { status: 500 })
  }
}

// DELETE /api/crm/contacts — admin: delete contact message (id in body)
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
    const { error } = await admin.from('contact_messages').delete().eq('id', id)

    if (error) {
      console.error('[CONTACTS_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[CONTACTS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete contact' }, { status: 500 })
  }
}
