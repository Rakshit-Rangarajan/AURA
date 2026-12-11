# AURA-25 through AURA-29 — preview APIs
Run `node tests/offline/next-five.mjs` without dependencies.

- DragController: one active drag pointer, threshold, parent-coordinate bounds, cancellation and optional drop callback. GestureTracker calculates two-pointer pan and scale; DOM binding and viewport application are still pending.
- Transformer: selection bounds, anchors, keyboard nudge, resize and rotation. Preview uses local scales/rotations; arbitrary skewed parent and exact rotated multi-selection semantics, visual handles and pointer binding remain unverified.
- Animation/Tween: injectable clock, virtual clock, easing, numeric tweens, pause, seek, reverse, reset, finish callbacks. Konva easing catalog and timing compatibility pending.
- Pixel filters: grayscale, invert, brightness, contrast, threshold, sepia, posterize and custom per-pixel callback. Revision keyed bounded LRU cache; renderer integration, remaining filters and reference fidelity pending.
- Document: versioned JSON, explicit registry for custom types and asset/function references, unsafe-key and size/depth guards, injectable raster canvas export. PNG/JPEG real encoding and visual fidelity, native image export and nested reference handling pending.

Validation: 17 new offline checks executed against authored definitions in an isolated JS runtime; raster encoding is a fake injected canvas, not an image fidelity test. Full build/CI, pinned Konva fixtures and real browser remain unverified. These are preview features, not completed Jira acceptance gates.
