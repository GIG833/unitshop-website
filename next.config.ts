import type { NextConfig } from "next";

// Opt-in for a Node.js/VPS deployment. Vercel keeps using its normal build.
// Set UNITSHOP_SELF_HOSTED=1 only in the trusted self-hosted build environment.
const nextConfig: NextConfig =
  process.env.UNITSHOP_SELF_HOSTED === "1"
    ? { output: "standalone" }
    : {};

export default nextConfig;
