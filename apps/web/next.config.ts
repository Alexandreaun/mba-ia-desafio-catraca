import type { NextConfig } from "next";

// cacheComponents is off: every page depends on the session cookie, and streaming the
// top bar behind a Suspense fallback made it appear late (and the Sair button with it).
const nextConfig: NextConfig = {};

export default nextConfig;
