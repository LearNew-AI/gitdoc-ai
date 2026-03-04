export type Profile = {
    id: string;
    email: string;
    full_name: string | null;
    avatar_url: string | null;
    created_at: string;
    updated_at: string;
};

export type Repository = {
    id: string;
    user_id: string;
    url: string;
    name: string | null;
    status: 'pending' | 'processing' | 'done' | 'error';
    documentation: string | null;
    created_at: string;
    updated_at: string;
};

export type Subscription = {
    id: string;
    user_id: string;
    stripe_customer_id: string | null;
    stripe_subscription_id: string | null;
    plan: 'free' | 'pro';
    status: 'active' | 'canceled' | 'past_due' | 'incomplete';
    current_period_start: string | null;
    current_period_end: string | null;
    created_at: string;
    updated_at: string;
};

export type UsageInfo = {
    plan: 'free' | 'pro';
    used: number;
    limit: number | null;
    remaining: number | null;
    allowed: boolean;
};

