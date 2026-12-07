/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  allowedDevOrigins: ["*"],
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
