import { defineConfig, envField } from 'astro/config';
import { default as basicSsl } from '@vitejs/plugin-basic-ssl';
import { loadEnv } from 'vite';
import node from '@astrojs/node';

import tailwindcss from '@tailwindcss/vite';

import netlify from '@astrojs/netlify';

import metaTags from 'astro-meta-tags';

const env = loadEnv('', process.cwd(), '');

let devServerHttps = true;
// const useNetlifyAdapter = env.npm_config_netlify;
const useNetlifyAdapter = false;

if (env.npm_config_netlify) {
  devServerHttps = false;
}

// https://astro.build/config
export default defineConfig({
  site: env.PUBLIC_BASE_URL !== undefined ? env.PUBLIC_BASE_URL : 'https://a2nutrition.com.au/',

  trailingSlash: 'ignore',

  env: {
    schema: {
      ALGOLIA_APP_ID: envField.string({ context: 'server', access: 'public', optional: true }),
      ALGOLIA_SEARCH_KEY: envField.string({ context: 'server', access: 'public', optional: true }),
      ALGOLIA_SEARCH_INDEX: envField.string({ context: 'server', access: 'public', optional: true }),
    },
  },

  devToolbar: {
    enabled: false,
  },

  integrations: [metaTags()],

  output: 'server',

  ...(env.NODE_ENV === 'development' && {
    vite: {
      plugins: [basicSsl(), tailwindcss()],
      server: {
        https: devServerHttps,
      },
    },
  }),

  ...(env.NODE_ENV === 'production' && {
    // server: {
    //   host: '0.0.0.0',
    //   port: 443,
    // },
    vite: {
      plugins: [tailwindcss()],
      esbuild: {},
    },
  }),

  adapter: useNetlifyAdapter
    ? netlify({
        dist: new URL('./dist/', import.meta.url),
      })
    : node({
        mode: 'standalone',
      }),
});
