import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

// ─── POST /api/repositories ────────────────────────────────────────────────
// Saves a GitHub repo URL for the authenticated user.
export async function POST(request: Request) {
    try {
        const supabase = createClient();

        // Auth guard
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await request.json();
        const { url } = body as { url?: string };

        if (!url || typeof url !== 'string') {
            return NextResponse.json({ error: 'Repository URL is required.' }, { status: 400 });
        }

        // Basic GitHub URL validation
        let parsedUrl: URL;
        try {
            parsedUrl = new URL(url);
        } catch {
            return NextResponse.json({ error: 'Invalid URL format.' }, { status: 400 });
        }

        if (parsedUrl.hostname !== 'github.com') {
            return NextResponse.json({ error: 'Only GitHub repository URLs are accepted.' }, { status: 400 });
        }

        const parts = parsedUrl.pathname.split('/').filter(Boolean);
        if (parts.length < 2) {
            return NextResponse.json({ error: 'URL must point to a repository (e.g. github.com/owner/repo).' }, { status: 400 });
        }

        const repoName = `${parts[0]}/${parts[1]}`;

        // Insert into repositories table
        const { data: repository, error: insertError } = await supabase
            .from('repositories')
            .insert({
                user_id: user.id,
                url: `https://github.com/${repoName}`,
                name: repoName,
                status: 'pending',
            })
            .select()
            .single();

        if (insertError) {
            console.error('[POST /api/repositories]', insertError);
            return NextResponse.json({ error: insertError.message }, { status: 500 });
        }

        return NextResponse.json({ repository }, { status: 201 });
    } catch (err) {
        console.error('[POST /api/repositories] unexpected error', err);
        return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
    }
}

// ─── GET /api/repositories ─────────────────────────────────────────────────
// Fetches all repos for the authenticated user.
export async function GET() {
    const supabase = createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: repositories, error } = await supabase
        .from('repositories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ repositories });
}
