import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Window } from '../types'

// 입력창 위 띠: 5시간·주간 한도를 막대와 숫자로, 초기화까지 남은 시간과 함께. 구독(Pro·Max)일 때만 값이 있다.
const windows = atom({ plugin: 'usage-band', key: 'windows' } as const, [] as Window[])
// 기본은 켜 둔다(퍼센트와 상관없이 늘 보임). /usage-band 로 끄고 켠다
const isHidden = atom({ plugin: 'usage-band', key: 'isHidden' } as const, false)

const NAME: Record<string, string> = { five_hour: '5시간', seven_day: '주간', spend_limit: '지출 한도' }
const CELLS = 10

const left = (iso: string | undefined, now: number): string => {
  if (!iso) return ''
  const ms = Date.parse(iso) - now
  if (!(ms > 0)) return '곧 초기화'
  const m = Math.round(ms / 60000)
  if (m < 60) return `${m}분 뒤 초기화`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}시간 ${m % 60}분 뒤 초기화`
  return `${Math.floor(h / 24)}일 ${h % 24}시간 뒤 초기화`
}

const tone = (p: number): string => (p >= 90 ? '#e5484d' : p >= 70 ? '#f5a524' : '#30a46c')

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const r = await next(e)
    const u = await $.session.usage()
    // 새 세션은 첫 답 전까지 사용량이 비어 있다 → 지난 세션에 본 값을 먼저 보여 준다
    const saved = ((await $.store.get('windows')) ?? []) as Window[]
    const now0 = await $.clock.now()
    const fresh = saved.filter(w => !w.resetsAt || Date.parse(w.resetsAt) > now0)
    await update($, windows, () => (u.rateLimits.length ? u.rateLimits.map(w => ({ ...w })) : fresh))
    // 남은 시간 글자는 시계에 맞춰 1분마다 다시 그린다
    $.clock.every(60000, () => $.ui.invalidate('ui.render'))
    $.command.register({ name: 'usage-band', description: '입력창 위 사용량 띠를 끄거나 다시 켜요' })
    return r
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('rateLimits') && e.rateLimits.length) {
      const list = e.rateLimits.map(w => ({ ...w }))
      await update($, windows, () => list)
      await $.store.set('windows', list)
    }
    return next(e)
  })

  on('command.run', { command: 'usage-band' }, async ($, e, next) => {
    const hidden = await read($, isHidden)
    await update($, isHidden, () => !hidden)
    return { text: hidden ? '사용량 띠를 다시 켰어요.' : '사용량 띠를 껐어요. /usage-band 로 다시 켜요.' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const list = (await read($, windows)).filter(w => w.kind in NAME)
    if (e.props.hasSurvey || list.length === 0 || (await read($, isHidden))) return next(e)
    const now = await $.clock.now()
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box flexDirection="row" gap={3}>
        {list.map(w => {
          const p = Math.max(0, Math.min(100, w.percentUsed))
          const filled = Math.round((p / 100) * CELLS)
          return (
            <Box key={w.kind} flexDirection="row" gap={1}>
              <Text dimColor>{NAME[w.kind]}</Text>
              <Box flexDirection="row">
                {Array.from({ length: CELLS }, (_, i) => (
                  <Box key={String(i)} width={1} height={1} backgroundColor={i < filled ? tone(p) : '#3a3f47'} />
                ))}
              </Box>
              <Text bold color={tone(p)}>{`${Math.round(p)}%`}</Text>
              <Text dimColor>{left(w.resetsAt, now)}</Text>
            </Box>
          )
        })}
      </Box>
    )
  })
}
