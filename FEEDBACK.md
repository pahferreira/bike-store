# Zephyr feedback log

Snags and surprises, logged as they happen.

## 2026-12-04: CI deploys from GitHub Actions (#8)

- **Snag: CI token docs are hard to find.** A web search for `ZE_CI_TOKEN` did not turn up the official page. The top Zephyr hit was the preview-environment action, which still documents `ZE_SECRET_TOKEN` and `ZE_SERVER_TOKEN`. Context7 has no Zephyr Cloud library. I reached the CI Tokens page only through a link on the Server Tokens page.
- **Snag: the token precedence is a trap.** Zephyr checks `ZE_SECRET_TOKEN` first, then `ZE_CI_TOKEN`, then `ZE_SERVER_TOKEN`. A personal token left in a job silently wins over the CI token. That makes sense for local overrides, but it is the reverse of what you expect while migrating to the recommended token.
- **Snag: there is no path to the "Git Providers" page.** The CI Tokens page says each person who triggers deploys must link their GitHub account on the Git Providers page, but it gives no link or menu path. The CI/CD Automation page doesn't mention it either.
- **Snag: the examples are single-app and npm only.** The GitHub Actions example is Node 24 with `npm ci` and `npm run build`. There is nothing for Bun, a monorepo with several apps, or deploying only the apps that changed. Nothing says whether Remotes have to deploy before the Shell that resolves them through `zephyr:dependencies`. Our Shell resolves `@production`, which CI never changes, so I deployed the Remotes first only as a precaution.
- **Snag: you can't test the CI auth path locally.** With `ZE_CI_TOKEN` set outside a supported CI provider, the build fails by design. The only way to check the workflow end to end is to push to `main` with the secret configured.
- **Nice: deploys are attributed to a person.** A CI token is exchanged for a short-lived token tied to whoever triggered the run, so deploys aren't tied to a shared service account and no `ZE_USER_EMAIL` is needed.
- **Nice: `ZE_FAIL_BUILD`.** One variable turns auth and upload errors into a failed job, so a deploy can't silently do nothing.
