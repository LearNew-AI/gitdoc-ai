/**
 * lib/usage.ts
 * Usage tracking and limit enforcement for the free/pro plans.
 * Free plan: 1 generation per calendar month.
 * Pro plan: unlimited.
 */

import { createClient } from '@/lib/supabase/server';

export interface UsageInfo {
    plan: 'free' | 'pro';
    used: number;
    limit: number | null;  // null = unlimited
    remaining: number | null;  // null = unlimited
    allowed: boolean;
}

/**
 * Returns the usage info for the current calendar month.
 */
export async function getUsageInfo(userId: string): Promise<UsageInfo> {
    const supabase = createClient();

    // Get subscription plan
    const { data: sub } = await supabase
        .from('subscriptions')
        .select('plan, status')
        .eq('user_id', userId)
        .single();

    const plan: 'free' | 'pro' =
        sub?.plan === 'pro' && sub?.status === 'active' ? 'pro' : 'free';

    // Count this month's usage
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

    const { count } = await supabase
        .from('usage_logs')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('created_at', monthStart);

    const used = count ?? 0;

    if (plan === 'pro') {
        return { plan, used, limit: null, remaining: null, allowed: true };
    }

    // Free plan: 1 per month
    const limit = 1;
    const remaining = Math.max(0, limit - used);
    return { plan, used, limit, remaining, allowed: remaining > 0 };
}

/**
 * Checks if the user is allowed to generate (shorthand).
 */
export async function canGenerate(userId: string): Promise<UsageInfo> {
    return getUsageInfo(userId);
}

/**
 * Logs a usage event after a successful generation.
 */
export async function logUsage(
    userId: string,
    repositoryId: string
): Promise<void> {
    const supabase = createClient();
    await supabase.from('usage_logs').insert({
        user_id: userId,
        repository_id: repositoryId,
        action: 'generate',
    });
}
