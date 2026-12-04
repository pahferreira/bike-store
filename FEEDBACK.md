# Zephyr friction log

Timestamped notes from building Spoke & Chain on Zephyr: snags, surprises and good moments, written as they happen.
Times are local (UTC-3).

---

### 2026-12-04 13:05 · Spike: Bun + Rsbuild + Module Federation, Bun kept

- `bun install` with workspaces (`apps/*`) worked first try. `bun run --filter './apps/*' dev` starts the Shell (3000) and the Catalog (3001) in parallel from one root command, with prefixed logs. No pnpm fallback needed.
- Versions used: `@rsbuild/core` 2.3.8, `@rsbuild/plugin-react` 2.1.1, `@module-federation/rsbuild-plugin` 2.9.6, `zephyr-rsbuild-plugin` 1.9.0, React 19.3. All declare Rsbuild 2 support in their peer ranges.
- Zephyr deploy is **not yet verified** on Bun. It needs a human login, so the spike's last step (one Zephyr deploy) is pending. See the next entries.

### 2026-12-04 13:06 · Docs: no Rsbuild monorepo tutorial found, used the example in the repo

- I couldn't find the "Rsbuild monorepo" tutorial in the docs. The `create-mf-app` tutorial uses Rspack/Webpack.
- The best reference was `examples/mf-react-rsbuild` in the `zephyr-packages` repo. Its provider config says `filename: 'remoteEntry.js'` and `output.assetPrefix: 'auto'`, both commented "Without this line it won't work". The Rsbuild docs page doesn't mention either. **Snag**: those two lines belong in the docs.
- The docs pages I fetched don't explain `zephyr:dependencies`. The syntax is in `/features/remote-dependencies`: the key is the MF remote name, and the value is `[zephyr:]app[.project.org]@selector`. The selector resolves to an environment first, then a tag, then a version. **Nice surprise**: that page says plainly that an environment selector keeps "URL identity", so a deployed host follows a moved environment without a rebuild. This is the behaviour ADR-0002 relies on.

### 2026-12-04 13:08 · Onboarding: wired the plugin by hand, did not run `with-zephyr`

- `bunx with-zephyr` is a codemod that may prompt. The agent setting this up couldn't answer prompts, so `withZephyr()` was added by hand to both `rsbuild.config.ts` files, after `pluginModuleFederation`. The human may still run `bunx with-zephyr` to compare what the codemod would have done.

### 2026-12-04 13:10 · Snag: the Zephyr plugin also runs on `rsbuild dev`

- `withZephyr()` hooks `onBeforeCreateCompiler`, which fires for `rsbuild dev` as well as `rsbuild build`. Without a login, every dev server start would try to authenticate (an interactive prompt in a TTY).
- Fix: each app's `dev` script sets `ZE_DISABLED=true`. The plugin then logs "The bundle is built. The bundle is not deployed. Zephyr is disabled (ZE_DISABLED)." and gets out of the way. `ZE_DISABLED` isn't on the Rsbuild docs page; I found it in the `zephyr-agent` source.
- `rsbuild build` without a login and without a TTY (stdin not a terminal) **does not fail**. It logs `ZE10018: Zephyr authentication is missing`, then builds `dist/` normally and doesn't deploy. **Nice**: a clear error code with a docs link, and local builds keep working.

### 2026-12-04 13:12 · Module Federation: a host can't render while a remote's manifest is unreachable

- With the Catalog down, the Shell failed to render at all: `RUNTIME-003 Failed to get manifest` from the Federation runtime, before any React code ran. This is MF runtime behaviour, not Zephyr, but it matters for the resilience slice. A Catalog outage must not blank the Shell, so it will need an MF runtime plugin (`errorLoadRemote`) or similar, not only a React error boundary.

### 2026-12-04 13:13 · Deploy ordering

- The Shell resolves `catalog@production` at build time. The Catalog must be deployed, and its `production` environment created, before the first Shell deploy. Otherwise Zephyr reports `ERR_RESOLVE_REMOTES`, which lists exactly these causes. (Not yet seen live, only read in the `zephyr-agent` error table.) The root `bun run deploy` builds the Catalog, then the Shell, one after the other, for that reason.

### 2026-12-04 13:35 · First Catalog deploy from Bun: works

- `bun run deploy:catalog` logged in through the browser and deployed `catalog.bike-store.pahferreira#2` to the edge in about 2.2 s, with a preview URL. **Spike outcome: Bun is kept**, since Bun + Rsbuild 2.3.8 + Module Federation + Zephyr deploy work end to end.
- **Snag**: the build logs `{ id: '005', message: 'Missing filename in Module Federation configuration. Since the filename in React Native is the actual JS bundle…' }` even though `filename: 'remoteEntry.js'` is set. It mentions React Native in a web build. Looks like a false warning, and it adds noise to every deploy.
- The Catalog also gets "No zephyr:dependencies found in package.json". That's expected for a Remote with no dependencies, but it reads like a warning.

### 2026-12-04 13:37 · Creating the `production` Environment

- **Snag**: it wasn't obvious how to create an Environment. The docs (`/features/tags-environments`) give the menu path and a "New Tag" button, but don't show the Environment form or say what it needs.
- **Nice surprise**: the "Create environment" form has a Channel = `Version` option that locks the Environment to one deploy (`0.1.0-spec/2-walking-skeleton.pahferreira_dev.2`), with no tag needed. That is exactly the Promote/Rollback model ADR-0002 wants. Version strings include the branch and the user, which makes them easy to identify.

### 2026-12-04 13:39 · Shell deployed; store live on Zephyr

- `bun run deploy:shell` resolved `catalog@production` with no `ERR_RESOLVE_REMOTES`, and the Shell's Zephyr URL shows the Catalog grid.
- `BASE_URL=https://pahferreira-dev-3-shell-bike-store-pahferreira-a03ac13d9-ze.zephyrcloud.app bunx playwright test` passes against the live store (Shell deploy `#3`).
