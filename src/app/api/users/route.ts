import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin, requireSuperAdmin, getPagination } from '@/lib/supabase/auth-helpers'

// GET /api/users — admin: list users with profiles
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const { searchParams } = new URL(req.url)
    const { page, limit, from, to } = getPagination(searchParams)
    const role = searchParams.get('role')
    const is_active = searchParams.get('is_active')
    const search = searchParams.get('search')

    const admin = createAdminClient()

    let query = admin
      .from('profiles')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to)

    if (role) query = query.eq('role', role)
    if (is_active === 'true') query = query.eq('is_active', true)
    if (is_active === 'false') query = query.eq('is_active', false)
    if (search) {
      query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%`)
    }

    const { data, count, error } = await query

    if (error) {
      console.error('[USERS_GET]', error)
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
    }

    return NextResponse.json({
      data,
      pagination: { page, limit, total: count ?? 0, totalPages: Math.ceil((count ?? 0) / limit) },
    })
  } catch (error) {
    console.error('[USERS_GET]', error)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}

// POST /api/users — admin: create user (via Supabase Auth + profile)
export async function POST(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { email, password, name, role, phone, bio } = body

    if (!email || !password || !name) {
      return NextResponse.json({ error: 'Email, password and name are required' }, { status: 400 })
    }

    const admin = createAdminClient()

    // Create user in Supabase Auth
    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (authError) {
      console.error('[USERS_POST_AUTH]', authError)
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    // Create profile
    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .insert({
        id: authData.user.id,
        email,
        name,
        role: role || 'volunteer',
        phone: phone || null,
        bio: bio || null,
        is_active: true,
      })
      .select()
      .single()

    if (profileError) {
      console.error('[USERS_POST_PROFILE]', profileError)
      // Attempt to clean up the auth user
      await admin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: 'Failed to create user profile' }, { status: 500 })
    }

    return NextResponse.json({ data: profile }, { status: 201 })
  } catch (error) {
    console.error('[USERS_POST]', error)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}

// PATCH /api/users — admin: update user profile
export async function PATCH(req: NextRequest) {
  try {
    const authResult = await requireAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id, name, role, phone, bio, is_active, avatar_url } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    const admin = createAdminClient()

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (role !== undefined) updateData.role = role
    if (phone !== undefined) updateData.phone = phone
    if (bio !== undefined) updateData.bio = bio
    if (is_active !== undefined) updateData.is_active = is_active
    if (avatar_url !== undefined) updateData.avatar_url = avatar_url

    // Prevent the last super_admin from being demoted
    if (role && role !== 'super_admin') {
      const { data: targetUser } = await admin
        .from('profiles')
        .select('role')
        .eq('id', id)
        .single()

      if (targetUser?.role === 'super_admin') {
        const { count } = await admin
          .from('profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'super_admin')

        if (count && count <= 1) {
          return NextResponse.json({ error: 'Cannot demote the last super_admin' }, { status: 400 })
        }
      }
    }

    const { data, error } = await admin
      .from('profiles')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      console.error('[USERS_PATCH]', error)
      return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
    }

    if (!data) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error('[USERS_PATCH]', error)
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 })
  }
}

// DELETE /api/users — super_admin: delete user (id in body)
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireSuperAdmin(req)
    if (authResult instanceof NextResponse) return authResult

    const body = await req.json()
    const { id } = body

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 })
    }

    // Prevent self-deletion
    if (id === authResult.user.id) {
      return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 })
    }

    const admin = createAdminClient()

    // Check if target is last super_admin
    const { data: targetUser } = await admin
      .from('profiles')
      .select('role')
      .eq('id', id)
      .single()

    if (targetUser?.role === 'super_admin') {
      const { count } = await admin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'super_admin')

      if (count && count <= 1) {
        return NextResponse.json({ error: 'Cannot delete the last super_admin' }, { status: 400 })
      }
    }

    // Delete from Auth (profile will be cascade-deleted if FK is set, otherwise delete manually)
    const { error: authError } = await admin.auth.admin.deleteUser(id)
    if (authError) {
      console.error('[USERS_DELETE_AUTH]', authError)
      return NextResponse.json({ error: 'Failed to delete user from auth' }, { status: 500 })
    }

    // Delete profile if not cascade-deleted
    await admin.from('profiles').delete().eq('id', id)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('[USERS_DELETE]', error)
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 })
  }
}
