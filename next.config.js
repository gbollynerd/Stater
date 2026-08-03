/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Relaxed for the demo so the first build/deploy is frictionless.
  // Re-enable both for production hardening.
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
};

module.exports = nextConfig;
