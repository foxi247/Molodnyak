import { NextRequest, NextResponse } from 'next/server'

// POST /api/auth/register — Admin-only: create a new user
// This uses the Supabase Admin API (service role key)
export async function POST(req: NextRequest) {
  try {
    const accessToken = req.cookies.get('sb-access-token')?.value
    if (!accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Verify the requesting user is admin
    const { createServerClient } = await import('@supabase/ssr')
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return [] },
          setAll() {},
        },
      }
    )

    const { data: { user } } = await supabase.auth.getUser(accessToken)
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    // Check if requesting user is admin/super_admin
    const { data: adminProfile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!adminProfile || !['super_admin', 'admin'].includes(adminProfile.role)) {
      return NextResponse.json({ error: 'Forbidden: admin access required' }, { status: 403 })
    }

    const body = await req.json()
    const { email, password, name, role } = body

    if (!email || !password || !name || !role) {
      return NextResponse.json(
        { error: 'Email, password, name, and role are required' },
        { status: 400 }
      )
    }

    if (!['admin', 'editor', 'volunteer'].includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role. Must be admin, editor, or volunteer' },
        { status: 400 }
      )
    }

    // Use admin client to create user
    const { createClient } = await import('@supabase/supabase-js')
    const adminClient = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )

    const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        name,
        role,
      },
    })

    if (createError) {
      return NextResponse.json({ error: createError.message }, { status: 400 })
    }

    // Update the profile that was auto-created by the trigger
    const { error: profileError } = await adminClient
      .from('profiles')
      .update({
        name,
        role,
        is_active: true,
      })
      .eq('id', newUser.user.id)

    if (profileError) {
      console.error('[AUTH_REGISTER] Profile update error:', profileError)
    }

    return NextResponse.json({
      data: {
        user: {
          id: newUser.user.id,
          email: newUser.user.email,
          name,
          role,
        },
      },
    })
  } catch (error) {
    console.error('[AUTH_REGISTER]', error)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
