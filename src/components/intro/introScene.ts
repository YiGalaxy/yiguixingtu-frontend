export const INTRO_DURATION = 5600

type Point = { x: number; y: number }

// Every neighbouring shard shares the same vertices, so the closed mirror
// covers the viewport exactly, including narrow phones and ultrawide screens.
export function createFracture(width: number, height: number) {
  const impact: Point = { x: width * 0.51, y: height * 0.48 }
  const perimeter = [
    [0, 0], [0.24, 0], [0.57, 0], [0.86, 0],
    [1, 0.18], [1, 0.61], [1, 1], [0.74, 1],
    [0.42, 1], [0.13, 1], [0, 0.73], [0, 0.3],
  ].map(([x, y]) => ({ x: x * width, y: y * height }))

  const rayPoint = (point: Point, distance: number, bend: number): Point => ({
    x: impact.x + (point.x - impact.x) * distance + bend * width,
    y: impact.y + (point.y - impact.y) * distance - bend * height * 0.6,
  })
  const inner = perimeter.map((p, i) => rayPoint(p, 0.17 + (i % 3) * 0.035, 0))
  const middle = perimeter.map((p, i) => rayPoint(p, 0.39, (i % 2 ? 1 : -1) * 0.012))
  const outer = perimeter.map((p, i) => rayPoint(p, 0.6 + (i % 4) * 0.025, 0))
  const bend = perimeter.map((p, i) => rayPoint(p, 0.82, (i % 2 ? -1 : 1) * 0.015))
  const serialize = (points: Point[]) => points.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')

  const shards = perimeter.flatMap((_, i) => {
    const next = (i + 1) % perimeter.length
    const regions = [
      [impact, inner[i], inner[next]],
      [inner[i], middle[i], outer[i], outer[next], middle[next], inner[next]],
      [outer[i], bend[i], perimeter[i], perimeter[next], bend[next], outer[next]],
    ]
    return regions.map((vertices, band) => {
      const center = vertices.reduce((sum, p) => ({ x: sum.x + p.x / vertices.length, y: sum.y + p.y / vertices.length }), { x: 0, y: 0 })
      const dx = (center.x - impact.x) / width
      const dy = (center.y - impact.y) / height
      const left = Math.max(0, Math.floor(Math.min(...vertices.map((p) => p.x))))
      const top = Math.max(0, Math.floor(Math.min(...vertices.map((p) => p.y))))
      const right = Math.min(width, Math.ceil(Math.max(...vertices.map((p) => p.x))))
      const bottom = Math.min(height, Math.ceil(Math.max(...vertices.map((p) => p.y))))
      return {
        id: `intro-shard-${i}-${band}`,
        points: serialize(vertices),
        vertices,
        bounds: { left, top, width: Math.max(1, right - left), height: Math.max(1, bottom - top) },
        style: {
          '--flight-x': `${(dx * 120 + (i % 2 ? 5 : -5)).toFixed(2)}vw`,
          '--flight-y': `${(dy * 120 - 5).toFixed(2)}vh`,
          '--flight-z': `${570 + ((i * 83 + band * 131) % 440)}px`,
          '--flight-rx': `${(i % 2 ? 1 : -1) * (22 + (i * 7 + band * 11) % 54)}deg`,
          '--flight-ry': `${(i % 3 ? -1 : 1) * (28 + (i * 13 + band * 7) % 62)}deg`,
          '--flight-rz': `${(i % 2 ? -1 : 1) * (8 + band * 12)}deg`,
          '--flight-delay': `${3900 + band * 35 + (i % 3) * 18}ms`,
          transformOrigin: `${center.x - left}px ${center.y - top}px`,
        },
      }
    })
  })

  return {
    shards,
    rays: perimeter.map((p, i) => serialize([impact, inner[i], middle[i], outer[i], bend[i], p])),
    branches: [serialize([...inner, inner[0]]), serialize([...outer, outer[0]])],
  }
}
