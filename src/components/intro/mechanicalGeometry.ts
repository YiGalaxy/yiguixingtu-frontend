export type Gear = {
  id: string
  x: number
  y: number
  teeth: number
  module: number
  phase: number
  turn: number
  opacity: number
  spokes: number
}

export const pitchRadius = (gear: Gear) => gear.teeth * gear.module / 2

export function attachGear(parent: Gear, id: string, teeth: number, angle: number, opacity = parent.opacity): Gear {
  const radians = angle * Math.PI / 180
  const distance = (parent.teeth + teeth) * parent.module / 2
  return {
    id,
    teeth,
    module: parent.module,
    x: parent.x + Math.cos(radians) * distance,
    y: parent.y + Math.sin(radians) * distance,
    // At the contact point, a tooth on one wheel meets a gap on the other.
    phase: (angle + 180 + parent.teeth / teeth * (angle - parent.phase) - 180 / teeth) % (360 / teeth),
    turn: -parent.turn * parent.teeth / teeth,
    opacity,
    spokes: teeth >= 48 ? 6 : 4,
  }
}

// Involute flanks use a shared module and 20° pressure angle. This keeps
// different-size wheels meshed at their actual pitch circles while turning.
export function gearOutline(teeth: number, module: number) {
  const pitch = teeth * module / 2
  const base = pitch * Math.cos(20 * Math.PI / 180)
  const root = pitch - 1.25 * module
  const tip = pitch + module
  const involute = (radius: number) => {
    const alpha = Math.acos(Math.min(1, base / radius))
    return Math.tan(alpha) - alpha
  }
  const halfThickness = Math.PI / (2 * teeth)
  const pitchInvolute = involute(pitch)
  const point = (r: number, angle: number) => `${(r * Math.cos(angle)).toFixed(3)},${(r * Math.sin(angle)).toFixed(3)}`
  const commands: string[] = []

  for (let tooth = 0; tooth < teeth; tooth++) {
    const center = tooth * Math.PI * 2 / teeth
    const footAngle = halfThickness + pitchInvolute
    commands.push(`${tooth === 0 ? 'M' : 'L'}${point(root, center - footAngle)}`)
    for (let step = 0; step <= 4; step++) {
      const radius = Math.max(root, base) + (tip - Math.max(root, base)) * step / 4
      commands.push(`L${point(radius, center - halfThickness - pitchInvolute + involute(radius))}`)
    }
    const tipAngle = halfThickness + pitchInvolute - involute(tip)
    commands.push(`A${tip},${tip} 0 0 1 ${point(tip, center + tipAngle)}`)
    for (let step = 4; step >= 0; step--) {
      const radius = Math.max(root, base) + (tip - Math.max(root, base)) * step / 4
      commands.push(`L${point(radius, center + halfThickness + pitchInvolute - involute(radius))}`)
    }
    commands.push(`L${point(root, center + footAngle)}`)
    commands.push(`A${root},${root} 0 0 1 ${point(root, center + Math.PI * 2 / teeth - footAngle)}`)
  }
  return `${commands.join(' ')}Z`
}

export function bridgePath(from: Gear, to: Gear, halfWidth: number) {
  const angle = Math.atan2(to.y - from.y, to.x - from.x)
  const dx = -Math.sin(angle) * halfWidth
  const dy = Math.cos(angle) * halfWidth
  return `M${from.x + dx},${from.y + dy}L${to.x + dx},${to.y + dy}A${halfWidth},${halfWidth} 0 0 0 ${to.x - dx},${to.y - dy}L${from.x - dx},${from.y - dy}A${halfWidth},${halfWidth} 0 0 0 ${from.x + dx},${from.y + dy}Z`
}
