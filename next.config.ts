import type { NextConfig } from "next";

// GitHub Pages serves the site at /<repo-name>. Override with NEXT_PUBLIC_BASE_PATH="" for local root hosting.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (process.env.NODE_ENV === "production" ? "/ITPA2027-Tet" : "");

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
