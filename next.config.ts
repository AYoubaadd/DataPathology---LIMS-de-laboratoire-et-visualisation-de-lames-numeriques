import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'idiocy-duckling-treading.ngrok-free.dev',
    'localhost:3000',
    '127.0.0.1:3000',
  ],
};

export default nextConfig;
