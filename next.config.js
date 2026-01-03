/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASEPATH,

  reactStrictMode: false,
  images: {
    remotePatterns: [
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '3001', // Local backend server port
        pathname: '/**' // Local media path
      },
      {
        protocol: 'http',
        hostname: 'http://3.110.80.101',
        port: '',
        pathname: '/**'
      }
    ]
  }
}
