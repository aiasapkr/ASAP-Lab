import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'usage-band',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 9 }, view: {},
  },
} as const

test('band draws with stored windows, after toggling twice', async ($, on) => {
  on('command.register', () => ({ value: { command: 'usage-band' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.usage', () => ({ value: { startedAt: 0, context: undefined, rateLimits: [], cost: undefined } }))
  on('clock.now', () => ({ value: Date.parse('2026-11-30T13:00:00Z') }))
  on('clock.every', () => ({ value: {} }))
  on('store.get', () => ({ value: [{ kind: 'seven_day', percentUsed: 12, resetsAt: '2099-12-06T15:00:00.000Z' }] }))
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BAND, surface })
    expect((await ui.find({ type: 'Text', text: /12%/ }))?.text).toBe('12%')
    await ui.unmount()
  }
})
