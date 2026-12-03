import type { NextConfig } from "next";

const devOrigins = (process.env.DEV_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  images: { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }] },
  experimental: { useTypeScriptCli: false, agentUpgrade: "security" },
  allowedDevOrigins: ["localhost", "127.0.0.1", ...devOrigins],
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/pages/cloud-grid.html", destination: "/cloud-grid", permanent: true },
      { source: "/pages/list.html", destination: "/list", permanent: true },
      { source: "/pages/small-grid.html", destination: "/small-grid", permanent: true },
    ];
  },
};

export default nextConfig;
