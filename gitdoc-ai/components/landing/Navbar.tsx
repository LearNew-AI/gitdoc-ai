'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';

export default function Navbar() {
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <header className="fixed top-0 inset-x-0 z-50 border-b border-surface-border/50 backdrop-blur-md bg-surface/70">
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
                {/* Logo */}
                <Link href="/" className="flex items-center gap-2 group">
                    <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center shadow-lg shadow-brand-900/50 group-hover:bg-brand-500 transition-colors">
                        <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <span className="font-bold text-lg tracking-tight">
                        GitDoc <span className="gradient-text">AI</span>
                    </span>
                </Link>

                {/* Desktop nav */}
                <div className="hidden md:flex items-center gap-1">
                    <a href="#features" className="btn-ghost">Features</a>
                    <a href="#pricing" className="btn-ghost">Pricing</a>
                </div>

                {/* CTA */}
                <div className="hidden md:flex items-center gap-3">
                    <Link href="/login">
                        <Button variant="ghost">Log in</Button>
                    </Link>
                    <Link href="/signup">
                        <Button>Get Started Free</Button>
                    </Link>
                </div>

                {/* Mobile toggle */}
                <button
                    className="md:hidden btn-ghost p-2"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    aria-label="Toggle menu"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        {mobileOpen
                            ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
                    </svg>
                </button>
            </nav>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="md:hidden border-t border-surface-border bg-surface-card px-4 py-4 flex flex-col gap-3">
                    <a href="#features" className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>Features</a>
                    <a href="#pricing" className="btn-ghost justify-start" onClick={() => setMobileOpen(false)}>Pricing</a>
                    <hr className="border-surface-border" />
                    <Link href="/login" onClick={() => setMobileOpen(false)}><Button variant="outline" className="w-full">Log in</Button></Link>
                    <Link href="/signup" onClick={() => setMobileOpen(false)}><Button className="w-full">Get Started Free</Button></Link>
                </div>
            )}
        </header>
    );
}
