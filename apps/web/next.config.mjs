import path from 'path';

const TRANS_VIRTUAL_MODULE_NAME = 'virtual-lingui-trans';

class LinguiTransRscResolver {
  apply(resolver) {
    const target = resolver.ensureHook('resolve');
    resolver
      .getHook('resolve')
      .tapAsync(
        'LinguiTransRscResolver',
        (request, resolveContext, callback) => {
          if (request.request === TRANS_VIRTUAL_MODULE_NAME) {
            const req = {
              ...request,
              request:
                request.context.issuerLayer === 'rsc'
                  ? // RSC Version without Context
                    path.resolve('./src/i18n/server/trans-server.tsx')
                  : // Regular version
                    '@lingui/react',
            };

            return resolver.doResolve(
              target,
              req,
              null,
              resolveContext,
              callback
            );
          }

          callback();
        }
      );
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  // disable next js image optimization and accept images as is
  images: {
    unoptimized: true,
  },
  experimental: {
    swcPlugins: [
      [
        '@lingui/swc-plugin',
        {
          runtimeModules: {
            trans: [TRANS_VIRTUAL_MODULE_NAME, 'Trans'],
          },
        },
      ],
    ],
  },

  async redirects() {
    return [
      {
        source: '/login',
        destination: '/sign-in',
        permanent: false,
      },
      {
        source: '/signup',
        destination: '/sign-up',
        permanent: false,
      },
      {
        source: '/learn/dashboard/courses',
        destination: '/learn/courses',
        permanent: false,
      },
      {
        source: '/learn/courses/continue',
        destination: '/learn/continue',
        permanent: false,
      },
      {
        source: '/learn/course/:slug*',
        destination: '/learn/courses/:slug*',
        permanent: false,
      },
      {
        source: '/learn/event/:slug*',
        destination: '/learn/replays/:slug*',
        permanent: false,
      },
    ];
  },

  webpack: (config) => {
    config.resolve.plugins.push(new LinguiTransRscResolver());
    config.module.rules.push({
      test: /\.(graphql|gql)/,
      exclude: /node_modules/,
      loader: 'graphql-tag/loader',
    });
    return config;
  },
};

export default nextConfig;
