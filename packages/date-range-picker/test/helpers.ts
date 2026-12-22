import { sendMouseToElement } from '@vaadin/test-runner-commands';
import { nextRender } from '@vaadin/testing-helpers';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';

type DateCell = HTMLElement & { date: Date };

type MonthCalendar = HTMLElement & { month: Date | undefined };

type OverlayContent = HTMLElement & {
  _revealPromise: Promise<void>;
  scrollToDate(date: Date, animate?: boolean): void;
};

export function getOverlay(picker: DateRangePicker): HTMLElement {
  return picker.shadowRoot!.querySelector('vaadin-date-range-picker-overlay')!;
}

export function getOverlayPart(picker: DateRangePicker): HTMLElement {
  return getOverlay(picker).shadowRoot!.querySelector<HTMLElement>('[part~="overlay"]')!;
}

export function getOverlayContent(picker: DateRangePicker): OverlayContent | null {
  return picker.querySelector('vaadin-date-range-picker-overlay-content');
}

export function isOverlayVisible(picker: DateRangePicker): boolean {
  return getOverlayContent(picker)?.checkVisibility() ?? false;
}

/**
 * Waits until the opened overlay has rendered the calendar and finished scrolling.
 */
export async function untilOverlayRendered(picker: DateRangePicker): Promise<void> {
  // Wait for the `vaadin-overlay-open` event
  await nextRender();

  // Wait for the scrollers to render
  await nextRender();

  await getOverlayContent(picker)!._revealPromise;
  await nextRender();
}

export async function open(picker: DateRangePicker): Promise<void> {
  picker.open();
  await untilOverlayRendered(picker);
}

export function setInputValue(input: HTMLInputElement, value: string): void {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

/**
 * Opens the calendar with typed dates that are not committed, and with focus in the active input.
 */
export async function openWithTypedDates(
  picker: DateRangePicker,
  start: string,
  end: string,
  activeInput: 'start' | 'end',
): Promise<void> {
  const [startInput, endInput] = picker.querySelectorAll('input');
  setInputValue(startInput, start);
  setInputValue(endInput, end);
  (activeInput === 'end' ? endInput : startInput).focus();
  picker.open();
  await untilOverlayRendered(picker);
}

/**
 * The date that has DOM focus in the calendar, or `undefined` when focus is elsewhere.
 */
export function getFocusedDate(): Date | undefined {
  return (getDeepActiveElement() as HTMLElement).closest<DateCell>('[part~="date"]')?.date;
}

/**
 * The title of the first month that is fully in view in the calendar.
 */
export function getVisibleMonthTitle(picker: DateRangePicker): string | undefined {
  const content = getOverlayContent(picker)!;
  const scrollerTop = content.querySelector('[slot="months"]')!.getBoundingClientRect().top;
  const calendar = [...content.querySelectorAll<MonthCalendar>('vaadin-month-calendar')]
    .filter((calendar) => calendar.month && Math.round(calendar.getBoundingClientRect().top) >= Math.round(scrollerTop))
    .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
  return calendar?.shadowRoot!.querySelector('[part~="month-header"]')!.textContent.trim();
}

export function isSameDay(date: Date | undefined, other: Date): boolean {
  return (
    !!date &&
    date.getFullYear() === other.getFullYear() &&
    date.getMonth() === other.getMonth() &&
    date.getDate() === other.getDate()
  );
}

/**
 * The cell of the given date in the calendar, or `undefined` when no rendered month has it.
 */
export function getDateCell(picker: DateRangePicker, date: Date): HTMLElement | undefined {
  return [...getOverlayContent(picker)!.querySelectorAll('vaadin-month-calendar')]
    .flatMap((calendar) => [...calendar.shadowRoot!.querySelectorAll<DateCell>('[part~="date"]')])
    .find((cell) => isSameDay(cell.date, date));
}

/**
 * The part names that the given date has for the displayed range.
 */
export function getRangeParts(picker: DateRangePicker, date: Date): string[] {
  const parts = getDateCell(picker, date)!.getAttribute('part')!.split(' ');
  return parts.filter((part) => ['range-start', 'range-end', 'in-range', 'active-range-end'].includes(part));
}

export async function clickDate(picker: DateRangePicker, date: Date): Promise<void> {
  await sendMouseToElement({ type: 'click', element: getDateCell(picker, date)! });
  await nextRender();
}

export async function hoverDate(picker: DateRangePicker, date: Date): Promise<void> {
  await sendMouseToElement({ type: 'move', element: getDateCell(picker, date)! });
  await nextRender();
}
