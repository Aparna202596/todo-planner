import { test } from 'node:test'
import assert from 'node:assert/strict'
import { nextOccurrence, addMonths, toggleTask, isDuplicate } from '../src/utils.js'

const task = (repeat, date = '2026-12-25', time = '23:30') => ({ id: '1', title: 'A', repeat, date, time, every: 5, done: false })
test('repeat dates', () => {
  const expected = { Daily: '2026-12-26', Weekly: '2027-01-01', Biweekly: '2027-01-08', Monthly: '2027-01-25',
    'Every 3 Months': '2027-03-25', Yearly: '2027-12-25', Custom: '2026-12-30', Weekdays: '2026-12-28', Hourly: '2026-12-26' }
  for (const [r, d] of Object.entries(expected)) assert.equal(nextOccurrence(task(r)).date, d, r)
  assert.equal(addMonths('2027-02-28', 1, 31), '2027-03-31')
})
test('completing repeats once, duplicates are caught', () => {
  let list = toggleTask([task('Daily')], '1')
  list = toggleTask(toggleTask(list, '1'), '1')
  assert.equal(list.length, 2)
  assert.ok(isDuplicate(list, { ...task('None'), id: '2', title: ' a ' }))
})
