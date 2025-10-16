/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  },
  serverRuntimeConfig: {
    OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY,
  },
  publicRuntimeConfig: {
    appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  },
};

module.exports = nextConfig;
