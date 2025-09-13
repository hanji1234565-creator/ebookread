import type { NextConfig } from "next";

// Optionally allow cross-origin dev requests from LAN or other devices.
// Set environment variable ALLOWED_DEV_ORIGINS to a comma-separated list of origins
// e.g. ALLOWED_DEV_ORIGINS="http://192.168.56.1:3000,http://localhost:3001"
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  /* other config options here */
  ...(allowedDevOrigins.length ? { allowedDevOrigins } : {}),
  experimental: {
    // Ensure Turbopack transpiles ESM packages that ship untranspiled code
    // See Next.js 15 docs for 'transpilePackages'
    // @ts-ignore - type may vary between Next versions
    turbo: {
      resolveAlias: {},
    },
  },
  // Transpile react-pdf and pdfjs-dist if needed by Turbopack
  // This is supported via 'transpilePackages' in Next.js 15
  // @ts-ignore
  transpilePackages: ["react-pdf", "pdfjs-dist"],
};

export default nextConfig;
