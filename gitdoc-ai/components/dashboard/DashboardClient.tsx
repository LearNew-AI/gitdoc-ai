'use client';

import { useState, useCallback } from 'react';
import RepoForm from '@/components/dashboard/RepoForm';
import DocViewer from '@/components/dashboard/DocViewer';
import UsageBanner from '@/components/dashboard/UsageBanner';
import type { Repository, UsageInfo } from '@/lib/types';

interface DashboardClientProps {
    initialRepos: Repository[];
    userEmail: string | undefined;
    initialUsage: UsageInfo;
}

export default function DashboardClient({ initialRepos, userEmail, initialUsage }: DashboardClientProps) {
    const [repos, setRepos] = useState<Repository[]>(initialRepos);
    const [activeRepo, setActiveRepo] = useState<Repository | null>(
        initialRepos.length > 0 ? initialRepos[0] : null
    );
    const [usage, setUsage] = useState<UsageInfo>(initialUsage);

    // Called when a new repo URL is submitted — add to list and trigger generation
    const handleSubmitSuccess = useCallback(async (repo: Repository) => {
        setRepos(prev => [repo, ...prev]);
        setActiveRepo(repo);
        // Automatically kick off generation right after save
        await triggerGeneration(repo.id, repo);
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    // Calls the generate API and syncs updated repo into state
    const triggerGeneration = useCallback(async (repositoryId: string, currentRepo?: Repository) => {
        // Optimistically flip to processing in UI
        const setProcessing = (r: Repository): Repository => ({ ...r, status: 'processing' });

        setRepos(prev =>
            prev.map(r => (r.id === repositoryId ? setProcessing(r) : r))
        );
        setActiveRepo(prev =>
            prev?.id === repositoryId ? setProcessing(prev ?? currentRepo!) : prev
        );

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ repositoryId }),
            });

            const data = await response.json();

            if (!response.ok) {
                // Check for usage limit error
                if (data.usageLimitReached) {
                    setUsage(prev => ({ ...prev, allowed: false, remaining: 0 }));
                }

                const errRepo: Repository = data.repository ?? {
                    ...(currentRepo ?? repos.find(r => r.id === repositoryId)!),
                    status: 'error',
                };
                setRepos(prev => prev.map(r => (r.id === repositoryId ? errRepo : r)));
                setActiveRepo(prev => (prev?.id === repositoryId ? errRepo : prev));
                return;
            }

            const updatedRepo: Repository = data.repository;
            setRepos(prev => prev.map(r => (r.id === repositoryId ? updatedRepo : r)));
            setActiveRepo(prev => (prev?.id === repositoryId ? updatedRepo : prev));

            // Update usage count
            setUsage(prev => {
                const newUsed = prev.used + 1;
                const newRemaining = prev.limit != null ? Math.max(0, prev.limit - newUsed) : null;
                return {
                    ...prev,
                    used: newUsed,
                    remaining: newRemaining,
                    allowed: prev.plan === 'pro' || (newRemaining != null && newRemaining > 0),
                };
            });
        } catch {
            const setError = (r: Repository): Repository => ({ ...r, status: 'error' });
            setRepos(prev => prev.map(r => (r.id === repositoryId ? setError(r) : r)));
            setActiveRepo(prev => (prev?.id === repositoryId ? setError(prev) : prev));
        }
    }, [repos]);

    return (
        <div className="max-w-5xl mx-auto space-y-6">
            {/* Welcome header */}
            <div className="animate-fade-in">
                <h1 className="text-2xl font-bold text-white">
                    Welcome back{userEmail ? `, ${userEmail.split('@')[0]}` : ''}
                </h1>
                <p className="text-sm text-gray-400 mt-1">
                    Generate AI-powered documentation for your GitHub repositories.
                </p>
            </div>

            {/* Usage banner */}
            <div className="animate-slide-up [animation-delay:0.03s]">
                <UsageBanner usage={usage} />
            </div>

            {/* Repo form */}
            <div className="animate-slide-up [animation-delay:0.06s]">
                <RepoForm onSubmitSuccess={handleSubmitSuccess} />
            </div>

            {/* Recent repos + doc area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-slide-up [animation-delay:0.1s]">
                {/* Repo list */}
                <div className="lg:col-span-1 space-y-3">
                    <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
                        Recent Repositories
                    </h2>
                    {repos.length === 0 ? (
                        <p className="text-sm text-gray-600">No repositories yet.</p>
                    ) : (
                        <ul className="space-y-2">
                            {repos.map(repo => {
                                const name = repo.url.replace('https://github.com/', '');
                                const statusDot: Record<Repository['status'], string> = {
                                    pending: 'bg-yellow-500',
                                    processing: 'bg-blue-400 animate-pulse',
                                    done: 'bg-green-400',
                                    error: 'bg-red-400',
                                };
                                return (
                                    <li key={repo.id}>
                                        <button
                                            onClick={() => setActiveRepo(repo)}
                                            className={`w-full text-left px-3 py-3 rounded-xl border text-sm transition-all duration-150 ${activeRepo?.id === repo.id
                                                ? 'bg-brand-600/15 border-brand-600/40 text-brand-300'
                                                : 'bg-surface-card border-surface-border text-gray-400 hover:border-brand-700/40 hover:text-white'
                                                }`}
                                        >
                                            <div className="flex items-center gap-2">
                                                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statusDot[repo.status]}`} />
                                                <span className="font-medium truncate">{name}</span>
                                            </div>
                                            <div className="text-xs text-gray-600 mt-0.5 pl-3.5">
                                                {new Date(repo.created_at).toLocaleDateString()}
                                            </div>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                {/* Documentation area */}
                <div className="lg:col-span-2">
                    {activeRepo ? (
                        <DocViewer
                            repo={activeRepo}
                            onGenerate={() => triggerGeneration(activeRepo.id)}
                        />
                    ) : (
                        <div className="card flex flex-col items-center justify-center py-20 text-center border-dashed">
                            <div className="w-16 h-16 rounded-2xl bg-brand-600/10 border border-brand-700/30 flex items-center justify-center mb-6">
                                <svg className="w-7 h-7 text-brand-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <h3 className="text-base font-semibold text-white mb-2">No documentation yet</h3>
                            <p className="text-sm text-gray-500 max-w-xs">
                                Submit a GitHub repository URL above to generate documentation.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
