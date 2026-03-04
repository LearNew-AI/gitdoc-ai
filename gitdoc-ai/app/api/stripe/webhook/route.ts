import { NextResponse, type NextRequest } from 'next/server';
import { getStripe } from '@/lib/stripe';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

/**
 * POST /api/stripe/webhook
 * Handles Stripe webhook events.
 * Uses service-role Supabase client (no auth cookies needed).
 */

// We need the raw body for signature verification
export const runtime = 'nodejs';

// Use a service-role client so we can write to any row
function getServiceClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );
}

export async function POST(request: NextRequest) {
    const stripe = getStripe();
    const body = await request.text();
    const sig = request.headers.get('stripe-signature');

    if (!sig) {
        return NextResponse.json({ error: 'Missing stripe-signature' }, { status: 400 });
    }

    let event: Stripe.Event;

    try {
        const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
        if (!webhookSecret) {
            console.warn('[webhook] STRIPE_WEBHOOK_SECRET not set, skipping verification');
            event = JSON.parse(body) as Stripe.Event;
        } else {
            event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
        }
    } catch (err) {
        console.error('[webhook] Signature verification failed:', err);
        return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const supabase = getServiceClient();

    try {
        switch (event.type) {
            // ── Checkout completed ──────────────────────────────────────
            case 'checkout.session.completed': {
                const session = event.data.object as Stripe.Checkout.Session;
                const userId = session.metadata?.supabase_user_id;
                if (!userId) break;

                await supabase.from('subscriptions').upsert(
                    {
                        user_id: userId,
                        stripe_customer_id: session.customer as string,
                        stripe_subscription_id: session.subscription as string,
                        plan: 'pro',
                        status: 'active',
                    },
                    { onConflict: 'user_id' }
                );

                console.log(`[webhook] Pro plan activated for user ${userId}`);
                break;
            }

            // ── Subscription updated ────────────────────────────────────
            case 'customer.subscription.updated': {
                const sub = event.data.object as Stripe.Subscription;
                const userId = sub.metadata?.supabase_user_id;
                if (!userId) break;

                const status = sub.status === 'active' ? 'active'
                    : sub.status === 'past_due' ? 'past_due'
                        : sub.status === 'canceled' ? 'canceled'
                            : 'incomplete';

                const subObj = sub as unknown as Record<string, unknown>;
                const periodStart = typeof subObj.current_period_start === 'number'
                    ? new Date(subObj.current_period_start * 1000).toISOString()
                    : null;
                const periodEnd = typeof subObj.current_period_end === 'number'
                    ? new Date(subObj.current_period_end * 1000).toISOString()
                    : null;

                await supabase
                    .from('subscriptions')
                    .update({
                        status,
                        current_period_start: periodStart,
                        current_period_end: periodEnd,
                        updated_at: new Date().toISOString(),
                    })
                    .eq('user_id', userId);

                console.log(`[webhook] Subscription updated for user ${userId}: ${status}`);
                break;
            }

            // ── Subscription deleted (canceled) ─────────────────────────
            case 'customer.subscription.deleted': {
                const sub = event.data.object as Stripe.Subscription;
                const userId = sub.metadata?.supabase_user_id;
                if (!userId) break;

                await supabase
                    .from('subscriptions')
                    .update({
                        plan: 'free',
                        status: 'canceled',
                        stripe_subscription_id: null,
                        updated_at: new Date().toISOString(),
                    })
                    .eq('user_id', userId);

                console.log(`[webhook] Subscription canceled, reverted to free for user ${userId}`);
                break;
            }

            default:
                console.log(`[webhook] Unhandled event: ${event.type}`);
        }
    } catch (err) {
        console.error('[webhook] Error processing event:', err);
        return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
    }

    return NextResponse.json({ received: true });
}
