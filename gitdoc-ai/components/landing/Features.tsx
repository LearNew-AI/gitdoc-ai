const features = [
    {
        icon: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
        ),
        title: 'Instant Generation',
        description: 'Paste a GitHub URL and get full documentation in seconds. No configuration, no setup required.',
        color: 'from-yellow-500 to-orange-500',
        glow: 'shadow-yellow-900/30',
    },
    {
        icon: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
        ),
        title: 'Secure & Private',
        description: 'Your code never leaves your control. We only read repo metadata—your source code stays private.',
        color: 'from-green-500 to-teal-500',
        glow: 'shadow-green-900/30',
    },
    {
        icon: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
        ),
        title: 'Rich Formatting',
        description: 'Export to Markdown, HTML, or PDF. Perfect for wikis, GitHub READMEs, or internal knowledge bases.',
        color: 'from-blue-500 to-cyan-500',
        glow: 'shadow-blue-900/30',
    },
    {
        icon: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
        ),
        title: 'Repo History',
        description: 'All your generated docs are saved to your dashboard. Revisit, regenerate, or share at any time.',
        color: 'from-brand-400 to-purple-500',
        glow: 'shadow-brand-900/30',
    },
    {
        icon: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
        title: 'Team Collaboration',
        description: 'Share documentation links with your team instantly. No separate login required for read-only viewers.',
        color: 'from-pink-500 to-rose-500',
        glow: 'shadow-pink-900/30',
    },
    {
        icon: (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
        ),
        title: 'CI/CD Integration',
        description: 'Auto-trigger documentation updates on every push via webhooks or our REST API. Always stay current.',
        color: 'from-violet-500 to-indigo-500',
        glow: 'shadow-violet-900/30',
    },
];

export default function Features() {
    return (
        <section id="features" className="py-24 sm:py-32 relative">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section header */}
                <div className="text-center mb-16">
                    <p className="text-brand-400 font-semibold text-sm uppercase tracking-widest mb-3">Features</p>
                    <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
                        Everything you need to{' '}
                        <span className="gradient-text">ship great docs</span>
                    </h2>
                    <p className="max-w-2xl mx-auto text-gray-400 text-lg">
                        GitDoc AI takes care of the entire documentation workflow so your team can focus on building.
                    </p>
                </div>

                {/* Feature grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((f) => (
                        <div
                            key={f.title}
                            className="card group hover:border-brand-700/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/40"
                        >
                            <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${f.color} bg-opacity-10 text-white shadow-lg ${f.glow} mb-4 group-hover:scale-110 transition-transform duration-200`}>
                                {f.icon}
                            </div>
                            <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
                            <p className="text-sm text-gray-400 leading-relaxed">{f.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
