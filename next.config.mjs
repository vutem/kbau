/** @type {import('next').NextConfig} */
const isExport = process.env.STATIC_EXPORT === "1";
const basePath = isExport ? process.env.BASE_PATH || "" : "";
const nextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"], unoptimized: isExport },
  ...(isExport ? { output: "export", trailingSlash: false, basePath, assetPrefix: basePath || undefined } : { output: "standalone" }),
};
export default nextConfig;
