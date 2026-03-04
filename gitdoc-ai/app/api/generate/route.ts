import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { fetchRepoContent } from '@/lib/github';
import { generateDocumentation } from '@/lib/gemini-client';
import { canGenerate, logUsage } from '@/lib/usage';

// Allow up to 120 seconds — GitHub fetch + OpenAI generation takes 15-40s
export const maxDuration = 120;


/**
 * POST /api/generate
 * Body: { repositoryId: string }
 *
 * Orchestrates: GitHub fetch → OpenAI generation → Supabase update
 */
export async function POST(request: Request) {
    const supabase = createClient();

    // Auth guard
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json().catch(() => ({}));
    const { repositoryId } = body as { repositoryId?: string };

    if (!repositoryId) {
        return NextResponse.json({ error: 'repositoryId is required.' }, { status: 400 });
    }

    // Fetch the repo record (validates ownership)
    const { data: repo, error: fetchError } = await supabase
        .from('repositories')
        .select('*')
        .eq('id', repositoryId)
        .eq('user_id', user.id)
        .single();

    if (fetchError || !repo) {
        return NextResponse.json({ error: 'Repository not found.' }, { status: 404 });
    }

    /** Helper: set repo status + optional error_message in DB */
    async function setStatus(
        status: 'processing' | 'done' | 'error',
        extra: Record<string, unknown> = {}
    ) {
        await supabase
            .from('repositories')
            .update({ status, updated_at: new Date().toISOString(), ...extra })
            .eq('id', repositoryId);
    }

    /** Helper: return the latest repo row from DB */
    async function refetchRepo() {
        const { data } = await supabase
            .from('repositories')
            .select('*')
            .eq('id', repositoryId)
            .single();
        return data;
    }

    // ── Usage limit check ─────────────────────────────────────────────────
    const usage = await canGenerate(user.id);
    if (!usage.allowed) {
        await setStatus('error');
        const errorRepo = await refetchRepo();
        return NextResponse.json(
            {
                error: `Free plan limit reached (${usage.used}/${usage.limit} this month). Upgrade to Pro for unlimited generations.`,
                repository: errorRepo,
                usageLimitReached: true,
            },
            { status: 403 }
        );
    }

    // Mark as processing
    await setStatus('processing');

    // ── Step 1: Fetch source code from GitHub ──────────────────────────────
    let codeContent: string;
    try {
        codeContent = await fetchRepoContent(repo.url);
    } catch (ghError: unknown) {
        const message = ghError instanceof Error ? ghError.message : 'Failed to fetch repository from GitHub.';
        console.error('[/api/generate] GitHub fetch failed:', message);
        await setStatus('error');
        const errorRepo = await refetchRepo();
        return NextResponse.json({ error: message, repository: errorRepo }, { status: 500 });
    }

    // ── Step 2: Generate documentation via OpenAI ─────────────────────────
    let documentation: string;
    try {
        documentation = await generateDocumentation(repo.name ?? repo.url, codeContent);
    } catch (aiError: unknown) {
        const message = aiError instanceof Error ? aiError.message : 'OpenAI generation failed.';
        console.error('[/api/generate] OpenAI failed:', message);
        await setStatus('error');
        const errorRepo = await refetchRepo();
        return NextResponse.json({ error: message, repository: errorRepo }, { status: 500 });
    }

    // ── Step 3: Persist documentation and mark done ───────────────────────
    const { data: updated, error: updateError } = await supabase
        .from('repositories')
        .update({
            documentation,
            status: 'done',
            updated_at: new Date().toISOString(),
        })
        .eq('id', repositoryId)
        .select()
        .single();

    if (updateError) {
        // Column might not exist yet — give the user a clear message
        console.error('[/api/generate] Supabase update error:', updateError);
        await setStatus('error');
        const errorRepo = await refetchRepo();
        const hint = updateError.message?.includes('documentation')
            ? 'Database column "documentation" is missing. Run: ALTER TABLE repositories ADD COLUMN documentation text;'
            : updateError.message;
        return NextResponse.json({ error: hint, repository: errorRepo }, { status: 500 });
    }

    // Log usage
    await logUsage(user.id, repositoryId!);

    return NextResponse.json({ repository: updated }, { status: 200 });
}
