// @ts-check
const output = require('./src/__generated__/amplify_outputs.json');

/** @type {import('next').NextConfig} */
const nextConfig = {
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
    return [
      {
        source: '/signup/campaign/pl-annual-trial',
        destination: '/campaign/annual-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/pl-monthly-trial',
        destination: '/campaign/monthly-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/mastery-monthly-trial',
        destination: '/campaign/monthly-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/aa-trial',
        destination: '/campaign/annual-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/all-access-annual',
        destination: '/campaign/annual',
        permanent: false
      },
      {
        source: '/signup/campaign/mastery-monthly',
        destination: '/campaign/monthly',
        permanent: false
      },
      {
        source: '/signup/campaign/fb-mastery-monthly-trial',
        destination: '/campaign/monthly-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/mm-trial-4',
        destination: '/campaign/monthly-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/courses',
        destination: '/campaign/monthly-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/fb-mastery-monthly',
        destination: '/campaign/monthly',
        permanent: false
      },
      {
        source: '/signup/campaign/aa-trial-9',
        destination: '/campaign/annual-trial',
        permanent: false
      },
      {
        source: '/signup/campaign/mastery-monthly-10',
        destination: '/campaign/monthly',
        permanent: false
      },
      {
        source: '/signup/campaign/:slug*',
        destination: '/campaign/:slug*',
        permanent: false
      },
      {
        source: '/live/:slug*',
        destination: '/signup/events/:slug*',
        permanent: false
      },
      {
        source: '/login',
        destination: '/sign-in',
        permanent: false
      },
      {
        source: '/signup',
        destination: '/sign-up',
        permanent: false
      },
      {
        source: '/sign-up',
        destination: 'https://www.growthday.com/',
        permanent: false,
        missing: [
          {
            type: 'query',
            key: 'forced',
            value: 'true'
          }
        ]
      },
      {
        source: '/challenges/available',
        destination: '/learn/challenges/active',
        permanent: false
      },
      {
        source: '/challenges/completed',
        destination: '/learn/challenges/completed',
        permanent: false
      },
      {
        source: '/challenges/view/:slug*',
        destination: '/learn/challenges/:slug*',
        permanent: false
      },
      {
        source: '/learn/dashboard/courses',
        destination: '/learn/courses',
        permanent: false
      },
      {
        source: '/learn/courses/continue',
        destination: '/learn/continue',
        permanent: false
      },
      {
        source: '/learn/course/:slug*',
        destination: '/learn/courses/:slug*',
        permanent: false
      },
      {
        source: '/learn/event/:slug*',
        destination: '/learn/replays/:slug*',
        permanent: false
      },
      {
        source: '/dailyfire',
        destination: `/?share=DAILYFIRE&dt=:dt&tz=:tz`,
        permanent: false,
        has: [
          {
            type: 'query',
            key: 'dt',
            value: '(?<dt>.*)'
          },
          {
            type: 'query',
            key: 'tz',
            value: '(?<tz>.*)'
          }
        ]
      },
      {
        source: '/dailyfire',
        destination: `/?share=DAILYFIRE&dt=:dt`,
        permanent: false,
        has: [
          {
            type: 'query',
            key: 'dt',
            value: '(?<dt>.*)'
          }
        ]
      },
      {
        source: '/dailyfire',
        destination: `/?share=DAILYFIRE&tz=:tz`,
        permanent: false,
        has: [
          {
            type: 'query',
            key: 'tz',
            value: '(?<tz>.*)'
          }
        ]
      },
      {
        source: '/dailyfire',
        destination: `/?share=DAILYFIRE`,
        permanent: false
      },
      {
        source: '/featured',
        destination: `/?share=FEATURED_VIDEO&dt=:dt&tz=:tz`,
        permanent: false,
        has: [
          {
            type: 'query',
            key: 'dt',
            value: '(?<dt>.*)'
          },
          {
            type: 'query',
            key: 'tz',
            value: '(?<tz>.*)'
          }
        ]
      },
      {
        source: '/featured',
        destination: `/?share=FEATURED_VIDEO&dt=:dt`,
        permanent: false,
        has: [
          {
            type: 'query',
            key: 'dt',
            value: '(?<dt>.*)'
          }
        ]
      },
      {
        source: '/featured',
        destination: `/?share=FEATURED_VIDEO&tz=:tz`,
        permanent: false,
        has: [
          {
            type: 'query',
            key: 'tz',
            value: '(?<tz>.*)'
          }
        ]
      },
      {
        source: '/featured',
        destination: `/?share=FEATURED_VIDEO`,
        permanent: false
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
