import { jest, describe, it, expect, beforeEach, afterEach } from '@jest/globals'

const current = jest.fn().mockResolvedValue({ id: 42, start: '2025-01-27T08:00:00Z' })
const update = jest.fn()
const client = jest.fn(() => ({ timeEntries: { current, update } }))
jest.unstable_mockModule('../client.js', () => ({ default: client }))
jest.unstable_mockModule('../config.js', () => ({
  readConfig: async () => ({ default_workspace_id: 1 })
}))
const { handler } = await import('./edit.mjs')

describe('edit times', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers({ now: new Date(2025, 0, 27, 15) })
    jest.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
    jest.useRealTimers()
  })

  it.each(['8', '8;29AM', '8:xx', '13:60', '25:00', '14:30PM', '8:29am junk', '2025-02-30', '2025-01-01T25:00'])(
    'rejects invalid start %s before contacting Toggl', async value => {
      await expect(handler({ s: value, startTime: value })).rejects.toThrow('Invalid --start')
      expect(client).not.toHaveBeenCalled()
    }
  )

  it('identifies an invalid end time', async () => {
    await expect(handler({ e: '9:', endTime: '9:' })).rejects.toThrow('Invalid --end')
    expect(client).not.toHaveBeenCalled()
  })

  it.each([['4:50pm', 16, 50], ['12:00 AM', 0, 0], ['12:30', 12, 30], ['13:00', 13, 0]])(
    'sets %s on the current day and keeps the entry running', async (value, hour, minute) => {
      await handler({ s: value, startTime: value })
      const start = new Date(2025, 0, 27, hour, minute)
      const params = update.mock.calls[0][1]
      expect(params.start).toBe(start.toISOString())
      expect(params.duration).toBe(-start.getTime() / 1000)
      expect(params).not.toHaveProperty('stop')
    }
  )

  it('uses the current start for an end-only ISO timestamp', async () => {
    const endTime = '2025-01-27T10:30:00+01:00'
    await handler({ e: endTime, endTime })
    expect(update).toHaveBeenCalledWith(42, expect.objectContaining({
      stop: '2025-01-27T09:30:00.000Z',
      duration: 5400
    }))
  })
})
