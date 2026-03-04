'use client';

import { useState } from 'react';
import type { UsageInfo } from '@/lib/types';

interface UsageBannerProps {
    usage: UsageInfo;
}

export default function UsageBanner({ usage }: UsageBannerProps) {
    const [loading, setLoading] = useState(false);

    const handleUpgrade = async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/stripe/checkout', { method: 'POST' });
            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            }
        } catch {
            setLoading(false);
        }
    };

    // Pro plan
    if (usage.plan === 'pro') {
        return (
            <div className="card flex items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-600 to-purple-600 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-white flex items-center gap-2">
                            Pro Plan
                            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-600/20 text-brand-300 border border-brand-700/30">ACTIVE</span>
                        </p>
                        <p className="text-xs text-gray-400">{usage.used} docs generated this month · Unlimited</p>
                    </div>
                </div>
            </div>
        );
    }

    // Free plan
    const isLimitReached = !usage.allowed;

    return (
        <div className={`card flex items-center justify-between gap-4 py-4 ${isLimitReached ? 'border-yellow-600/30' : ''}`}>
            <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isLimitReached ? 'bg-yellow-600/15' : 'bg-surface-border'}`}>
                    <svg className={`w-4 h-4 ${isLimitReached ? 'text-yellow-400' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <div>
                    <p className="text-sm font-semibold text-white">
                        Free Plan
                    </p>
                    <p className="text-xs text-gray-400">
                        {usage.used}/{usage.limit} generation{usage.limit === 1 ? '' : 's'} used this month
                        {isLimitReached && (
                            <span className="text-yellow-400 ml-1">· Limit reached</span>
                        )}
                    </p>
                </div>
            </div>

            <button
                onClick={handleUpgrade}
                disabled={loading}
                className="shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold
                           bg-gradient-to-r from-brand-600 to-purple-600 text-white
                           hover:from-brand-500 hover:to-purple-500
                           transition-all duration-200 shadow-lg shadow-brand-900/30
                           disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {loading ? (
                    <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                ) : (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                )}
                Upgrade to Pro
            </button>
        </div>
    );
}
