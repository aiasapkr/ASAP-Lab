import type { Register, ThemeSetArgs, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import { CHAT_LOOKS, CHAT_STYLES, type ChatName } from './chat'
import { SEOUL_SCENE } from './seoul_scene'
import { XMAS_SCENE } from './xmas_scene'

// ASAP 테마 모음(11-28). /asap-theme <이름> 으로 바꾸고, 고른 테마는 다음 세션부터 이어진다. /asap-theme off = 기본 화면.
// 장면 테마:
//   seoul  서울 밤(기본): Codex 로 뽑은 그림을 파란 기를 빼고 벡터로 옮긴 장면 + 옅은 비(seoul-rain.ts). 사용자 "web-city 정도는 우리도", "푸른기 빼고 담백하게"
//   snow   눈: 어두운 밤하늘에 눈이 내리고 아래에 쌓인다(snow-shader.ts). 사용자 "눈 내리고 눈 쌓이는 정도로만"
//   xmas   크리스마스: Codex 그림을 벡터로 옮긴 장면 + 내리고 쌓이는 눈(xmas-snow.ts)
// 메신저 테마(chat.ts): kakao · slack · dm · apple(맥 메시지 앱 다크)
// 아래 설명은 snow 기준.
// 어두운 밤하늘에 눈이 내리고 화면 아래에 눈이 쌓인다(GPU 셰이더, snow-shader.ts). 말풍선·장식 없이 앱 기본 모양 그대로.
// 셰이더를 못 그리는 곳(모바일·동작 줄이기·옛 앱)에서는 아래 SVG 정지 그림이 보인다.
// 지난 버전은 tools/scene-themes/_old/.

const COLORS = makeColors({
  label: 'Snowfall', only: 'dark',
  dark: { roles: { accent: '#9cc8ff', danger: '#ff6b6b', success: '#6fd38c', warning: '#f2c14e', pro: '#b9a2ff' }, gray: { anchors: {
    'surface-0': '#0f1428', 'surface-1': '#141a33', 'surface-2': '#1a213d', 'surface-3': '#1f2747',
    'text-primary': '#f2f5ff', 'text-secondary': '#cdd4ea', 'text-muted': '#a7b0cc',
  } } },
})

// 정지 그림: 같은 밤하늘 + 얇게 쌓인 눈 + 멈춘 눈송이 몇 개
const STILL = (() => {
  let flakes = ''
  for (let i = 0; i < 70; i++) {
    const x = Math.round(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 1600)
    const y = Math.round(((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1 * 900)
    flakes += `<circle cx="${x}" cy="${y}" r="${1 + (i % 3) * 0.8}" fill="#f2f6ff" opacity="${0.4 + (i % 3) * 0.2}"/>`
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1020"/><stop offset="1" stop-color="#1b233c"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#sky)"/>${flakes}<path d="M0 960Q200 945 400 955T800 950T1200 958T1600 948V1000H0Z" fill="#e8eefc"/></svg>`
})()

// 서울 밤: 먹색 바탕에 크림·주황 강조, 파란 기 없는 회색
const SEOUL_COLORS = makeColors({
  label: 'Seoul Night', only: 'dark',
  dark: { roles: { accent: '#f2b04c', danger: '#e8705b', success: '#8cc58f', warning: '#f2c14e', pro: '#e0c08a' }, gray: { anchors: {
    'surface-0': '#1c1c1a', 'surface-1': '#22211f', 'surface-2': '#292825', 'surface-3': '#2f2e2a',
    'text-primary': '#f6efe2', 'text-secondary': '#dbd0bd', 'text-muted': '#b8ad99',
  } } },
})

type SceneName = 'seoul' | 'snow' | 'xmas'
type Name = SceneName | ChatName
const NAMES: Name[] = ['seoul', 'xmas', 'snow', 'kakao', 'slack', 'dm', 'apple']
const TITLES: Record<Name, string> = { seoul: '서울 밤', xmas: '크리스마스', snow: '눈', kakao: '카톡', slack: '슬랙', dm: '인스타 DM', apple: '애플' }
const XMAS_COLORS = makeColors({
  label: 'Christmas', only: 'dark',
  dark: { roles: { accent: '#f2b25a', danger: '#e8605b', success: '#6fbf7f', warning: '#f2c14e', pro: '#d9a7c7' }, gray: { anchors: {
    'surface-0': '#252427', 'surface-1': '#2b2a2d', 'surface-2': '#323134', 'surface-3': '#38373a',
    'text-primary': '#f6f1e8', 'text-secondary': '#d9d1c4', 'text-muted': '#b5ada1',
  } } },
})
const STYLES: Partial<Record<Name, ThemeStyle>> = CHAT_STYLES
const LOOKS: Record<Name, ThemeSetArgs> = {
  ...CHAT_LOOKS,
  xmas: { overrideColorScheme: 'dark', colors: XMAS_COLORS.theme, backdrop: { scene: 'xmas', glass: { blur: 14, opacity: 0.5 } } },
  seoul: { overrideColorScheme: 'dark', colors: SEOUL_COLORS.theme, backdrop: { scene: 'seoul', glass: { blur: 14, opacity: 0.5 } } },
  snow: { overrideColorScheme: 'dark', colors: COLORS.theme, backdrop: { scene: 'snow', glass: { blur: 12, opacity: 0.5 } } },
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function apply($: any, name: Name) {
  const style = STYLES[name]
  let set
  try {
    set = await $.theme.set(style ? { ...LOOKS[name], style } : LOOKS[name])
  } catch (error) {
    $.ui.log(String(error)) // 말풍선(style)을 못 받는 빌드: 빼고 다시
    set = await $.theme.set(LOOKS[name])
  }
  // 안 그려진 이유를 상태 줄에 띄우지 않는다(다른 창·터미널 몫까지 떠서 화면 아래에 남음, 11-28)

  return set
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'asap-theme', description: `테마 바꾸기: ${NAMES.join(' · ')} · off` })
    const saved = (await $.store.get('theme')) as string | undefined
    if (saved !== 'off') {
      await apply($, NAMES.includes(saved as Name) ? (saved as Name) : 'seoul')
    }

    return next(e)
  })

  // 명령은 무슨 일이 있어도 답한다: 안에서 던지면 앱이 원인 없이 "no command.run hook answered" 만 띄운다.
  on('command.run', { command: 'asap-theme' }, async ($, e) => {
    const want = String(e.args ?? '').trim().toLowerCase()
    try {
      if (want === 'off') {
        await $.store.set('theme', 'off')
        // 빈 테마({})는 이 앱 버전이 거절할 수 있어서, 앱 기본 색 단색 바탕(색·말풍선 없음)으로 되돌린다(11-28 host check 오류)
        try {
          await $.theme.set({})
        } catch {
          await $.theme.set({ backdrop: { color: 'surface-0' } })
        }

        return { text: '테마를 껐어요. 다시 켜려면 /asap-theme seoul' }
      }
      if (!NAMES.includes(want as Name)) {
        return { text: `쓸 수 있는 테마: ${NAMES.map(n => `${n}(${TITLES[n]})`).join(' · ')} · off(끄기)` }
      }
      await $.store.set('theme', want)
      const set = await apply($, want as Name)

      // 성공하면 대화에 줄을 남기지 않는다(장표 녹화 때 위쪽 대화가 밀려나지 않게, 11-28). 안 그려질 때만 알린다.
      return { text: set.isDrawn ? '' : `${TITLES[want as Name]} 테마를 골랐지만 이 창은 아직 테마를 그리지 않아요` }
    } catch (error) {
      return { text: `테마를 바꾸지 못했어요: ${String(error)}` }
    }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const scene = (e.props as { scene?: string }).scene
    if (scene !== 'snow' && scene !== 'seoul' && scene !== 'xmas') {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)
    if (scene === 'xmas') {
      const card = <Svg source={XMAS_SCENE} alt="눈 오는 크리스마스 밤, 트리와 눈사람" />

      return Shader === undefined ? card : <Shader module="./xmas-snow.ts">{card}</Shader>
    }
    if (scene === 'seoul') {
      const city = <Svg source={SEOUL_SCENE} alt="비 오는 서울 밤, 남산타워와 한강" />

      return Shader === undefined ? city : <Shader module="./seoul-rain.ts">{city}</Shader>
    }
    const still = <Svg source={STILL} alt="눈 내리는 밤하늘" />
    if (Shader === undefined) {
      return still
    }

    return <Shader module="./snow-shader.ts">{still}</Shader>
  })
}
