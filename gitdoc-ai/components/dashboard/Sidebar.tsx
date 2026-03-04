'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

interface SidebarProps {
    plan?: 'free' | 'pro';
}

const navItems = [
    {
        label: 'Dashboard',
        href: '/dashboard',
        icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 7a4 4 0 014-4h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 11l3 3 3-3" />
            </svg>
        ),
    },
    {
        label: 'Repositories',
        href: '/dashboard',
        icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
            </svg>
        ),
    },
    {
        label: 'Settings',
        href: '/dashboard',
        icon: (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
    },
];

export default function Sidebar({ plan = 'free' }: SidebarProps) {
    const pathname = usePathname();
    const router = useRouter();
    const supabase = createClient();
    const [upgradeLoading, setUpgradeLoading] = useState(false);
    const [portalLoading, setPortalLoading] = useState(false);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/');
        router.refresh();
    };

    const handleUpgrade = async () => {
        setUpgradeLoading(true);
        try {
            const res = await fetch('/api/stripe/checkout', { method: 'POST' });
            const data = await res.json();
            if (data.url) window.location.href = data.url;
        } catch { /* ignore */ } finally {
            setUpgradeLoading(false);
        }
    };

    const handleManage = async () => {
        setPortalLoading(true);
        try {
            const res = await fetch('/api/stripe/portal', { method: 'POST' });
            const data = await res.json();
            if (data.url) window.location.href = data.url;
        } catch { /* ignore */ } finally {
            setPortalLoading(false);
        }
    };

    return (
        <aside className="w-64 min-h-screen bg-surface-card border-r border-surface-border flex flex-col shrink-0">
            {/* Logo */}
            <div className="h-16 px-5 flex items-center border-b border-surface-border">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
                        <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <span className="font-bold text-sm">
                        GitDoc <span className="gradient-text">AI</span>
                    </span>
                </Link>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 py-4 space-y-1">
                <p className="px-2 text-[10px] font-semibold text-gray-600 uppercase tracking-widest mb-3">
                    Main
                </p>
                {navItems.map(item => (
                    <Link
                        key={item.label}
                        href={item.href}
                        className={cn(
                            'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                            pathname === item.href
                                ? 'bg-brand-600/20 text-brand-300 border border-brand-700/30'
                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                        )}
                    >
                        {item.icon}
                        {item.label}
                    </Link>
                ))}
            </nav>

            {/* Plan card */}
            <div className="px-3 py-3">
                {plan === 'pro' ? (
                    <div className="rounded-xl bg-gradient-to-br from-brand-600/10 to-purple-600/10 border border-brand-700/20 p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <svg className="w-4 h-4 text-brand-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                            <span className="text-xs font-bold text-brand-300">PRO PLAN</span>
                        </div>
                        <p className="text-[11px] text-gray-400 mb-3">Unlimited generations & history</p>
                        <button
                            onClick={handleManage}
                            disabled={portalLoading}
                            className="w-full text-center px-3 py-2 rounded-lg text-xs font-medium text-gray-300
                                       bg-surface-card border border-surface-border
                                       hover:text-white hover:border-brand-700/40
                                       transition-all duration-150"
                        >
                            {portalLoading ? 'Opening…' : 'Manage Subscription'}
                        </button>
                    </div>
                ) : (
                    <div className="rounded-xl bg-surface border border-surface-border p-4">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-bold text-gray-500">FREE PLAN</span>
                        </div>
                        <p className="text-[11px] text-gray-500 mb-3">1 doc/month · Upgrade for unlimited</p>
                        <button
                            onClick={handleUpgrade}
                            disabled={upgradeLoading}
                            className="w-full text-center px-3 py-2 rounded-lg text-xs font-semibold text-white
                                       bg-gradient-to-r from-brand-600 to-purple-600
                                       hover:from-brand-500 hover:to-purple-500
                                       transition-all duration-200 shadow-md shadow-brand-900/20"
                        >
                            {upgradeLoading ? 'Redirecting…' : '✨ Upgrade to Pro — $9/mo'}
                        </button>
                    </div>
                )}
            </div>

            {/* Sign out */}
            <div className="px-3 py-4 mt-auto border-t border-surface-border">
                <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/5 transition-all duration-150"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                    Sign out
                </button>
            </div>
        </aside>
    );
}
