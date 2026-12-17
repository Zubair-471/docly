import os from "node:os";
import type { NextConfig } from "next";

function getLocalDevHostnames(): string[] {
  const hosts = new Set<string>(["localhost", "127.0.0.1"]);
  try {
    const interfaces = os.networkInterfaces();
    for (const entries of Object.values(interfaces)) {
      if (!entries) continue;
      for (const entry of entries) {
        if (entry.family === "IPv4" && !entry.internal && entry.address) {
          hosts.add(entry.address);
        }
      }
    }
  } catch {
    // Ignore network interface enumeration failures in restricted sandboxes.
  }
  return Array.from(hosts);
}

const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "")
  .trim()
  .replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  ...(basePath ? { basePath } : {}),
  images: {
    unoptimized: true,
  },
  allowedDevOrigins: getLocalDevHostnames(),
};

export default nextConfig;
