import Link from 'next/link';
import { Button } from '@/components/ui/Button';

const plans = [
    {
        name: 'Free',
        price: '$0',
        period: 'forever',
        description: 'Perfect for open-source projects and individual developers.',
        features: [
            '5 repositories / month',
            'Markdown export',
            'Community support',
            '7-day doc history',
        ],
        cta: 'Get Started',
        href: '/signup',
        popular: false,
        variant: 'outline' as const,
    },
    {
        name: 'Pro',
        price: '$19',
        period: 'per month',
        description: 'For teams that need unlimited docs and collaboration tools.',
        features: [
            'Unlimited repositories',
            'Markdown, HTML & PDF export',
            'Priority support',
            'Unlimited doc history',
            'Team sharing links',
            'CI/CD webhooks',
        ],
        cta: 'Start Free Trial',
        href: '/signup',
        popular: true,
        variant: 'primary' as const,
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        period: 'contact us',
        description: 'For large organizations with advanced security and SLA needs.',
        features: [
            'Everything in Pro',
            'SSO & SAML',
            'Dedicated infrastructure',
            'Custom integrations',
            'SLA guarantee',
            'Onboarding support',
        ],
        cta: 'Contact Sales',
        href: 'mailto:sales@gitdocai.com',
        popular: false,
        variant: 'outline' as const,
    },
];

export default function Pricing() {
    return (
        <section id="pricing" className="py-24 sm:py-32 relative">
            {/* background glow */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-700/10 rounded-full blur-3xl" />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Section header */}
                <div className="text-center mb-16">
                    <p className="text-brand-400 font-semibold text-sm uppercase tracking-widest mb-3">Pricing</p>
                    <h2 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4">
                        Simple, <span className="gradient-text">transparent pricing</span>
                    </h2>
                    <p className="max-w-xl mx-auto text-gray-400 text-lg">
                        Start free. Upgrade when you need more. No hidden fees.
                    </p>
                </div>

                {/* Plans */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                    {plans.map((plan) => (
                        <div
                            key={plan.name}
                            className={`relative card flex flex-col transition-all duration-300 hover:-translate-y-1 ${plan.popular
                                    ? 'border-brand-500/60 shadow-xl shadow-brand-900/30 ring-1 ring-brand-500/30'
                                    : 'hover:border-brand-700/40'
                                }`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-brand-600 text-white shadow-md">
                                        Most Popular
                                    </span>
                                </div>
                            )}

                            <div className="mb-6">
                                <p className="text-sm font-medium text-gray-400 mb-1">{plan.name}</p>
                                <div className="flex items-baseline gap-1">
                                    <span className="text-4xl font-extrabold text-white">{plan.price}</span>
                                    <span className="text-gray-500 text-sm">/ {plan.period}</span>
                                </div>
                                <p className="mt-2 text-sm text-gray-400 leading-relaxed">{plan.description}</p>
                            </div>

                            <ul className="space-y-3 mb-8 flex-1">
                                {plan.features.map((feature) => (
                                    <li key={feature} className="flex items-start gap-2.5 text-sm text-gray-300">
                                        <svg className="w-4 h-4 mt-0.5 text-brand-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                                        </svg>
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <Link href={plan.href}>
                                <Button variant={plan.variant} className="w-full">
                                    {plan.cta}
                                </Button>
                            </Link>
                        </div>
                    ))}
                </div>

                <p className="text-center text-xs text-gray-600 mt-10">
                    All plans include a 14-day free trial. No credit card required.
                </p>
            </div>
        </section>
    );
}
