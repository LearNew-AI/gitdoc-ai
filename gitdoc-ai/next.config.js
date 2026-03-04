/** @type {import('next').NextConfig} */
const nextConfig = {
    // Vercel-compatible — no changes needed for deployment
    images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'avatars.githubusercontent.com' },
            { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
        ],
    },
};

module.exports = nextConfig;
