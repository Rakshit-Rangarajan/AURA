# AURA — Adaptive Universal Rendering Architecture

An independent, framework-neutral graphics engine by NeuralForge. IRIS is the first planned adopter.

## Foundation v0.1.0 (pre-release)
Konva 10.13.0 is the pinned reference, not a runtime dependency. This branch establishes the audit and test infrastructure; it does not yet implement Konva parity.

## Local development
Node 22+, Corepack/pnpm 10.11.0.
```sh
corepack enable
pnpm install
pnpm audit:inventory
pnpm typecheck
pnpm test
pnpm exec playwright install chromium
pnpm test:browser
pnpm build
```
Review and commit the generated inventory and lockfile before release. See [architecture](architecture/ADR-001.md), [parity strategy](docs/parity.md) and [Jira](https://rakshitr2000.atlassian.net/browse/AURA-1).

No mandatory paid services. CI is manually dispatched on a configured self-hosted runner. No deployment or npm publishing configured yet.
