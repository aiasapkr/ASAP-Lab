// 눈 테마 셰이더: 어두운 밤하늘에 눈이 세 겹으로 내리고, 화면 아래에 눈이 천천히 쌓인다.
// 쌓이는 높이는 세션을 연 뒤 시간에 따라 10분 동안 얇은 층에서 최대 높이까지 오른다. 그 밖의 장식은 없다(11-28 사용자 "눈 내리고 눈 쌓이는 정도로만").
import {
  clamp, dot, floor, fract, length, max, min, mix, picture, range, shader, sin, smoothstep,
  still, time, vec2, vec3, vec4,
} from 'claude-code/shader'

const hash = (q: vec2) => fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453)
const noise1 = (x: number) => {
  const i = floor(x)
  const f = fract(x)
  const u = f * f * (3 - 2 * f)
  return mix(hash(vec2(i, 0)), hash(vec2(i + 1, 0)), u)
}

// 겹마다: 칸 크기(pt) · 떨어지는 속도(pt/s) · 반지름 · 흐림 · 진하기
const CELL = [30, 48, 80]
const FALL = [20, 34, 58]
const RAD = [1, 1.7, 2.8]
const BLUR = [0.8, 1, 1.5]
const ALPHA = [0.45, 0.65, 0.85]

// 쌓인 눈의 최대 높이(pt)와 다 쌓이는 데 걸리는 시간(초)
const PILE = 72
const FILL = 600

const look = picture(p => {
  const uv = p.uv
  const at = p.point
  const t = time * (1 - still)

  // 밤하늘: 위는 짙은 남색, 아래로 갈수록 조금 밝게
  let col = vec3(mix(vec3(0.106, 0.137, 0.235), vec3(0.047, 0.063, 0.125), uv.y))

  // 쌓인 눈의 윗면: 느린 굴곡 + 잔물결, 시간이 지나며 높아진다(동작 줄이기에서는 중간 높이로 멈춤)
  const grow = still > 0.5 ? 0.5 : clamp(time / FILL, 0.1, 1)
  const top = PILE * grow * (0.72 + 0.28 * noise1(at.x * 0.008)) + 5 * grow * noise1(at.x * 0.05 + 3)

  // 내리는 눈(쌓인 눈 아래로는 그리지 않는다)
  let snow = 0
  for (const L of range(3)) {
    const s = CELL[L]!
    const drift = sin(t * 0.2 + L * 1.9) * 14
    const q = vec2(vec2(at.x + drift, at.y + t * FALL[L]!) / s)
    const cell = floor(q)
    const f = fract(q)
    const h = hash(vec2(cell + L * 17.3))
    const o = vec2(
      0.15 + 0.7 * hash(vec2(cell + 3.1 + L)) + 0.07 * sin(t * 0.9 + h * 6.283),
      0.15 + 0.7 * hash(vec2(cell + 7.7 + L)),
    )
    const d = length(vec2(vec2(f - o) * s))
    const r = RAD[L]!
    const b = BLUR[L]!
    snow = snow + smoothstep(r + b, max(r - b * 0.5, 0), d) * ALPHA[L]! * (h > 0.45 ? 1 : 0)
  }
  col = vec3(mix(col, vec3(0.95, 0.97, 1), clamp(snow, 0, 1) * smoothstep(top, top + 4, at.y)))

  // 쌓인 눈: 윗면은 밝고 아래로 갈수록 푸른 그늘, 가장자리는 부드럽게
  const inside = smoothstep(top + 1, top - 1, at.y)
  const lit = smoothstep(top - 26, top, at.y)
  const pile = vec3(mix(vec3(0.7, 0.77, 0.9), vec3(0.94, 0.96, 1), lit))
  // 윗면의 작은 반짝임: 느리게(초당 한 번 아래) 밝아졌다 어두워진다
  const g = vec2(floor(vec2(at / 6)))
  const gh = hash(g)
  const glint = (gh > 0.985 ? 1 : 0) * lit * (0.5 + 0.5 * sin(t * 1.2 + gh * 40)) * 0.35
  col = vec3(mix(col, vec3(pile + glint), inside))

  return vec4(min(col, vec3(1)), 1)
})

export default shader({ fps: 30, passes: [look] })
