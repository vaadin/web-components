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
