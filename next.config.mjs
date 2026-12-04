/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.alias.canvas = false;
    return config;
  },
};
export default nextConfig;

import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
// The production build does not need live Cloudflare bindings; keeping them local avoids
// a remote preview-token dependency during static generation. Local development retains remote AI.
initOpenNextCloudflareForDev({ remoteBindings: process.env.NODE_ENV !== "production" });
