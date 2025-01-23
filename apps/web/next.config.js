// @ts-check
const output = require('./src/__generated__/amplify_outputs.json');
const redirects = require('./next-redirect');

/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: true,
  sassOptions: {
    silenceDeprecations: ['legacy-js-api']
  },
  transpilePackages: ['mui-one-time-password-input'],
  output: 'standalone',
  reactStrictMode: false,
  // disable next js image optimization and accept images as is
  images: {
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: `${output.storage.bucket_name}.s3.amazonaws.com`,
        port: ''
      },
      {
        protocol: 'https',
        hostname: `${output.storage.bucket_name}.s3-accelerate.amazonaws.com`,
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'd175kkmsn0biey.cloudfront.net',
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'd8q7dn1wreqc4.cloudfront.net',
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'd2e4f6qtfbb8d8.cloudfront.net',
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'cdn.growthday.com',
        port: ''
      },
      {
        protocol: 'https',
        hostname: 'embed-ssl.wistia.com',
        port: ''
      }
    ]
  },
  async redirects() {
    return redirects;
  },
  async headers() {
    return [
      {
        source: '/.well-known/apple-app-site-association',
        headers: [{ key: 'content-type', value: 'application/json' }]
      }
    ];
  },
  experimental: {
    instrumentationHook: true,
    swcPlugins: [['@lingui/swc-plugin', {}]],
    turbo: {
      resolveAlias: {
        'next/server.js': 'next/server',
        'next/navigation.js': 'next/navigation',
        'next/headers.js': 'next/headers'
      },
      rules: {
        '**/locales/*.json': {
          loaders: ['@lingui/loader']
        },
        '*.graphql': {
          loaders: ['graphql-tag/loader']
        },
        '*.gql': {
          loaders: ['graphql-tag/loader']
        }
      }
    }
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Reference: https://github.com/open-telemetry/opentelemetry-js/issues/4173#issuecomment-1822938936
      config.ignoreWarnings = [{ module: /opentelemetry/ }];
    }
    config.module.rules.push({
      test: /\.(graphql|gql)/,
      exclude: /node_modules/,
      loader: 'graphql-tag/loader'
    });
    config.module.rules.push({
      test: /locales\/.*\.json$/,
      exclude: /node_modules/,
      loader: '@lingui/loader'
    });
    return config;
  }
};

module.exports = nextConfig;
