import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import type { CookieOptions } from '@supabase/ssr'

// GET /api/auth/me — get current user
export async function GET(req: NextRequest) {
  try {
    const accessToken = req.cookies.get('sb-access-token')?.value
    const refreshToken = req.cookies.get('sb-refresh-token')?.value

    if (!accessToken) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return req.cookies.getAll().map(c => ({ name: c.name, value: c.value }))
          },
          setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
            // no-op for GET
          },
        },
      }
    )

    // Set the session from cookies
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken)

    if (authError || !user) {
      const response = NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
      response.cookies.set('sb-access-token', '', { httpOnly: true, path: '/', maxAge: 0 })
      response.cookies.set('sb-refresh-token', '', { httpOnly: true, path: '/', maxAge: 0 })
      return response
    }

    // Get profile
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
    }

    if (!profile.is_active) {
      const response = NextResponse.json({ error: 'Account deactivated' }, { status: 403 })
      response.cookies.set('sb-access-token', '', { httpOnly: true, path: '/', maxAge: 0 })
      response.cookies.set('sb-refresh-token', '', { httpOnly: true, path: '/', maxAge: 0 })
      return response
    }

    return NextResponse.json({
      data: {
        id: profile.id,
        email: profile.email,
        name: profile.name,
        role: profile.role,
        avatar_url: profile.avatar_url,
        phone: profile.phone,
        bio: profile.bio,
        is_active: profile.is_active,
        created_at: profile.created_at,
        last_login_at: profile.last_login_at,
      },
    })
  } catch (error) {
    console.error('[AUTH_ME]', error)
    return NextResponse.json({ error: 'Authentication check failed' }, { status: 500 })
  }
}

// DELETE /api/auth/me — logout (clear cookies)
export async function DELETE() {
  try {
    const response = NextResponse.json({ success: true })
    response.cookies.set('sb-access-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    })
    response.cookies.set('sb-refresh-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 0,
    })
    return response
  } catch (error) {
    console.error('[AUTH_LOGOUT]', error)
    return NextResponse.json({ error: 'Logout failed' }, { status: 500 })
  }
}
