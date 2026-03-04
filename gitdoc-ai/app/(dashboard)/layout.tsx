import { createClient } from '@/lib/supabase/server';
import Sidebar from '@/components/dashboard/Sidebar';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
    const supabase = createClient();

    // Fetch user's plan for sidebar
    const { data: { user } } = await supabase.auth.getUser();
    let plan: 'free' | 'pro' = 'free';

    if (user) {
        const { data: sub } = await supabase
            .from('subscriptions')
            .select('plan, status')
            .eq('user_id', user.id)
            .single();

        if (sub?.plan === 'pro' && sub?.status === 'active') {
            plan = 'pro';
        }
    }

    return (
        <div className="flex min-h-screen">
            <Sidebar plan={plan} />
            <div className="flex-1 flex flex-col min-w-0 bg-surface">
                {/* Top bar */}
                <header className="h-16 border-b border-surface-border flex items-center px-6 shrink-0">
                    <h1 className="text-sm font-medium text-gray-400">
                        GitDoc <span className="text-white font-semibold">AI</span>
                    </h1>
                </header>

                {/* Main content */}
                <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}
