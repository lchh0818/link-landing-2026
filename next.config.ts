import type { NextConfig } from 'next';

const config: NextConfig = {
  images: {
    localPatterns: [{ pathname: "/**", search: "" }, { pathname: "/images/**" }],
  },
  async redirects() {
    return [
      { source: '/main-event', destination: '/event', permanent: true },
      { source: '/events', destination: '/review', permanent: true },
      { source: '/events/:slug', destination: '/review/:slug', permanent: true },
    ];
  },
};

export default config;
