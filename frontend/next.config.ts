import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // バックエンドAPIへのリクエストをプロキシする設定
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://backend:8000/api/:path*',
      },
    ]
  },
  webpack: (config, { dev }) => {
    if (dev) {
      config.watchOptions = {
        poll: 1000,
        aggregateTimeout: 200,
      }
    }
    return config
  },
}

export default nextConfig
