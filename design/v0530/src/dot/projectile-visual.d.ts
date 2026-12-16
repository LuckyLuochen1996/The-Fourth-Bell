import type { FxPaletteKey } from './fx-colors.js';
export interface ProjectileArtFrame {
  readonly style: 'standard' | 'heavy' | 'fracture' | 'lance';
  readonly phase: 'flight' | 'impact';
  readonly age: number;
  readonly stage?: number;
  readonly paletteKey?: FxPaletteKey;
}
export function paintProjectileStudy(pen: CanvasRenderingContext2D, frame: ProjectileArtFrame): boolean;

export type ShotLook=ProjectileArtFrame['style']
