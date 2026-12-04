# Spoke & Chain

A federated bike store: a Shell and two Remotes (Catalog, Cart), each deployed to Zephyr on its own.

## CI deploys

`.github/workflows/deploy.yml` runs on every push to `main`. It builds only the apps whose files changed and uploads each one to Zephyr as a new version. A change under `packages/`, `bun.lock`, the root `package.json` or the deploy workflows rebuilds all three. The Remotes deploy before the Shell as a precaution; the Shell resolves each Remote's `production` Environment, which CI never changes. Run the workflow by hand from `main` (**Actions → Deploy to Zephyr → Run workflow**) to deploy every app; a manual run on any other branch does nothing.

CI does not Promote. A new Remote version reaches shoppers only after you Promote it to `production` in the Zephyr dashboard (see ADR-0002).

The Shell's first CI build needs each Remote to already have a `production` Environment, so Promote every Remote at least once before the Shell deploys from CI.

### One-time setup

1. **Create a CI token.** In Zephyr Cloud, go to **Settings → Tokens → CI Tokens** and generate a token. It is shown only once.
2. **Add it as a repository secret.** In GitHub, go to **Settings → Secrets and variables → Actions → New repository secret**. Name it `ZEPHYR_CI_TOKEN`. The workflow exposes it to the build as `ZE_CI_TOKEN`.
3. **Link your GitHub account in Zephyr.** Open the **Git Providers** page in Zephyr Cloud and connect GitHub. Zephyr attributes each deploy to whoever triggered the run, so everyone who pushes to `main` needs a linked account. Bot runs, such as Dependabot, are attributed to the person who created the token.

Only `ZE_CI_TOKEN` should be set. A leftover `ZE_SECRET_TOKEN` takes precedence over it and silently overrides it. `ZE_FAIL_BUILD=true` is set, so an auth or upload error fails the job instead of only being logged.
