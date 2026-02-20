import path from "path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    appDir: true,
  },
  images: {
    remotePatterns: [
      // Extend this with your actual asset domains if needed
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
  webpack: (config) => {
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      // Route all react-router-dom imports to a lightweight Next.js-based shim
      "react-router-dom": path.resolve(__dirname, "./src/react-router-dom.tsx"),
    };
    return config;
  },
};

export default nextConfig;

