# The Shell follows each Remote's `production` Environment, not `@latest`

The Shell resolves the Catalog and Cart through Zephyr's `zephyr:dependencies` with the `@production` selector. Shipping a Remote is therefore two steps, deploy then Promote, and a Rollback is just moving the Environment back. Zephyr documents that a deployed host picks up a moved Environment without being rebuilt; that behaviour is not clearly documented for `@latest`.

## Considered Options

- **`@latest`.** Every deploy goes live instantly. No promotion gate, and propagation without a Shell rebuild was not confirmed in the docs.
- **`@production` Environment (chosen).** A deliberate Promote step, Rollback for free, and a documented no-rebuild update path.

## Consequences

- A deployed Remote is not live until promoted; forgetting to Promote looks like "my deploy didn't work".
- Zephyr's dashboard Rollback only returns to the immediately previous deploy; for anything older, Promote that version explicitly.
