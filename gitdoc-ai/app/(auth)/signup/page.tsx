import AuthForm from '@/components/auth/AuthForm';
import Link from 'next/link';

export default function SignupPage() {
    return (
        <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
            {/* Back to home */}
            <Link href="/" className="flex items-center gap-2 mb-10 text-sm text-gray-500 hover:text-gray-300 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to home
            </Link>
            <AuthForm mode="signup" />
        </main>
    );
}
