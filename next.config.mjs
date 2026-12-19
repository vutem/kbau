/** @type {import('next').NextConfig} */
const isExport = process.env.STATIC_EXPORT === "1";
const nextConfig = {
  reactStrictMode: true,
  images: { formats: ["image/avif", "image/webp"], unoptimized: isExport },
  ...(isExport ? { output: "export", trailingSlash: false } : { output: "standalone" }),
};
export default nextConfig;
