/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */

/**
 * Returns the range after picking the given date in the calendar.
 *
 * - `nextInput`: the input that the next pick sets.
 * - `done`: whether the pick has set the end of a range that has a start,
 *   so that no other pick is expected.
 *
 * @param {Date} date
 * @param {Date | null} start
 * @param {Date | null} end
 * @param {'start' | 'end'} activeInput the input that the pick sets
 * @return {{ start: Date | null, end: Date | null, nextInput: 'start' | 'end', done: boolean }}
 */
export function pickRangeDate(date, start, end, activeInput) {
  if (activeInput === 'end') {
    if (!start) {
      return { start: null, end: date, nextInput: 'start', done: false };
    }
    if (date >= start) {
      return { start, end: date, nextInput: 'end', done: true };
    }
  } else if (end && date <= end) {
    return { start: date, end, nextInput: 'end', done: false };
  }

  // The date cannot be combined with the other end, so it starts a new range
  return { start: date, end: null, nextInput: 'end', done: false };
}
