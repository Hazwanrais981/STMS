/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone hanya untuk build self-host (ZCode Sites); Vercel tidak memerlukannya.
  ...(process.env.BUILD_STANDALONE === "1" ? { output: "standalone" } : {}),
  reactStrictMode: true,
  allowedDevOrigins: ["*"],
  eslint: { ignoreDuringBuilds: true },
};

export default nextConfig;
