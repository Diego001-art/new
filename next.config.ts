import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  trailingSlash: false,
  serverExternalPackages: ['sharp', 'libsql', 'nodemailer'],
  experimental: { globalNotFound: true },
}

export default withPayload(nextConfig)
