# The Cart owns cart state; Remotes talk only through an event contract

The Catalog and Cart are separately deployed Remotes owned by different teams, so we kept them from sharing any runtime code. The Catalog announces Add to Cart as a browser event carrying a Bike Snapshot; the Cart alone keeps, persists and checks out its lines. The only shared thing is `packages/contracts` (event name and payload type), which each Remote bundles at build time and which is deliberately **not** a federated singleton.

## Considered Options

- **Shared store as a Module Federation singleton.** Simpler to wire, but it couples both Remotes to one runtime module whose version they must agree on. That is exactly the cross-team lockstep Module Federation is meant to remove, and singleton version mismatches fail at runtime, not build time.
- **Event contract (chosen).** Teams agree on a payload shape, not on code. Either Remote can be redeployed alone.

## Consequences

- An Add to Cart announced before the Cart has loaded is lost. Acceptable because the Cart widget lives in the header and loads with the page.
- Changing the payload shape is a contract change: add fields compatibly, never rename or remove them in one deploy.
