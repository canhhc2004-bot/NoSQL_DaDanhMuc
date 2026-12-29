/** @type {import('next').NextConfig} */
const isCloudflareExport = process.env.CF_STATIC_EXPORT === '1';

const nextConfig = {
  ...(isCloudflareExport ? { output: 'export' } : {}),
  optimizeFonts: false,
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
};

export default nextConfig;
