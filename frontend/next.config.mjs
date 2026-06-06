/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {},
  // Silence the "inferred workspace root" turbopack warning caused by a
  // package-lock.json existing in the monorepo parent directory.
  turbopack: {
    root: '.',
  },
};

export default nextConfig;
