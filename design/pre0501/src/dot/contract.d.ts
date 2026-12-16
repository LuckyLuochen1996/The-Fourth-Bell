// Fernfall Weapon Art v1. Local space, right-facing. Time in seconds, angles in radians.
interface ArtState {
  readonly tier: 'base' | 'upgrade'
  readonly crouch: boolean
  readonly airborne: boolean
  readonly time: number    // simulation time
  readonly draw: number    // 1 at swap start -> 0 ready
}
interface BladeState extends ArtState {
  readonly layer: 'blade' | 'arc'
  readonly move: 'idle' | 'first' | 'return' | 'finish' | 'airUp' | 'airDown'
  readonly elapsed: number
  readonly duration: number
  readonly contact: number // elapsed - contact is signed time from the contact tick
  readonly reach: number
  readonly length: number
  readonly drive: number
  readonly angle: number
  readonly sweep: number
  readonly start: number
  readonly end: number
  readonly handX: number
  readonly handY: number
}
interface GunState extends ArtState {
  readonly layer: 'gun' | 'flash'
  readonly shotAge: number // -1 at rest. flash called only for 0 <= age < 0.055 and clear
  readonly loading: number // 0..1..0
}
type WeaponFrame = BladeState | GunState
type WeaponArtRenderer = (pen:CanvasRenderingContext2D, frame:WeaponFrame) => void
