# AURA-30–34: Runtime, adapters, bridge and Studio preview
The engine is still pre-release. Run dependency-free tests with Node 22: `node tests/offline/runtime-adapters.mjs`.

## Runtime
Worker messages contain id and type. Send init (viewport, optional transferred OffscreenCanvas), document (serialized AURA JSON), resize, render, dispose. Each receives {id,ok,error?}; render includes drawn. See examples/worker.mjs. Node adapters inject a compatible canvas factory; no Node native dependency is bundled. encode requires toBuffer. Actual native encoders and worker transfer integration need tests.

## Framework adapters
Vanilla mountCanvas(canvas, options) returns update/render/schedule/dispose. Pass a Stage and explicit viewport; external mutations require schedule/render. Pointer events use canvas-to-viewport coordinate conversion and drag controller. React createReactAdapter(React) returns a forwardRef canvas component; Vue createVueAdapter(Vue) returns a component; Angular createAngularDirective(core) returns a standalone runtime directive prototype (JIT only, AOT packaging pending); Svelte auraAction is a standard action. Pass framework runtime imports in your app. Lifecycle mocks and factory shapes tested, not actual framework mounts. Dedicated peer-dependency packaging, strong types and SSR/hydration fixtures are pending.

## Migration
importKonva(json, {strict,resolveAsset}) maps a limited class and attribute catalog into a Stage and returns path-specific warnings. strict rejects unresolved features; serialized event handlers are not assumed recoverable. exportKonva returns JSON and warnings. Not a drop-in Konva API replacement. prepareIrisPilot implements opt-in feature flag and fallback/rollback at the adapter boundary only; IRIS repo not changed. Real documents, asset restoration, event/constructor parity and IRIS integration remain to verify.

## Studio
From repository root run `python3 -m http.server 4173`, then visit http://localhost:4173/apps/studio/. Add/select/drag/nudge shapes, edit fill and position, serialize and restore document. Keyboard controls have labels and visible focus. Static browser preview uses source modules directly; no deployment. Browser usability, full inspector and generated API reference are pending.

## Evidence
14 new offline checks passed executing authored JS definitions with mock canvas and framework factory doubles. Real React/Angular/Vue/Svelte mounts, actual OffscreenCanvas and Node encoders, browser Studio checks, package build and pinned Konva parity not verified. Do not close stories or merge based on mock checks alone.
