// 서울 밤 셰이더: 아래 Svg(벡터로 옮긴 서울 그림)는 그대로 두고, 그 위에 옅은 사선 비만 얹는다. 빠른 깜빡임 없음.
import { clamp, dot, floor, fract, mix, picture, range, scene, shader, sin, smoothstep, still, time, vec2, vec3, vec4 } from 'claude-code/shader'

const hash = (q: vec2) => fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453)
const RCELL = [16, 26]
const RFALL = [480, 700]
const RALPHA = [0.07, 0.12]

const look = picture(p => {
  const t = time * (1 - still)
  let col = vec3(scene.sample(p.uv).rgb)
  let rain = 0
  for (const L of range(2)) {
    const s = RCELL[L]!
    const q = vec2(vec2(p.point.x + p.point.y * 0.1, p.point.y + t * RFALL[L]!) / vec2(s, s * 6))
    const cell = floor(q)
    const f = fract(q)
    const h = hash(vec2(cell + L * 31.7))
    const ox = 0.2 + 0.6 * hash(vec2(cell + 5.3))
    const dx = (f.x - ox) * s
    const streak = smoothstep(0.8, 0, dx < 0 ? -dx : dx) * smoothstep(0, 0.3, f.y) * smoothstep(1, 0.6, f.y)
    rain = rain + streak * RALPHA[L]! * (h > 0.6 ? 1 : 0)
  }
  col = vec3(mix(col, vec3(0.95, 0.88, 0.74), clamp(rain, 0, 1)))

  return vec4(col, 1)
})

export default shader({ fps: 30, passes: [look] })
