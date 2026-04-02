import type { NextConfig } from 'next';

const config: NextConfig = {
  // No 'output: export' — Vercel serves Next.js natively (headers, preview URLs, edge CDN all work)
  trailingSlash: true,
  images: { unoptimized: true },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          // Allow embedding in AzamPesa WebView (same origin is fine, cross-origin load must be allowed)
          { key: 'X-Frame-Options', value: 'ALLOWALL' },
          {
            key: 'Content-Security-Policy',
            value:
              "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:",
          },
        ],
      },
    ];
  },
};

export default config;
