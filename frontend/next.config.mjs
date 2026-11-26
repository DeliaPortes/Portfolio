/** @type {import('next').NextConfig} */
const API_URL = (process.env.API_URL || 'http://localhost:8000').replace(/\/$/, '');

const nextConfig = {
  reactStrictMode: true,
  // The browser talks to /backend/* on the same origin; Vercel forwards it to the PHP host.
  // This keeps the admin session cookie first-party (works in Safari and with strict cookie settings).
  // It is a plain proxy: no API logic lives in Next.js.
  async rewrites() {
    return [{ source: '/backend/:path*', destination: `${API_URL}/:path*` }];
  },
};
export default nextConfig;
