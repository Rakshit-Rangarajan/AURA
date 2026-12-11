# Engine preview — AURA-18 through AURA-24
This is a first implementation, not a Konva-compatible release. The core now has affine geometry, scene graph lifecycle, Canvas 2D drawing, primitive path generation, text wrapping, image/sprite crops, painting, hit testing and namespaced event dispatch. Run `node tests/offline/engine.mjs` without npm install.

Validation: 22 checks executed against the same authored JS definitions in an isolated JS runtime, using mocked drawing context. Browser/real canvas, TypeScript package build and pinned Konva fixtures are not yet verified. The JS modules are intentionally in a TypeScript workspace with declaration emission enabled; strict typing of public contracts remains a follow-up.

Gaps: full reference API inventory and lockfile; exhaustive selectors/attributes, stage/layer restrictions and clone semantics; complete layer isolation and redraw scheduler; path/line/stroke/clip-aware hit testing, delegated DOM pointer events; TextPath, full font loading, sprite clock, label composition, edge-case shape behavior; gradient/pattern/shadow/compositing visual comparisons. No ticket should close solely on these smoke checks.

The reference renderer currently composites the whole scene when dirty; per-layer surfaces and advanced dirty propagation are pending. Treat all APIs as preview.
