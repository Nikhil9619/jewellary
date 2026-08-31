/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tell webpack not to bundle native Node modules used only in API routes/server components.
  // better-sqlite3 is a native add-on and must run in Node.js (not the browser bundle).
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Mark better-sqlite3 as external so webpack leaves it for Node to resolve at runtime
      config.externals = [...(config.externals ?? []), 'better-sqlite3']
    }
    return config
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'i.pravatar.cc',
      }
    ],
  },
}

export default nextConfig
