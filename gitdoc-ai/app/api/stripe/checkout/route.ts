import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateCustomer, createCheckoutSession } from '@/lib/stripe';

/**
 * POST /api/stripe/checkout
 * Creates a Stripe Checkout session for Pro plan upgrade.
 * Returns { url } for client-side redirect.
 */
export async function POST() {
    try {
        const supabase = createClient();
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const customerId = await getOrCreateCustomer(user.id, user.email!);
        const url = await createCheckoutSession(customerId, user.id);

        return NextResponse.json({ url });
    } catch (err) {
        console.error('[/api/stripe/checkout]', err);
        const message = err instanceof Error ? err.message : 'Internal error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
