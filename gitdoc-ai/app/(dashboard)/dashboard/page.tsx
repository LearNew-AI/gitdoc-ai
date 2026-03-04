import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardClient from '@/components/dashboard/DashboardClient';
import type { Repository, UsageInfo } from '@/lib/types';

export default async function DashboardPage() {
    const supabase = createClient();

    // Server-side auth check (middleware also handles this, belt-and-suspenders)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) redirect('/login');

    // Fetch user's repositories ordered by newest first
    const { data: repos } = await supabase
        .from('repositories')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

    // Fetch subscription plan
    const { data: sub } = await supabase
        .from('subscriptions')
        .select('plan, status')
        .eq('user_id', user.id)
        .single();

    const plan: 'free' | 'pro' =
        sub?.plan === 'pro' && sub?.status === 'active' ? 'pro' : 'free';

    // Count this month's usage
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const { count } = await supabase
        .from('usage_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .gte('created_at', monthStart);

    const used = count ?? 0;
    const limit = plan === 'pro' ? null : 1;
    const remaining = limit != null ? Math.max(0, limit - used) : null;

    const usage: UsageInfo = {
        plan,
        used,
        limit,
        remaining,
        allowed: plan === 'pro' || (remaining != null && remaining > 0),
    };

    return (
        <DashboardClient
            initialRepos={(repos ?? []) as Repository[]}
            userEmail={user.email}
            initialUsage={usage}
        />
    );
}
