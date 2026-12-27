import { availableParallelism } from 'node:os'
import { sentryVitePlugin } from '@sentry/vite-plugin'
import pandacss from '@pandacss/vite'
import { fileURLToPath } from 'node:url'
import { type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { simVersion } from '../../packages/simulation/sim-version.ts'
import { pwa } from './pwa/plugin.ts'

/* The entry fetches the Solver only once its modules have run, and waits for it before the
   first paint. Preload it from the page so it downloads alongside the scripts. */
const preloadSolver = (): Plugin => ({
  name: 'preload-solver',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(_html, { bundle }) {
      const solver = Object.keys(bundle ?? {}).find((file) => /\/solver-[\w-]+\.wasm$/.test(file))
      if (solver === undefined) throw new Error('The build emitted no solver.wasm to preload.')
      return [
        {
          tag: 'link',
          attrs: {
            rel: 'preload',
            href: `/${solver}`,
            as: 'fetch',
            type: 'application/wasm',
            crossorigin: true,
          },
          injectTo: 'head',
        },
      ]
    },
  },
})

/* The splash paints once the page's entry and everything it imports statically have downloaded,
   so none of that may hold the catalog, the game's packages, or PostHog. This runs after the
   files are written, because the PWA plugin hides the error of a build that stops before that. */
const checkSplash = (): Plugin => ({
  name: 'check-splash',
  apply: 'build',
  writeBundle(_options, bundle) {
    const splash = new Set(
      Object.values(bundle)
        .filter((file) => file.type === 'chunk' && file.facadeModuleId?.endsWith('/index.html'))
        .map((file) => file.fileName),
    )
    for (const name of splash) {
      const chunk = bundle[name]
      if (chunk?.type !== 'chunk') continue
      const late = chunk.moduleIds.find((id) => AFTER_SPLASH.some((group) => group.test(id)))
      if (late !== undefined) this.error(`The splash would wait for ${name}, which holds ${late}.`)
      for (const imported of chunk.imports) splash.add(imported)
    }
  },
})

/* Only the game needs these packages, so they stay out of the chunk the splash waits for.
   Pixi is in neither: it belongs to the board's page. */
const GAME_VENDOR =
  /\/node_modules\/(?:@typeonce|lucide|simple-icons|earcut|colord|eventemitter3|tiny-lru|ismobilejs)\//
const PIXI = /\/node_modules\/pixi\.js\//
/* Analytics imports PostHog lazily, so it gets a chunk of its own. */
const POSTHOG = /\/node_modules\/posthog-js\//
const CATALOG = /\/packages\/(?:simulation\/src\/catalog\/|ui\/src\/i18n\/catalog\/en\.ts)/
const AFTER_SPLASH = [GAME_VENDOR, PIXI, POSTHOG, CATALOG]

const authToken = process.env.SENTRY_AUTH_TOKEN
const release = process.env.VITE_SENTRY_RELEASE

export default defineConfig({
  build: {
    sourcemap: authToken ? 'hidden' : false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor',
              test: (id) =>
                /\/node_modules\/(?!\.pnpm\/)/.test(id) &&
                !GAME_VENDOR.test(id) &&
                !PIXI.test(id) &&
                !POSTHOG.test(id),
              priority: 20,
            },
            { name: 'game-vendor', test: GAME_VENDOR },
            { name: 'catalog', test: CATALOG },
            { name: 'copy', test: /\/apps\/web\/src\/(?:game\/copy|i18n\/en)\// },
            /* The splash and the routes need these before any game chunk loads. */
            { name: 'splash-words', test: /\/apps\/web\/src\/i18n\/splash\// },
            {
              name: 'splash-simulation',
              test: /\/packages\/simulation\/src\/(?:(?:generated\/)?sandbox-ids|version)\.ts/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
  plugins: [
    pandacss({ codegen: false }),
    simVersion(),
    preloadSolver(),
    checkSplash(),
    pwa(),
    authToken
      ? sentryVitePlugin({
          authToken,
          ...(release ? { release: { name: release } } : {}),
          sourcemaps: {
            assets: ['./dist/ssr/**', './dist/client/**'],
            filesToDeleteAfterUpload: ['./dist/client/**/*.map'],
          },
        })
      : null,
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    dedupe: ['effect'],
  },
  test: {
    setupFiles: ['@quorum/simulation/host/node'],
    maxWorkers: availableParallelism(),
  },
})
