const backendUrl = process.env.BACKEND_URL?.replace(/\/+$/, '');

export default {
  async rewrites() {
    return backendUrl ? [
      {source: '/api/:path*', destination: `${backendUrl}/api/:path*`},
    ] : [];
  },
};
