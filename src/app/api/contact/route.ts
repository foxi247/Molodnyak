import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireEditor, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/contact — admin: list contact messages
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
      console.error('[CONTACT_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[CONTACT_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch messages' }, { status: 500 })
  }
}

// POST /api/contact — public: submit contact message
export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, email, phone, subject, message } = body

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email and message are required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const { data, error } = await admin
      .from('contact_messages')
      .insert({
        name,
        email,
        phone: phone || null,
        subject: subject || null,
        message,
        status: 'new',
      })
      .select()
      .single()

    if (error) {
      console.error('[CONTACT_POST]', error)
      return NextResponse.json({ error: 'Failed to submit message' }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error('[CONTACT_POST]', error)
    return NextResponse.json({ error: 'Failed to submit message' }, { status: 500 })
  }
}

// PATCH /api/contact — admin: update contact message status
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireEditor(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, status } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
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
      console.error('[CONTACT_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update message' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'Message not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[CONTACT_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update message' }, { status: 500 })
  }
}

// DELETE /api/contact — admin: delete contact message (id in body)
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
      console.error('[CONTACT_DELETE]', error)
      return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[CONTACT_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete message' }, { status: 500 })
  }
}
