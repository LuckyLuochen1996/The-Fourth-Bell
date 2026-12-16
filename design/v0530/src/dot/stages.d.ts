/// <reference path="./contract.d.ts" />
type StageFrame = WeaponFrame & {
  readonly stage: 0|1|2|3|4|5|6|7|8|9
  readonly horizontal: boolean
}
export function paintStage(pen:CanvasRenderingContext2D, frame:StageFrame):boolean
