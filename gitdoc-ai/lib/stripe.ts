/**
 * lib/stripe.ts
 * Stripe server-side helpers: client, customer management, checkout, portal.
 */

import Stripe from 'stripe';
import { createClient } from '@/lib/supabase/server';

let _stripe: Stripe | null = null;

export function getStripe(): Stripe {
    if (!_stripe) {
        const key = process.env.STRIPE_SECRET_KEY;
        if (!key) throw new Error('STRIPE_SECRET_KEY is not set.');
        _stripe = new Stripe(key, { apiVersion: '2026-02-25.clover' });
    }
    return _stripe;
}

/**
 * Gets or creates a Stripe customer for a given user.
 * Also ensures a `subscriptions` row exists.
 */
export async function getOrCreateCustomer(
    userId: string,
    email: string
): Promise<string> {
    const supabase = createClient();

    // Check for existing subscription row
    const { data: sub } = await supabase
        .from('subscriptions')
        .select('stripe_customer_id')
        .eq('user_id', userId)
        .single();

    if (sub?.stripe_customer_id) {
        return sub.stripe_customer_id;
    }

    // Create Stripe customer
    const stripe = getStripe();
    const customer = await stripe.customers.create({
        email,
        metadata: { supabase_user_id: userId },
    });

    // Upsert subscription row with free plan
    await supabase.from('subscriptions').upsert(
        {
            user_id: userId,
            stripe_customer_id: customer.id,
            plan: 'free',
            status: 'active',
        },
        { onConflict: 'user_id' }
    );

    return customer.id;
}

/**
 * Creates a Stripe Checkout session for the Pro plan.
 */
export async function createCheckoutSession(
    customerId: string,
    userId: string
): Promise<string> {
    const stripe = getStripe();
    const priceId = process.env.STRIPE_PRO_PRICE_ID;
    if (!priceId) throw new Error('STRIPE_PRO_PRICE_ID is not set.');

    const session = await stripe.checkout.sessions.create({
        customer: customerId,
        mode: 'subscription',
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: `${process.env.NEXT_PUBLIC_SUPABASE_URL ? '' : ''}${getBaseUrl()}/dashboard?upgraded=true`,
        cancel_url: `${getBaseUrl()}/dashboard`,
        metadata: { supabase_user_id: userId },
        subscription_data: {
            metadata: { supabase_user_id: userId },
        },
    });

    return session.url!;
}

/**
 * Creates a Stripe Customer Portal session (manage/cancel subscription).
 */
export async function createPortalSession(customerId: string): Promise<string> {
    const stripe = getStripe();
    const session = await stripe.billingPortal.sessions.create({
        customer: customerId,
        return_url: `${getBaseUrl()}/dashboard`,
    });
    return session.url;
}

function getBaseUrl(): string {
    if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
    if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
    return 'http://localhost:3000';
}
