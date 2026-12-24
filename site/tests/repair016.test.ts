import { describe, expect, it } from 'vitest'
import { timeFromEpoch, runRegex } from '../src/lib/tools'
import { explainCron } from '../src/lib/cron'

describe('input boundary regressions', () => {
  it('returns an error for an out-of-range epoch without crashing the tool', () => {
    expect(timeFromEpoch('999999999999999999999')).toMatchObject({ ok: false, error: 'date/time out of range' })
  })
  it('advances zero-width Unicode matches by a whole code point', () => {
    expect(runRegex('(?:)', 'gu', '😀').matches.map((match) => match.index)).toEqual([0, 2])
  })
  it.each(['*/0 * * * *', '*/-1 * * * *', '60 * * * *', '1-1000000000 * * * *', '1,,2 * * * *', 'a * * * *'])('rejects invalid cron field %s', (expr) => {
    expect(explainCron(expr).ok).toBe(false)
  })
  it('retains hour restrictions for minute steps', () => {
    expect(explainCron('*/15 9-17 * * 1-5').text).toContain('past hour 9, 10, 11, 12, 13, 14, 15, 16, 17')
  })
  it('interprets single-value steps through the end of the field', () => {
    expect(explainCron('5/20 * * * *').text).toContain('5, 25, 45')
  })
})
