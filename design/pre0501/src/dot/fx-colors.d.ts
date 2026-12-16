export type FxPaletteKey = 'night-rite';
export interface WeaponFxPalette {
  readonly key: string; readonly label: string;
  readonly shade: string; readonly edge: string; readonly tail: string;
  readonly flare: string; readonly spark: string; readonly core: string;
}
export function getWeaponFxPalette(stage?: number, paletteKey?: FxPaletteKey): WeaponFxPalette;
export function getMoonEdgeColors(stage: number | undefined, normalizedAge: number, paletteKey?: FxPaletteKey): { bands: string[]; flare: string; spark: string };
export function getStageProjectileInk(stage?: number, paletteKey?: FxPaletteKey): Readonly<Record<string, string>> | null;
