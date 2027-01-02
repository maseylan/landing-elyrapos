import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  turbopack: {
    root: process.cwd(),
  },
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    // Harus sama dengan ukuran berkas di bucket R2 elyrapos-cdn
    imageSizes: [160, 320],
    deviceSizes: [640, 1080, 1920],
  },
};

export default nextConfig;
