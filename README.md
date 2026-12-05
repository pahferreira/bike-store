# Spoke & Chain

A small online shop selling complete bikes, split into a **Shell** and two **Remotes** (the **Catalog** and the **Cart**). Each Remote is owned by a separate (imaginary) team and deployed to [Zephyr Cloud](https://zephyr-cloud.io) on its own. Each Remote team ships, Promotes and Rolls back without the Shell being rebuilt.

## Architecture

![Architecture: the Shell frames the page; the Catalog and Cart fill its slots, each loaded from its production Environment on Zephyr](docs/diagrams/architecture.png)

- **Shell** (`apps/shell`): the frame of the store. It owns layout, routing (`/`, `/checkout`, `/status`), design tokens as CSS variables, and the Build Info footer. It knows the Remotes only by their exposed module names.
- **Catalog** (`apps/catalog`): the Bikes. It exposes `./Catalog` and `./buildInfo`.
- **Cart** (`apps/cart`): the Cart widget in the header and Checkout. It exposes `./CartWidget`, `./Checkout` and `./buildInfo`. It is the only owner of Cart state (persisted to `localStorage`).
- **Contracts** (`packages/contracts`): the only thing the Remotes share, the `spoke:add-to-cart` event name and its `BikeSnapshot` payload type. Each Remote bundles it at build time. It is deliberately **not** a federated module ([ADR-0001](docs/adr/0001-cart-owns-state-remotes-talk-through-events.md)).
- `react` and `react-dom` are shared as Module Federation singletons, so the store runs one React.

The Remotes never import each other. The Catalog fires a `spoke:add-to-cart` event on `window` and the Cart listens for it:

![Add to Cart: the Catalog dispatches spoke:add-to-cart with a Bike Snapshot; the Cart validates it, updates its Cart Lines and saves them to localStorage](docs/diagrams/add-to-cart.png)

Stack: Bun workspaces, Rsbuild, `@module-federation/rsbuild-plugin`, `zephyr-rsbuild-plugin`, React 19, React Router, CSS Modules, Playwright.

## Run locally

Prerequisites: [Bun](https://bun.sh) 1.4+.

```sh
bun install
bun run dev
```

`bun run dev` starts all three apps with Zephyr disabled (`ZE_DISABLED=true`), so no Zephyr account is needed:

| App     | URL                   |
| ------- | --------------------- |
| Shell   | http://localhost:3000 |
| Catalog | http://localhost:3001 |
| Cart    | http://localhost:3002 |

Open http://localhost:3000. Each Remote also runs standalone on its own port.

Other commands:

```sh
bun run typecheck                    # typecheck every workspace
bunx playwright install chromium     # once, before the first e2e run
bun run test:e2e                     # e2e against local dev (starts the servers itself)
BASE_URL=https://<prod-url> bun run test:e2e   # the same suite against a deployed store
```

## How the Shell finds its Remotes

![Remote resolution: a fixed localhost URL locally, the production Environment on Zephyr](docs/diagrams/remote-resolution.png)

The Shell declares its Remotes twice, once for each environment it runs in:

1. **Locally**, `apps/shell/rsbuild.config.ts` points Module Federation at the dev servers:

   ```ts
   remotes: {
     catalog: 'catalog@http://localhost:3001/mf-manifest.json',
     cart: 'cart@http://localhost:3002/mf-manifest.json',
   }
   ```

2. **On Zephyr**, `apps/shell/package.json` maps the same keys to Zephyr applications and an Environment:

   ```json
   "zephyr:dependencies": {
     "catalog": "zephyr:catalog@production",
     "cart": "zephyr:cart@production"
   }
   ```

   When the Shell is built with Zephyr enabled, `zephyr-rsbuild-plugin` replaces the local URLs with whichever Catalog and Cart versions the `production` Environment points to. When that Environment moves later, the deployed Shell follows it without a rebuild. The keys in both places must match.

The Shell follows `@production` rather than `@latest` on purpose: a deploy is not live until someone Promotes it ([ADR-0002](docs/adr/0002-shell-follows-production-environment.md)).

The `/status` page shows, for each Remote, its version, commit and build time, plus the manifest URL the Shell actually loaded it from and when. It is the quickest way to check which version the live store is running.

## Deploy, Promote, Rollback

Shipping a Remote takes two steps:

1. **Deploy**: build the app with Zephyr enabled. That uploads it as a new version, with its own preview URL. Shoppers don't see it yet.

   ```sh
   bun run deploy:catalog   # or deploy:cart, deploy:shell, or deploy (all three, Remotes first)
   ```

   This needs a logged-in Zephyr session (the first build opens a browser to log in) or `ZE_CI_TOKEN` set. Pushes to `main` also deploy changed apps from CI (see [CI deploys](#ci-deploys)).

2. **Promote**: in the Zephyr dashboard, point the Remote's `production` Environment at the new version. The live Shell loads it on the next page load. No Shell deploy is needed.

**Rollback** moves `production` back to the version it pointed to before. The dashboard's Rollback only goes back one deploy. To go further back, Promote the older version explicitly.

![Promote and Rollback: the production pointer moves between deployed Catalog versions while the Shell build stays the same](docs/diagrams/promote-rollback.png)

To see the change, bump the Remote's `version` in its `package.json` before deploying. The Build Info footer and `/status` then show the new version once it is Promoted.

The Shell itself is deployed the same way. Its first deploy needs each Remote to already have a `production` Environment.

## When a Remote fails

The Shell mounts each Remote behind its own error boundary, which catches both a failed load and a render error:

- **Catalog fails:** the Catalog area shows a "Catalog unavailable" panel with a **Retry** button. If the Catalog failed to load, Retry loads it again in place. If it loaded and then threw while rendering, the broken module is already in the page, so Retry reloads the page to pick up whatever version the Catalog's Environment now points to.
- **Cart fails:** the Cart widget disappears from the header; browsing the Catalog keeps working.
- **Checkout fails:** the Checkout lives in the Cart Remote, so when the Cart fails `/checkout` shows a "Checkout unavailable" panel with a **Retry** button.

Locally, stop the Catalog or Cart dev server (`bun run dev` starts all three) to see this. Start it again and press **Retry** to bring the Catalog back. `e2e/resilience.spec.ts` covers these cases.

### Breaking a Remote on purpose

Building the Catalog with `CATALOG_BROKEN=true` produces a Catalog that throws as soon as it renders. Nothing else changes, so it is a normal, deployable version.

- **Locally:** `bun run --cwd apps/catalog dev:broken` serves the broken Catalog on port 3011 (the e2e suite uses it). To see it in the Shell, stop the normal Catalog dev server and run `CATALOG_BROKEN=true bun run --cwd apps/catalog dev` instead. The e2e ports live in `e2e/devServers.ts`.
- **On Zephyr:**
  1. Make sure the deployed Shell already has the error boundaries (deployed from this change or later).
  2. Run `bun run deploy:catalog:broken` with Zephyr credentials (a logged-in Zephyr session, or `ZE_CI_TOKEN` set). It uploads the broken Catalog as a new version, without Promoting it.
  3. Promote that version to `production` in the Zephyr dashboard. The store now shows "Catalog unavailable" while the header, Cart and footer keep working.
  4. Roll back `production` to the previous Catalog version to recover, then press **Retry**: it reloads the page, which picks up the rolled-back version.

CI never sets `CATALOG_BROKEN`, so pushes to `main` always deploy a working Catalog.

## CI deploys

`.github/workflows/deploy.yml` runs on every push to `main`. It builds only the apps whose files changed and uploads each one to Zephyr as a new version. A change under `packages/`, `bun.lock`, the root `package.json` or the deploy workflows rebuilds all three. The Remotes deploy before the Shell as a precaution; the Shell resolves each Remote's `production` Environment, which CI never changes. Run the workflow by hand from `main` (**Actions → Deploy to Zephyr → Run workflow**) to deploy every app; a manual run on any other branch does nothing.

CI does not Promote. A new Remote version reaches shoppers only after you Promote it to `production` in the Zephyr dashboard (see ADR-0002).

The Shell's first CI build needs each Remote to already have a `production` Environment, so Promote every Remote at least once before the Shell deploys from CI.

### One-time setup

1. **Create a CI token.** In Zephyr Cloud, go to **Settings → Tokens → CI Tokens** and generate a token. It is shown only once.
2. **Add it as a repository secret.** In GitHub, go to **Settings → Secrets and variables → Actions → New repository secret**. Name it `ZEPHYR_CI_TOKEN`. The workflow exposes it to the build as `ZE_CI_TOKEN`.
3. **Link your GitHub account in Zephyr.** Open the **Git Providers** page in Zephyr Cloud and connect GitHub. Zephyr attributes each deploy to whoever triggered the run, so everyone who pushes to `main` needs a linked account. Bot runs, such as Dependabot, are attributed to the person who created the token.

Only `ZE_CI_TOKEN` should be set. A leftover `ZE_SECRET_TOKEN` takes precedence over it and silently overrides it. `ZE_FAIL_BUILD=true` is set, so an auth or upload error fails the job instead of only being logged.

## Further reading

- [GLOSSARY.md](GLOSSARY.md): the domain language (Bike, Cart Line, Remote, Environment, Promote, Rollback, Build Info…).
- [ADR-0001](docs/adr/0001-cart-owns-state-remotes-talk-through-events.md): the Cart owns cart state; Remotes talk only through an event contract.
- [ADR-0002](docs/adr/0002-shell-follows-production-environment.md): the Shell follows each Remote's `production` Environment, not `@latest`.
