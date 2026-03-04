export default function Footer() {
    return (
        <footer className="border-t border-surface-border py-12 mt-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                    {/* Brand */}
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
                            <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                        </div>
                        <span className="font-bold text-sm">GitDoc AI</span>
                    </div>

                    {/* Links */}
                    <div className="flex items-center gap-6 text-sm text-gray-500">
                        <a href="#features" className="hover:text-gray-300 transition-colors">Features</a>
                        <a href="#pricing" className="hover:text-gray-300 transition-colors">Pricing</a>
                        <a href="mailto:hello@gitdocai.com" className="hover:text-gray-300 transition-colors">Contact</a>
                    </div>

                    {/* Copyright */}
                    <p className="text-xs text-gray-600">
                        &copy; {new Date().getFullYear()} GitDoc AI. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
}
