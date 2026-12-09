import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  trailingSlash: false,
  serverExternalPackages: ['sharp', 'libsql'],
}

export default withPayload(nextConfig)
