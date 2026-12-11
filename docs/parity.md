# Konva parity audit — AURA-15 / AURA-17

Reference: Konva 10.13.0 (https://www.npmjs.com/package/konva/v/10.13.0); public API: https://konvajs.org/api/Konva.html ; docs: https://konvajs.org/docs/

Run pnpm install, then pnpm audit:inventory. The generator checks the installed package version and hashes the declaration inputs, then enumerates top-level declarations, members and configuration fields from lib .d.ts files. The output is a *candidate* inventory, not a verified public API list: internal modules, overloads, aliases, inherited members and runtime-defined APIs require reconciliation. Review public docs, event names, defaults, filters, custom drawing hooks, framework packages and headless/worker behavior separately. Pin reference tarball integrity in the lockfile and verify it when installing.

Every public entry must have a unique ID, reference evidence, owner, behavior fixture and verified result. A candidate can be excluded only with documented rationale. Do not mark any row verified from name matching or code coverage alone.

## Test policy
Use identical deterministic inputs, fixed dimensions, browser, DPR, fonts and asset bytes. Match event traces exactly; compare raster channels using an explicitly selected tolerance and maximum differing-pixel fraction. Use a separate perceptual metric for text/antialiasing only when justified. Collect warm-up and repeated frame samples, p50/p95, device/browser, memory and scene complexity. No speed claims until raw evidence exists. Browser support and headless/worker coverage are separate gates.

The current harness supplies pixel comparison, latency percentile helpers and test fixtures. AURA renderer adapters and true cross-engine execution are pending AURA-18–20. All inventory rows remain unverified.
