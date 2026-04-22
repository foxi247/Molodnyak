import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import type { CookieOptions } from '@supabase/ssr'
import type { Profile, UserRole } from './types'

interface AuthResult {
  user: { id: string; email?: string }
  profile: Profile
}

/**
 * Get the authenticated user from the request cookies.
 * Returns null if not authenticated.
 */
export async function getAuthUser(req: NextRequest): Promise<AuthResult | null> {
  const accessToken = req.cookies.get('sb-access-token')?.value
  if (!accessToken) return null

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return req.cookies.getAll().map(c => ({ name: c.name, value: c.value }))
        },
        setAll() {},
      },
    }
  )

  const { data: { user }, error } = await supabase.auth.getUser(accessToken)
  if (error || !user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) return null

  return { user: { id: user.id, email: user.email }, profile }
}

/**
 * Require authentication and return the user + profile.
 * Returns a NextResponse error if not authenticated.
 */
export async function requireAuth(req: NextRequest): Promise<AuthResult | NextResponse> {
  const result = await getAuthUser(req)
  if (!result) {
    return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
  }
  if (!result.profile.is_active) {
    return NextResponse.json({ error: 'Account is deactivated' }, { status: 403 })
  }
  return result
}

/**
 * Require admin access (super_admin or admin role).
 * Returns a NextResponse error if not authorized.
 */
export async function requireAdmin(req: NextRequest): Promise<AuthResult | NextResponse> {
  const authResult = await requireAuth(req)
  if (authResult instanceof NextResponse) return authResult

  if (!['super_admin', 'admin'].includes(authResult.profile.role)) {
    return NextResponse.json({ error: 'Forbidden: admin access required' }, { status: 403 })
  }

  return authResult
}

/**
 * Require editor access or above (super_admin, admin, editor).
 * Returns a NextResponse error if not authorized.
 */
export async function requireEditor(req: NextRequest): Promise<AuthResult | NextResponse> {
  const authResult = await requireAuth(req)
  if (authResult instanceof NextResponse) return authResult

  if (!['super_admin', 'admin', 'editor'].includes(authResult.profile.role)) {
    return NextResponse.json({ error: 'Forbidden: editor access required' }, { status: 403 })
  }

  return authResult
}

/**
 * Require super_admin access.
 * Returns a NextResponse error if not authorized.
 */
export async function requireSuperAdmin(req: NextRequest): Promise<AuthResult | NextResponse> {
  const authResult = await requireAuth(req)
  if (authResult instanceof NextResponse) return authResult

  if (authResult.profile.role !== 'super_admin') {
    return NextResponse.json({ error: 'Forbidden: super_admin access required' }, { status: 403 })
  }

  return authResult
}

/**
 * Parse pagination params from search params.
 */
export function getPagination(searchParams: URLSearchParams) {
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10))
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10', 10)))
  const from = (page - 1) * limit
  const to = from + limit - 1
  return { page, limit, from, to }
}

/**
 * Check if a user has a specific role.
 */
export function hasRole(profile: Profile, roles: UserRole[]): boolean {
  return roles.includes(profile.role)
}
