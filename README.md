# Spoke & Chain

A federated bike store: a Shell and two Remotes (Catalog, Cart), each deployed to Zephyr on its own.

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
