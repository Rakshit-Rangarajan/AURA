export const AURA_VERSION = '0.1.0' as const;
export type RendererKind = 'canvas2d' | 'webgl2' | 'webgpu';
export interface Viewport { readonly width: number; readonly height: number; readonly pixelRatio: number }
export interface RendererCapabilities { readonly kind: RendererKind; readonly offscreen: boolean; readonly headless: boolean }
export interface RendererLifecycle { readonly capabilities: RendererCapabilities; resize(viewport: Viewport): void; dispose(): void }
export * from './geometry.js';
export * from './scene.js';
export * from './canvas.js';
export * from './events.js';
export * from './interaction.js';
export * from './animation.js';
export * from './filters.js';
export * from './document.js';
export * from './runtime.js';
export * from './adapters.js';
export * from './bridge.js';
