import type { Repository } from '@/lib/types';

interface DocPlaceholderProps {
    repo?: Repository | null;
}

export default function DocPlaceholder({ repo }: DocPlaceholderProps) {
    if (!repo) {
        return (
            <div className="card flex flex-col items-center justify-center py-20 text-center border-dashed">
                {/* Animated icon */}
                <div className="relative mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-brand-600/10 border border-brand-700/30 flex items-center justify-center">
                        <svg className="w-7 h-7 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <div className="absolute -inset-1 rounded-2xl border border-brand-600/20 animate-ping opacity-30" />
                </div>
                <h3 className="text-base font-semibold text-white mb-2">No documentation yet</h3>
                <p className="text-sm text-gray-500 max-w-xs">
                    Submit a GitHub repository URL above to generate documentation. Results will appear here.
                </p>
            </div>
        );
    }

    const repoName = repo.url.replace('https://github.com/', '');

    return (
        <div className="card space-y-6">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-600/15 border border-brand-700/30 flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5 text-brand-400" fill="currentColor" viewBox="0 0 24 24">
                            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                        </svg>
                    </div>
                    <div>
                        <p className="font-semibold text-white text-sm">{repoName}</p>
                        <a href={repo.url} target="_blank" rel="noopener noreferrer"
                            className="text-xs text-gray-500 hover:text-brand-400 transition-colors">
                            {repo.url} ↗
                        </a>
                    </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-600/20">
                    {repo.status === 'pending' ? '⏳ Queued' : repo.status}
                </span>
            </div>

            {/* Placeholder doc content */}
            <div className="rounded-xl bg-surface border border-surface-border p-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-surface pointer-events-none z-10" />
                <div className="space-y-3 animate-pulse-slow">
                    <div className="h-5 bg-surface-border rounded-full w-2/5" />
                    <div className="h-3 bg-surface-border rounded-full w-full" />
                    <div className="h-3 bg-surface-border rounded-full w-5/6" />
                    <div className="h-3 bg-surface-border rounded-full w-4/5" />
                    <div className="mt-5 h-4 bg-surface-border rounded-full w-1/4" />
                    <div className="h-3 bg-surface-border rounded-full w-full" />
                    <div className="h-3 bg-surface-border rounded-full w-3/4" />
                </div>
                {/* Overlay message */}
                <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
                    <div className="glass rounded-xl px-6 py-4 text-center shadow-xl">
                        <div className="flex items-center justify-center gap-2 text-brand-300 font-semibold mb-1">
                            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                            </svg>
                            Processing
                        </div>
                        <p className="text-xs text-gray-400">Documentation will appear here</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
