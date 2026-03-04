import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? '';
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '';

/**
 * Returns true only when real Supabase credentials are present.
 * Allows the app to render without crashing during local dev with placeholder values.
 */
function isSupabaseConfigured(): boolean {
    return (
        SUPABASE_URL.startsWith('https://') &&
        !SUPABASE_URL.includes('placeholder') &&
        SUPABASE_KEY.length > 20 &&
        !SUPABASE_KEY.includes('placeholder')
    );
}

export async function middleware(request: NextRequest) {
    // Skip auth checks when Supabase is not yet configured (local dev without .env.local)
    if (!isSupabaseConfigured()) {
        return NextResponse.next({ request });
    }

    let supabaseResponse = NextResponse.next({ request });

    const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
        cookies: {
            getAll() {
                return request.cookies.getAll();
            },
            setAll(cookiesToSet) {
                cookiesToSet.forEach(({ name, value }) =>
                    request.cookies.set(name, value)
                );
                supabaseResponse = NextResponse.next({ request });
                cookiesToSet.forEach(({ name, value, options }) =>
                    supabaseResponse.cookies.set(name, value, options)
                );
            },
        },
    });

    // Refresh session – mandatory for @supabase/ssr
    const {
        data: { user },
    } = await supabase.auth.getUser();

    const { pathname } = request.nextUrl;

    // Protect /dashboard routes – redirect unauthenticated users to /login
    if (pathname.startsWith('/dashboard') && !user) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = '/login';
        redirectUrl.searchParams.set('redirectedFrom', pathname);
        return NextResponse.redirect(redirectUrl);
    }

    // Redirect already-authenticated users away from auth pages
    if ((pathname === '/login' || pathname === '/signup') && user) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = '/dashboard';
        return NextResponse.redirect(redirectUrl);
    }

    return supabaseResponse;
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};
