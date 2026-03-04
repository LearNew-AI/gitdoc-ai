import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export default function Hero() {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
            {/* Glow orbs */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/20 rounded-full blur-3xl animate-pulse-slow" />
                <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/15 rounded-full blur-3xl animate-pulse-slow [animation-delay:1.5s]" />
            </div>

            <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-900/40 border border-brand-700/40 text-brand-300 text-xs font-medium mb-8 animate-fade-in">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
                    AI-Powered Documentation
                </div>

                {/* Headline */}
                <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] animate-slide-up mb-6">
                    Turn any GitHub repo{' '}
                    <br className="hidden sm:block" />
                    into{' '}
                    <span className="gradient-text">beautiful docs</span>
                </h1>

                {/* Subheading */}
                <p className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-400 leading-relaxed animate-slide-up [animation-delay:0.1s] mb-10">
                    GitDoc AI instantly reads your codebase and generates comprehensive,
                    readable documentation—saving your team hours of manual writing.
                </p>

                {/* CTA buttons */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up [animation-delay:0.2s]">
                    <Link href="/signup">
                        <Button size="lg" className="min-w-48">
                            Generate Docs Free
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                            </svg>
                        </Button>
                    </Link>
                    <Link href="/login">
                        <Button variant="outline" size="lg" className="min-w-48">
                            View Demo
                        </Button>
                    </Link>
                </div>

                {/* Social proof */}
                <p className="mt-8 text-sm text-gray-500 animate-fade-in [animation-delay:0.4s]">
                    No credit card required &middot; Free tier available &middot; Vercel-ready
                </p>

                {/* Hero mockup */}
                <div className="mt-16 animate-slide-up [animation-delay:0.3s]">
                    <div className="glass rounded-2xl p-1 shadow-2xl shadow-black/60">
                        <div className="rounded-xl bg-surface overflow-hidden">
                            {/* Window chrome */}
                            <div className="flex items-center gap-1.5 px-4 py-3 bg-surface-card border-b border-surface-border">
                                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                                <div className="ml-4 flex-1 bg-surface rounded-md px-3 py-1 text-xs text-gray-500 text-left">
                                    gitdoc.ai/dashboard
                                </div>
                            </div>
                            {/* Fake dashboard preview */}
                            <div className="grid grid-cols-4 min-h-48 text-left">
                                <div className="col-span-1 bg-surface-card border-r border-surface-border p-4 space-y-2 hidden sm:block">
                                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-3">Navigation</div>
                                    {['Dashboard', 'Repositories', 'Settings'].map(item => (
                                        <div key={item} className={`text-xs px-2 py-1.5 rounded-lg ${item === 'Dashboard' ? 'bg-brand-600/20 text-brand-300' : 'text-gray-500'}`}>{item}</div>
                                    ))}
                                </div>
                                <div className="col-span-4 sm:col-span-3 p-6 space-y-4">
                                    <div className="h-3 bg-surface-border rounded-full w-2/3" />
                                    <div className="flex gap-2">
                                        <div className="h-9 bg-surface-card border border-surface-border rounded-xl flex-1" />
                                        <div className="h-9 w-24 bg-brand-600/40 rounded-xl" />
                                    </div>
                                    <div className="space-y-2 pt-2">
                                        {[90, 70, 80, 60].map((w, i) => (
                                            <div key={i} className="h-2.5 bg-surface-border rounded-full" style={{ width: `${w}%` }} />
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
