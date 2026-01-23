/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['images.finncdn.no'], // For Finn.no logos/images
  },
}

module.exports = nextConfig
