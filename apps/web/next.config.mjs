/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // disable next js image optimization and accept images as is
  images: {
    unoptimized: true
  }
};

export default nextConfig;
