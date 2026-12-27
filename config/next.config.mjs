function getAllowedDevOrigins() {
  if (process.env.ALLOWED_DEV_ORIGINS) {
    return process.env.ALLOWED_DEV_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  }

  return ['*.tail25dce4.ts.net', 'agent-newgini.tail25dce4.ts.net']
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NODE_ENV === 'production' && { output: 'export' }),
  ...(process.env.NODE_ENV !== 'production' && {
    allowedDevOrigins: getAllowedDevOrigins(),
  }),
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
}

export default nextConfig
