import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';
import {
  getOverlayContent,
  getOverlayPart,
  getVisibleMonthTitle,
  isOverlayVisible,
  open,
  setInputValue,
  untilOverlayRendered,
} from './helpers.js';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getCurrentMonthTitle() {
  const today = new Date();
  return `${MONTH_NAMES[today.getMonth()]} ${today.getFullYear()}`;
}

describe('overlay', () => {
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;
  let before: HTMLButtonElement;
  let after: HTMLButtonElement;

  // A position that is outside of the field and the overlay
  async function clickOutside() {
    await sendMouse({ type: 'click', position: [700, 500] });
  }

  function getToggleButton() {
    return picker.shadowRoot!.querySelector<HTMLElement>('[part~="toggle-button"]')!;
  }

  function getButton(slot: 'today-button' | 'cancel-button') {
    return getOverlayContent(picker)!.querySelector<HTMLElement>(`[slot="${slot}"]`)!;
  }

  beforeEach(async () => {
    const wrapper = fixtureSync(`
      <div>
        <button>Before</button>
        <vaadin-date-range-picker label="Trip dates" helper-text="Pick both dates"></vaadin-date-range-picker>
        <button>After</button>
      </div>
    `);
    [before, picker, after] = wrapper.children as unknown as [HTMLButtonElement, DateRangePicker, HTMLButtonElement];
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
  });

  afterEach(async () => {
    await resetMouse();
  });

  describe('opened', () => {
    it('should not be opened by default', () => {
      expect(picker.opened).to.be.false;
      expect(isOverlayVisible(picker)).to.be.false;
    });

    it('should show the overlay when opened is set to true', async () => {
      picker.opened = true;
      await untilOverlayRendered(picker);
      expect(isOverlayVisible(picker)).to.be.true;
    });

    it('should hide the overlay when opened is set to false', async () => {
      await open(picker);
      picker.opened = false;
      expect(isOverlayVisible(picker)).to.be.false;
    });

    it('should toggle opened attribute on open and close', async () => {
      await open(picker);
      expect(picker.hasAttribute('opened')).to.be.true;

      picker.close();
      expect(picker.hasAttribute('opened')).to.be.false;
    });

    it('should show the overlay on open()', async () => {
      await open(picker);
      expect(isOverlayVisible(picker)).to.be.true;
    });

    it('should hide the overlay on close()', async () => {
      await open(picker);
      picker.close();
      expect(isOverlayVisible(picker)).to.be.false;
    });

    it('should not open on open() when disabled', () => {
      picker.disabled = true;
      picker.open();
      expect(picker.opened).to.be.false;
    });

    it('should not open on open() when read-only', () => {
      picker.readonly = true;
      picker.open();
      expect(picker.opened).to.be.false;
    });

    it('should fire opened-changed event on open()', () => {
      const spy = sinon.spy();
      picker.addEventListener('opened-changed', spy);
      picker.open();
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail.value).to.be.true;
    });

    it('should fire opened-changed event on close()', async () => {
      await open(picker);
      const spy = sinon.spy();
      picker.addEventListener('opened-changed', spy);
      picker.close();
      expect(spy).to.be.calledOnce;
      expect(spy.firstCall.args[0].detail.value).to.be.false;
    });

    it('should close when removed from the DOM', async () => {
      await open(picker);
      picker.remove();
      expect(picker.opened).to.be.false;
    });

    it('should position the overlay below the input field', async () => {
      await open(picker);
      const inputField = picker.shadowRoot!.querySelector('[part~="input-field"]')!;
      const overlayPart = getOverlayPart(picker);
      expect(overlayPart.getBoundingClientRect().top).to.be.closeTo(inputField.getBoundingClientRect().bottom, 1);
    });

    it('should keep the field interactive while opened', async () => {
      await open(picker);
      expect(getComputedStyle(document.body).pointerEvents).to.equal('none');
      expect(getComputedStyle(picker).pointerEvents).to.equal('auto');
    });
  });

  describe('not connected', () => {
    let detached: DateRangePicker;

    beforeEach(() => {
      detached = document.createElement('vaadin-date-range-picker');
    });

    afterEach(() => {
      detached.remove();
    });

    it('should not throw on close() when not connected', () => {
      expect(() => detached.close()).to.not.throw();
    });

    it('should not throw on close() when not connected and opened is set', () => {
      detached.opened = true;
      expect(() => detached.close()).to.not.throw();
    });

    it('should show the overlay when opened is set before attaching', async () => {
      detached.opened = true;
      document.body.appendChild(detached);
      await untilOverlayRendered(detached);
      expect(isOverlayVisible(detached)).to.be.true;
    });
  });

  describe('opening', () => {
    it('should open on start input click', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      expect(picker.opened).to.be.true;
    });

    it('should open on end input click', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      expect(picker.opened).to.be.true;
    });

    it('should open on toggle button click', async () => {
      await sendMouseToElement({ type: 'click', element: getToggleButton() });
      expect(picker.opened).to.be.true;
    });

    it('should open on click on the frame of the input field', async () => {
      const { left, top } = picker.shadowRoot!.querySelector('[part~="input-field"]')!.getBoundingClientRect();
      await sendMouse({ type: 'click', position: [Math.round(left + 2), Math.round(top + 2)] });
      expect(picker.opened).to.be.true;
    });

    it('should open on label click', async () => {
      await sendMouseToElement({ type: 'click', element: picker.querySelector('label')! });
      expect(picker.opened).to.be.true;
    });

    it('should open on required indicator click', async () => {
      picker.required = true;
      await nextUpdate(picker);
      const indicator = picker.shadowRoot!.querySelector('[part~="required-indicator"]')!;
      await sendMouseToElement({ type: 'click', element: indicator });
      expect(picker.opened).to.be.true;
    });

    it('should not open on helper text click', async () => {
      await sendMouseToElement({ type: 'click', element: picker.querySelector('[slot="helper"]')! });
      expect(picker.opened).to.be.false;
    });

    it('should not open on error message click', async () => {
      picker.errorMessage = 'Enter both dates';
      picker.invalid = true;
      await nextUpdate(picker);
      await sendMouseToElement({ type: 'click', element: picker.querySelector('[slot="error-message"]')! });
      expect(picker.opened).to.be.false;
    });

    it('should not open on click when read-only', async () => {
      picker.readonly = true;
      await nextUpdate(picker);
      await sendMouseToElement({ type: 'click', element: startInput });
      expect(picker.opened).to.be.false;
    });

    it('should not open when focused with the keyboard', async () => {
      before.focus();
      await sendKeys({ press: 'Tab' });
      expect(picker.opened).to.be.false;
    });

    it('should open when typing in the start input', async () => {
      startInput.focus();
      await sendKeys({ type: '1' });
      expect(picker.opened).to.be.true;
    });

    it('should open when typing in the end input', async () => {
      endInput.focus();
      await sendKeys({ type: '1' });
      expect(picker.opened).to.be.true;
    });

    it('should not open when deleting the text', async () => {
      picker.value = '2026-03-10/2026-03-15';
      startInput.focus();
      startInput.select();
      await sendKeys({ press: 'Backspace' });
      expect(picker.opened).to.be.false;
    });
  });

  describe('closing', () => {
    beforeEach(async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
    });

    it('should close on outside click', async () => {
      await clickOutside();
      expect(picker.opened).to.be.false;
    });

    it('should close on toggle button click', async () => {
      await sendMouseToElement({ type: 'click', element: getToggleButton() });
      expect(picker.opened).to.be.false;
    });

    it('should close on Cancel button click', async () => {
      await sendMouseToElement({ type: 'click', element: getButton('cancel-button') });
      expect(picker.opened).to.be.false;
    });

    it('should not close on label click', async () => {
      await sendMouseToElement({ type: 'click', element: picker.querySelector('label')! });
      expect(picker.opened).to.be.true;
    });

    it('should not close on click in the other input', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      expect(picker.opened).to.be.true;
    });

    it('should not close on click in the calendar', async () => {
      await sendMouseToElement({
        type: 'click',
        element: getOverlayContent(picker)!.querySelector('[slot="months"]')!,
      });
      expect(picker.opened).to.be.true;
    });

    describe('typed text', () => {
      let changeSpy: sinon.SinonSpy;

      beforeEach(async () => {
        changeSpy = sinon.spy();
        picker.addEventListener('change', changeSpy);
        picker.value = '2026-03-10/2026-03-15';
        startInput.select();
        await sendKeys({ type: '3/5/2026' });
      });

      it('should commit typed text on outside click', async () => {
        await clickOutside();
        expect(picker.value).to.equal('2026-03-05/2026-03-15');
        expect(changeSpy).to.be.calledOnce;
      });

      it('should commit typed text on toggle button click', async () => {
        await sendMouseToElement({ type: 'click', element: getToggleButton() });
        expect(picker.value).to.equal('2026-03-05/2026-03-15');
        expect(changeSpy).to.be.calledOnce;
      });

      it('should commit typed text on close()', () => {
        picker.close();
        expect(picker.value).to.equal('2026-03-05/2026-03-15');
        expect(changeSpy).to.be.calledOnce;
      });

      it('should discard typed text on Cancel button click', async () => {
        await sendMouseToElement({ type: 'click', element: getButton('cancel-button') });
        expect(startInput.value).to.equal('3/10/2026');
        expect(picker.value).to.equal('2026-03-10/2026-03-15');
        expect(changeSpy).to.be.not.called;
      });
    });
  });

  describe('calendar', () => {
    it('should not render the overlay content before opening', () => {
      expect(getOverlayContent(picker)).to.be.null;
    });

    it('should show the current month when opened', async () => {
      await open(picker);
      expect(getVisibleMonthTitle(picker)).to.equal(getCurrentMonthTitle());
    });

    it('should show the month of the start date when opened from the start input', async () => {
      picker.value = '2020-03-10/2020-05-15';
      await open(picker);
      expect(getVisibleMonthTitle(picker)).to.equal('March 2020');
    });

    it('should show the month of the end date when opened from the end input', async () => {
      picker.value = '2020-03-10/2020-05-15';
      endInput.focus();
      await open(picker);
      expect(getVisibleMonthTitle(picker)).to.equal('May 2020');
    });

    it('should show the month of the start date when opened from the end input without a date', async () => {
      setInputValue(startInput, '3/10/2020');
      picker.close();
      endInput.focus();
      await open(picker);
      expect(getVisibleMonthTitle(picker)).to.equal('March 2020');
    });

    it('should show the month of the end date when opened from the start input without a date', async () => {
      setInputValue(endInput, '5/15/2020');
      picker.close();
      startInput.focus();
      await open(picker);
      expect(getVisibleMonthTitle(picker)).to.equal('May 2020');
    });

    it('should show the current month when the typed text cannot be parsed', async () => {
      startInput.focus();
      setInputValue(startInput, 'foo');
      await untilOverlayRendered(picker);
      expect(getVisibleMonthTitle(picker)).to.equal(getCurrentMonthTitle());
    });

    it('should scroll to the date of the other input when it gets focus while opened', async () => {
      picker.value = '2020-03-10/2020-08-15';
      startInput.focus();
      await open(picker);
      endInput.focus();
      await untilOverlayRendered(picker);
      expect(getVisibleMonthTitle(picker)).to.equal('August 2020');
    });

    it('should not scroll when an empty input gets focus while opened', async () => {
      picker.value = '2020-03-10/2020-03-14';
      setInputValue(endInput, '');
      startInput.focus();
      await open(picker);
      endInput.focus();
      await untilOverlayRendered(picker);
      expect(getVisibleMonthTitle(picker)).to.equal('March 2020');
    });

    it('should scroll to the typed date while opened', async () => {
      picker.value = '2020-03-10/2020-05-15';
      endInput.focus();
      await open(picker);
      startInput.focus();
      setInputValue(startInput, '1/12/2020');
      await untilOverlayRendered(picker);
      expect(getVisibleMonthTitle(picker)).to.equal('January 2020');
    });

    it('should show the month of the start date again when reopened after scrolling', async () => {
      picker.value = '2020-03-10/2020-03-14';
      await open(picker);
      getOverlayContent(picker)!.scrollToDate(new Date(2021, 0, 1));
      await untilOverlayRendered(picker);
      picker.close();

      await open(picker);

      expect(getVisibleMonthTitle(picker)).to.equal('March 2020');
    });

    it('should show the current month again when reopened after navigating', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Shift+PageDown' });
      await untilOverlayRendered(picker);
      picker.close();

      await open(picker);

      expect(getVisibleMonthTitle(picker)).to.equal(getCurrentMonthTitle());
    });

    it('should use the texts from i18n', async () => {
      picker.i18n = {
        today: 'Heute',
        cancel: 'Abbrechen',
        monthNames: MONTH_NAMES.map((name) => `${name}!`),
        formatTitle: (monthName, fullYear) => `${fullYear} ${monthName}`,
      };
      await open(picker);
      const today = new Date();
      expect(getButton('today-button').textContent).to.equal('Heute');
      expect(getButton('cancel-button').textContent).to.equal('Abbrechen');
      expect(getVisibleMonthTitle(picker)).to.equal(`${today.getFullYear()} ${MONTH_NAMES[today.getMonth()]}!`);
    });

    it('should update the texts when i18n changes while opened', async () => {
      await open(picker);
      picker.i18n = { cancel: 'Abbrechen' };
      await nextUpdate(picker);
      await nextUpdate(getOverlayContent(picker)!);
      expect(getButton('cancel-button').textContent).to.equal('Abbrechen');
    });

    describe('week numbers', () => {
      function getMonthScroller() {
        return getOverlayContent(picker)!.querySelector<HTMLElement & { itemHeight: number }>('[slot="months"]')!;
      }

      function getVisibleWeekNumbers() {
        const calendars = getOverlayContent(picker)!.querySelectorAll('vaadin-month-calendar');
        return [...calendars]
          .flatMap((calendar) => [...calendar.shadowRoot!.querySelectorAll<HTMLElement>('[part~="week-number"]')])
          .filter((cell) => cell.checkVisibility());
      }

      it('should not show week numbers by default or when the week does not start on Monday', async () => {
        await open(picker);
        expect(getVisibleWeekNumbers()).to.be.empty;

        picker.showWeekNumbers = true;
        await nextUpdate(picker);
        await nextRender();
        expect(getVisibleWeekNumbers()).to.be.empty;
      });

      it('should show week numbers when the week starts on Monday', async () => {
        picker.showWeekNumbers = true;
        picker.i18n = { firstDayOfWeek: 1 };
        await open(picker);
        expect(getVisibleWeekNumbers()).to.not.be.empty;
      });

      it('should show week numbers when enabled while opened', async () => {
        picker.i18n = { firstDayOfWeek: 1 };
        await open(picker);

        picker.showWeekNumbers = true;
        await nextUpdate(picker);
        await nextRender();

        expect(getVisibleWeekNumbers()).to.not.be.empty;
      });

      it('should toggle week-numbers attribute on showWeekNumbers and i18n change', async () => {
        picker.showWeekNumbers = true;
        await nextUpdate(picker);
        expect(picker.hasAttribute('week-numbers')).to.be.false;

        picker.i18n = { firstDayOfWeek: 1 };
        await nextUpdate(picker);
        expect(picker.hasAttribute('week-numbers')).to.be.true;

        picker.showWeekNumbers = false;
        await nextUpdate(picker);
        expect(picker.hasAttribute('week-numbers')).to.be.false;
      });

      it('should treat undefined showWeekNumbers as false', async () => {
        picker.showWeekNumbers = undefined as unknown as boolean;
        await open(picker);

        expect(picker.hasAttribute('week-numbers')).to.be.false;
        expect(getVisibleWeekNumbers()).to.be.empty;
        const calendar = getOverlayContent(picker)!.querySelector('vaadin-month-calendar')!;
        const weekdays = calendar.shadowRoot!.querySelectorAll('[part~="weekday"]:not(:empty)');
        expect(weekdays).to.have.lengthOf(7);
      });

      it('should fit the months with week numbers in the calendar', async () => {
        await open(picker);
        const initialItemHeight = getMonthScroller().itemHeight;
        picker.close();
        await nextRender();

        // Week numbers make the months taller, which changes the item height defined in CSS
        picker.showWeekNumbers = true;
        picker.i18n = { firstDayOfWeek: 1 };
        await open(picker);

        const scroller = getMonthScroller();
        expect(scroller.itemHeight).to.be.above(initialItemHeight);
        const wrapper = scroller.querySelector('div[slot]')!;
        expect(wrapper.getBoundingClientRect().height).to.be.closeTo(scroller.itemHeight, 0.1);
      });
    });
  });

  describe('accessibility', () => {
    it('should toggle aria-expanded on both inputs when opened and closed', async () => {
      await open(picker);
      expect(startInput.getAttribute('aria-expanded')).to.equal('true');
      expect(endInput.getAttribute('aria-expanded')).to.equal('true');

      picker.close();
      await nextUpdate(picker);
      expect(startInput.getAttribute('aria-expanded')).to.equal('false');
      expect(endInput.getAttribute('aria-expanded')).to.equal('false');
    });

    it('should name the calendar dialog with the text from i18n', async () => {
      picker.i18n = { dialogAccessibleName: 'Kalender' };
      await open(picker);
      expect(getOverlayContent(picker)!.getAttribute('aria-label')).to.equal('Kalender');
    });

    it('should hide other elements from assistive technology while opened', async () => {
      await open(picker);
      expect(before.getAttribute('aria-hidden')).to.equal('true');
      expect(after.getAttribute('aria-hidden')).to.equal('true');
    });

    it('should not hide the inputs and the overlay content from assistive technology while opened', async () => {
      await open(picker);
      expect(startInput.hasAttribute('aria-hidden')).to.be.false;
      expect(endInput.hasAttribute('aria-hidden')).to.be.false;
      expect(getOverlayContent(picker)!.hasAttribute('aria-hidden')).to.be.false;
    });

    it('should show other elements to assistive technology again when closed', async () => {
      await open(picker);
      picker.close();
      expect(before.hasAttribute('aria-hidden')).to.be.false;
      expect(after.hasAttribute('aria-hidden')).to.be.false;
    });

    it('should show other elements to assistive technology again when removed while opened', async () => {
      await open(picker);
      picker.remove();
      expect(before.hasAttribute('aria-hidden')).to.be.false;
      expect(after.hasAttribute('aria-hidden')).to.be.false;
    });
  });

  describe('focus', () => {
    let validatedSpy: sinon.SinonSpy;

    beforeEach(() => {
      validatedSpy = sinon.spy();
      picker.addEventListener('validated', validatedSpy);
    });

    it('should focus the start input when opened without a focused input', async () => {
      await open(picker);
      expect(document.activeElement).to.equal(startInput);
    });

    it('should focus the start input when opened after the field lost focus', async () => {
      endInput.focus();
      after.focus();
      await open(picker);
      expect(document.activeElement).to.equal(startInput);
    });

    it('should keep focus in the end input when opened from it', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      expect(document.activeElement).to.equal(endInput);
    });

    it('should move focus to the other input on click while opened', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await sendMouseToElement({ type: 'click', element: endInput });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should keep focus in the end input on label click while opened', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      await sendMouseToElement({ type: 'click', element: picker.querySelector('label')! });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should keep focus in the input on outside mousedown', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      await sendMouse({ type: 'move', position: [700, 500] });
      await sendMouse({ type: 'down' });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should keep focus in the input when closed with an outside click', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      await clickOutside();
      expect(document.activeElement).to.equal(endInput);
    });

    it('should return focus to the input when closed with the Cancel button', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      await sendMouseToElement({ type: 'click', element: getButton('cancel-button') });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should return focus to the last focused input when closed with focus in the calendar', async () => {
      startInput.focus();
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      picker.close();
      expect(document.activeElement).to.equal(endInput);
    });

    it('should not move focus to the field when closed after focus moved elsewhere', async () => {
      await open(picker);
      after.focus();
      picker.close();
      expect(document.activeElement).to.equal(after);
    });

    it('should remove focused attribute when focus moves elsewhere while opened', async () => {
      await open(picker);
      after.focus();
      expect(picker.hasAttribute('focused')).to.be.false;
    });

    it('should keep focused attribute while focus is in the calendar', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(picker.hasAttribute('focused')).to.be.true;
    });

    it('should not validate when focus moves to the calendar', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(validatedSpy).to.be.not.called;
    });

    it('should not validate when closed with focus returning to the input', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      picker.close();
      expect(validatedSpy).to.be.not.called;
    });

    it('should validate once when focus moves elsewhere while opened', async () => {
      await open(picker);
      after.focus();
      picker.close();
      expect(validatedSpy).to.be.calledOnce;
    });

    it('should keep focused attribute when the focused date loses focus to no other element', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      // Happens when the focused date is scrolled out of view
      (getDeepActiveElement() as HTMLElement).blur();
      expect(picker.hasAttribute('focused')).to.be.true;
    });

    it('should not commit typed dates when the focused date loses focus to no other element', async () => {
      const valueChangedSpy = sinon.spy();
      const changeSpy = sinon.spy();
      picker.addEventListener('value-changed', valueChangedSpy);
      picker.addEventListener('change', changeSpy);

      startInput.focus();
      await sendKeys({ type: '1/1/2026' });
      endInput.focus();
      await sendKeys({ type: '1/5/2026' });
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      // Happens when the focused date is scrolled out of view
      (getDeepActiveElement() as HTMLElement).blur();

      expect(valueChangedSpy).to.be.not.called;
      expect(changeSpy).to.be.not.called;
      expect(validatedSpy).to.be.not.called;
    });

    it('should not set focus-ring when opened and closed with the mouse', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await clickOutside();
      expect(picker.hasAttribute('focus-ring')).to.be.false;
    });

    it('should set focus-ring when focus moves to the calendar with the keyboard after opening with the mouse', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Tab' });
      await untilOverlayRendered(picker);
      expect(picker.hasAttribute('focus-ring')).to.be.true;
    });

    it('should keep focus-ring when focus returns from the calendar on outside click', async () => {
      before.focus();
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await clickOutside();
      expect(document.activeElement).to.equal(startInput);
      expect(picker.hasAttribute('focus-ring')).to.be.true;
    });
  });
});
