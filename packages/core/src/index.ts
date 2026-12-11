/** Foundation contract; rendering is implemented in a later milestone. */
export const AURA_VERSION = '0.1.0' as const;
export type RendererKind = 'canvas2d' | 'webgl2' | 'webgpu';
export interface Viewport { readonly width: number; readonly height: number; readonly pixelRatio: number }
export interface RendererCapabilities { readonly kind: RendererKind; readonly offscreen: boolean; readonly headless: boolean }
export interface RendererLifecycle { readonly capabilities: RendererCapabilities; resize(viewport: Viewport): void; dispose(): void }
