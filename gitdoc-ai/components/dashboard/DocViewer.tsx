'use client';

import { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Repository } from '@/lib/types';

interface DocViewerProps {
    repo: Repository;
    onGenerate: () => Promise<void>;
}

// ── Copy to clipboard ──────────────────────────────────────────────────────
function CopyButton({ text }: { text: string }) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <button
            onClick={handleCopy}
            title="Copy to clipboard"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                       bg-surface-border/60 text-gray-400 border border-surface-border
                       hover:bg-brand-600/15 hover:text-brand-300 hover:border-brand-700/40
                       transition-all duration-150"
        >
            {copied ? (
                <>
                    <svg className="w-3.5 h-3.5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Copied!
                </>
            ) : (
                <>
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy
                </>
            )}
        </button>
    );
}

// ── Download as README.md ──────────────────────────────────────────────────
function DownloadButton({ text, repoName }: { text: string; repoName: string }) {
    const handleDownload = () => {
        const blob = new Blob([text], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'README.md';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <button
            onClick={handleDownload}
            title={`Download README.md for ${repoName}`}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                       bg-surface-border/60 text-gray-400 border border-surface-border
                       hover:bg-brand-600/15 hover:text-brand-300 hover:border-brand-700/40
                       transition-all duration-150"
        >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            README.md
        </button>
    );
}

// ── Processing skeleton ───────────────────────────────────────────────────
function ProcessingSkeleton() {
    return (
        <div className="rounded-xl bg-surface border border-surface-border p-6 relative overflow-hidden min-h-[220px]">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-surface pointer-events-none z-10" />
            <div className="space-y-3 animate-pulse">
                <div className="h-5 bg-surface-border rounded-full w-2/5" />
                <div className="h-3 bg-surface-border rounded-full w-full" />
                <div className="h-3 bg-surface-border rounded-full w-5/6" />
                <div className="h-3 bg-surface-border rounded-full w-4/5" />
                <div className="mt-5 h-4 bg-surface-border rounded-full w-1/4" />
                <div className="h-3 bg-surface-border rounded-full w-full" />
                <div className="h-3 bg-surface-border rounded-full w-3/4" />
            </div>
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center">
                <div className="glass rounded-xl px-6 py-4 text-center shadow-xl">
                    <div className="flex items-center justify-center gap-2 text-brand-300 font-semibold mb-1">
                        <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        Generating documentation…
                    </div>
                    <p className="text-xs text-gray-400">
                        Fetching repo files and calling AI. This may take 15–40 seconds.
                    </p>
                </div>
            </div>
        </div>
    );
}

// ── Main component ─────────────────────────────────────────────────────────
export default function DocViewer({ repo, onGenerate }: DocViewerProps) {
    const [isRegenerating, setIsRegenerating] = useState(false);

    const handleGenerate = useCallback(async () => {
        setIsRegenerating(true);
        try {
            await onGenerate();
        } finally {
            setIsRegenerating(false);
        }
    }, [onGenerate]);

    const repoName = repo.url.replace('https://github.com/', '');

    // ── State: pending ──────────────────────────────────────────────────
    if (repo.status === 'pending') {
        return (
            <div className="card flex flex-col items-center justify-center py-16 text-center border-dashed gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-600/10 border border-brand-700/30 flex items-center justify-center">
                    <svg className="w-6 h-6 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-base font-semibold text-white mb-1">Ready to generate docs</h3>
                    <p className="text-sm text-gray-500 mb-5 max-w-xs">
                        Click below to fetch the repository code and generate AI documentation.
                    </p>
                    <button
                        onClick={handleGenerate}
                        disabled={isRegenerating}
                        className="btn-primary px-6 py-2.5 text-sm"
                    >
                        {isRegenerating ? 'Starting…' : '✨ Generate Documentation'}
                    </button>
                </div>
            </div>
        );
    }

    // ── State: processing ───────────────────────────────────────────────
    if (repo.status === 'processing') {
        return <ProcessingSkeleton />;
    }

    // ── State: error ────────────────────────────────────────────────────
    if (repo.status === 'error') {
        return (
            <div className="card flex flex-col items-center justify-center py-16 text-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-700/30 flex items-center justify-center">
                    <svg className="w-6 h-6 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-base font-semibold text-white mb-1">Generation failed</h3>
                    <p className="text-sm text-gray-500 mb-5 max-w-xs">
                        Something went wrong while generating the documentation. Please try again.
                    </p>
                    <button
                        onClick={handleGenerate}
                        disabled={isRegenerating}
                        className="btn-primary px-6 py-2.5 text-sm"
                    >
                        {isRegenerating ? 'Retrying…' : '↻ Retry Generation'}
                    </button>
                </div>
            </div>
        );
    }

    // ── State: done ─────────────────────────────────────────────────────
    if (repo.status === 'done' && repo.documentation) {
        return (
            <div className="card space-y-4">
                {/* Toolbar */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-green-400 shrink-0" />
                        <span className="text-sm font-semibold text-white">{repoName}</span>
                        <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-green-500/10 text-green-400 border border-green-600/20">
                            ✓ Done
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CopyButton text={repo.documentation} />
                        <DownloadButton text={repo.documentation} repoName={repoName} />
                        <button
                            onClick={handleGenerate}
                            disabled={isRegenerating}
                            title="Regenerate documentation"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium
                                       bg-surface-border/60 text-gray-400 border border-surface-border
                                       hover:bg-brand-600/15 hover:text-brand-300 hover:border-brand-700/40
                                       transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isRegenerating ? (
                                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                                </svg>
                            ) : (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            )}
                            {isRegenerating ? 'Regenerating…' : 'Regenerate'}
                        </button>
                    </div>
                </div>

                {/* Markdown content */}
                <div className="rounded-xl bg-surface border border-surface-border p-5 overflow-auto max-h-[70vh]
                                prose prose-invert prose-sm max-w-none
                                prose-headings:text-white prose-headings:font-semibold
                                prose-h2:text-base prose-h2:mt-6 prose-h2:mb-3
                                prose-h3:text-sm prose-h3:mt-4 prose-h3:mb-2
                                prose-p:text-gray-300 prose-p:leading-relaxed
                                prose-li:text-gray-300
                                prose-strong:text-white
                                prose-code:text-brand-300 prose-code:bg-surface-border/60 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:text-xs
                                prose-pre:bg-[#0d0d0d] prose-pre:border prose-pre:border-surface-border prose-pre:rounded-xl
                                prose-a:text-brand-400 prose-a:no-underline hover:prose-a:text-brand-300
                                prose-blockquote:border-l-brand-600 prose-blockquote:text-gray-400
                                prose-table:text-sm prose-th:text-gray-300 prose-td:text-gray-400
                                prose-hr:border-surface-border">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {repo.documentation}
                    </ReactMarkdown>
                </div>
            </div>
        );
    }

    return null;
}
