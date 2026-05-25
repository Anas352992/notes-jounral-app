import withPWA from "@ducanh2912/next-pwa";

const nextConfig = {
  reactCompiler: true,
  turbopack: {},
};

export default withPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
})(nextConfig);
