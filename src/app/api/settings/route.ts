import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/supabase/auth-helpers'

// GET /api/settings — admin: list all site settings
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')

    const admin = createAdminClient()

    let query = admin
      .from('site_settings')
      .select('*')
      .order('category', { ascending: true })

    if (category) query = query.eq('category', category)

    const { data, error } = await query

    if (error) {
      console.error('[SETTINGS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
    }

    // Return as key-value map for easy consumption
    const settingsMap: Record<string, string> = {}
    if (data) {
      for (const setting of data) {
        settingsMap[setting.key] = setting.value
      }
    }

    return NextResponse.json({ data: settingsMap, raw: data })
  } catch (error) {
    console.error('[SETTINGS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 })
  }
}

// POST /api/settings — admin: create or update a setting
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { key, value, category } = body

    if (!key || value === undefined) {
      return NextResponse.json({ error: 'Key and value are required' }, { status: 400 })
    }

    const admin = createAdminClient()

    // Upsert: check if key exists, then update or insert
    const { data: existing } = await admin
      .from('site_settings')
      .select('id')
      .eq('key', key)
      .single()

    if (existing) {
      const { data, error } = await admin
        .from('site_settings')
        .update({ value, category: category || undefined })
        .eq('key', key)
        .select()
        .single()

      if (error) {
        console.error('[SETTINGS_POST_UPDATE]', error)
        return NextResponse.json({ error: 'Failed to update setting' }, { status: 500 })
      }

      return NextResponse.json({ data })
    }

    const { data, error } = await admin
      .from('site_settings')
      .insert({
        key,
        value,
        category: category || 'general',
      })
      .select()
      .single()

    if (error) {
      console.error('[SETTINGS_POST_CREATE]', error)
      return NextResponse.json({ error: 'Failed to create setting' }, { status: 500 })
    }

    return NextResponse.json({ data }, { status: 201 })
  } catch (error) {
    console.error('[SETTINGS_POST]', error)
    return NextResponse.json({ error: 'Failed to save setting' }, { status: 500 })
  }
}

// PATCH /api/settings — admin: batch update settings
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { settings } = body as { settings: Array<{ key: string; value: string; category?: string }> }

    if (!settings || !Array.isArray(settings)) {
      return NextResponse.json({ error: 'Settings array is required' }, { status: 400 })
    }

    const admin = createAdminClient()
    const results = []

    for (const setting of settings) {
      if (!setting.key || setting.value === undefined) continue

      const { data: existing } = await admin
        .from('site_settings')
        .select('id')
        .eq('key', setting.key)
        .single()

      if (existing) {
        const { data, error } = await admin
          .from('site_settings')
          .update({ value: setting.value, category: setting.category || undefined })
          .eq('key', setting.key)
          .select()
          .single()

        if (!error && data) results.push(data)
      } else {
        const { data, error } = await admin
          .from('site_settings')
          .insert({
            key: setting.key,
            value: setting.value,
            category: setting.category || 'general',
          })
          .select()
          .single()

        if (!error && data) results.push(data)
      }
    }

    return NextResponse.json({ data: results })
  } catch (error) {
    console.error('[SETTINGS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 })
  }
}

// DELETE /api/settings — admin: delete setting (id or key in body)
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, key } = body

    if (!id && !key) {
      return NextResponse.json({ error: 'ID or key is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    if (key) {
      const { error } = await admin.from('site_settings').delete().eq('key', key)
      if (error) {
        console.error('[SETTINGS_DELETE]', error)
        return NextResponse.json({ error: 'Failed to delete setting' }, { status: 500 })
      }
    } else {
      const { error } = await admin.from('site_settings').delete().eq('id', id)
      if (error) {
        console.error('[SETTINGS_DELETE]', error)
        return NextResponse.json({ error: 'Failed to delete setting' }, { status: 500 })
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[SETTINGS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete setting' }, { status: 500 })
  }
}
