import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';
import { getRangeParts, hoverDate, open, openWithTypedDates, setInputValue, untilOverlayRendered } from './helpers.js';

describe('overlay range', () => {
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;
  let after: HTMLButtonElement;

  beforeEach(async () => {
    const wrapper = fixtureSync(`
      <div>
        <vaadin-date-range-picker value="2020-03-10/2020-03-14"></vaadin-date-range-picker>
        <button>After</button>
      </div>
    `);
    [picker, after] = wrapper.children as unknown as [DateRangePicker, HTMLButtonElement];
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
  });

  describe('display', () => {
    it('should display the range of the value', async () => {
      await open(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 9))).to.be.empty;
      expect(getRangeParts(picker, new Date(2020, 2, 10))).to.include.members(['range-start', 'in-range']);
      expect(getRangeParts(picker, new Date(2020, 2, 12))).to.have.members(['in-range']);
      expect(getRangeParts(picker, new Date(2020, 2, 14))).to.include.members(['range-end', 'in-range']);
      expect(getRangeParts(picker, new Date(2020, 2, 15))).to.be.empty;
    });

    it('should not display a range when the field is empty', async () => {
      picker.value = '';
      await open(picker);
      expect(getRangeParts(picker, new Date())).to.be.empty;
    });

    it('should update the range when the value is set while opened', async () => {
      await open(picker);
      picker.value = '2020-03-12/2020-03-20';
      await untilOverlayRendered(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 10))).to.be.empty;
      expect(getRangeParts(picker, new Date(2020, 2, 12))).to.include('range-start');
      expect(getRangeParts(picker, new Date(2020, 2, 20))).to.include('range-end');
    });

    it('should update the start of the range while typing in the start input', async () => {
      startInput.focus();
      setInputValue(startInput, '3/5/2020');
      await untilOverlayRendered(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 5))).to.include.members(['range-start', 'in-range']);
      expect(getRangeParts(picker, new Date(2020, 2, 10))).to.have.members(['in-range']);
      expect(picker.value).to.equal('2020-03-10/2020-03-14');
    });

    it('should update the end of the range while typing in the end input', async () => {
      endInput.focus();
      setInputValue(endInput, '3/20/2020');
      await untilOverlayRendered(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 14))).to.have.members(['in-range']);
      expect(getRangeParts(picker, new Date(2020, 2, 20))).to.include.members(['range-end', 'in-range']);
      expect(picker.value).to.equal('2020-03-10/2020-03-14');
    });

    it('should only display the end when the text of the start input cannot be parsed', async () => {
      startInput.focus();
      setInputValue(startInput, 'foo');
      await untilOverlayRendered(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 10))).to.be.empty;
      expect(getRangeParts(picker, new Date(2020, 2, 12))).to.be.empty;
      expect(getRangeParts(picker, new Date(2020, 2, 14))).to.have.members(['range-end']);
    });

    it('should only display the start when the end input is cleared', async () => {
      await open(picker);
      endInput.focus();
      setInputValue(endInput, '');
      await untilOverlayRendered(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 10))).to.have.members(['range-start']);
      expect(getRangeParts(picker, new Date(2020, 2, 12))).to.be.empty;
      expect(getRangeParts(picker, new Date(2020, 2, 14))).to.be.empty;
    });
  });

  describe('active input', () => {
    it('should set active-input attribute to start by default', () => {
      expect(picker.getAttribute('active-input')).to.equal('start');
    });

    it('should set active-input attribute to the focused input', () => {
      endInput.focus();
      expect(picker.getAttribute('active-input')).to.equal('end');

      startInput.focus();
      expect(picker.getAttribute('active-input')).to.equal('start');
    });

    it('should keep active-input attribute while focus is in the calendar', async () => {
      endInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(picker.getAttribute('active-input')).to.equal('end');
    });

    it('should set active-input attribute to start when the field loses focus', () => {
      endInput.focus();
      after.focus();
      expect(picker.getAttribute('active-input')).to.equal('start');
    });

    it('should mark the start of the range as active when the start input is active', async () => {
      await open(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 10))).to.include('active-range-end');
      expect(getRangeParts(picker, new Date(2020, 2, 14))).to.not.include('active-range-end');
    });

    it('should mark the end of the range as active when the end input gets focus', async () => {
      await open(picker);
      endInput.focus();
      await nextUpdate(picker);
      expect(getRangeParts(picker, new Date(2020, 2, 10))).to.not.include('active-range-end');
      expect(getRangeParts(picker, new Date(2020, 2, 14))).to.include('active-range-end');
    });
  });

  describe('preview', () => {
    function march(day: number) {
      return new Date(2020, 2, day);
    }

    /**
     * Opens the calendar with March 10, 2020 as the only date, and moves focus from the end input to that date.
     */
    async function focusCalendarWithStart() {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
    }

    afterEach(async () => {
      await resetMouse();
    });

    it('should extend the range to the hovered date when picking the end', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await hoverDate(picker, march(14));
      expect(getRangeParts(picker, march(10))).to.have.members(['range-start', 'in-range']);
      expect(getRangeParts(picker, march(12))).to.have.members(['in-range']);
      expect(getRangeParts(picker, march(14))).to.have.members(['range-end', 'in-range', 'active-range-end']);
    });

    it('should show the hovered date as a new start when it is before the start', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await hoverDate(picker, march(8));
      expect(getRangeParts(picker, march(8))).to.have.members(['range-start', 'active-range-end']);
      expect(getRangeParts(picker, march(10))).to.be.empty;
    });

    it('should extend the range back to the hovered date when picking the start', async () => {
      await openWithTypedDates(picker, '', '3/14/2020', 'start');
      await hoverDate(picker, march(10));
      expect(getRangeParts(picker, march(10))).to.have.members(['range-start', 'in-range', 'active-range-end']);
      expect(getRangeParts(picker, march(12))).to.have.members(['in-range']);
      expect(getRangeParts(picker, march(14))).to.have.members(['range-end', 'in-range']);
    });

    it('should show the hovered date as a new start when it is after the end', async () => {
      await openWithTypedDates(picker, '', '3/14/2020', 'start');
      await hoverDate(picker, march(16));
      expect(getRangeParts(picker, march(16))).to.have.members(['range-start', 'active-range-end']);
      expect(getRangeParts(picker, march(14))).to.be.empty;
    });

    it('should follow the hovered date', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await hoverDate(picker, march(14));
      await hoverDate(picker, march(12));
      expect(getRangeParts(picker, march(12))).to.include('range-end');
      expect(getRangeParts(picker, march(14))).to.be.empty;
    });

    it('should remove the preview when the pointer leaves the calendar', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await hoverDate(picker, march(14));
      await sendMouseToElement({ type: 'move', element: startInput });
      await nextRender();
      expect(getRangeParts(picker, march(10))).to.have.members(['range-start']);
      expect(getRangeParts(picker, march(14))).to.be.empty;
    });

    it('should keep a complete range on display when hovering another date', async () => {
      await openWithTypedDates(picker, '3/10/2020', '3/14/2020', 'end');
      await hoverDate(picker, march(18));
      expect(getRangeParts(picker, march(14))).to.have.members(['range-end', 'in-range', 'active-range-end']);
      expect(getRangeParts(picker, march(18))).to.be.empty;
    });

    it('should not preview when the active input has the only date', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'start');
      await hoverDate(picker, march(14));
      expect(getRangeParts(picker, march(10))).to.have.members(['range-start', 'active-range-end']);
      expect(getRangeParts(picker, march(14))).to.be.empty;
    });

    it('should not preview when the field is empty', async () => {
      const date = new Date();
      await openWithTypedDates(picker, '', '', 'start');
      await hoverDate(picker, date);
      expect(getRangeParts(picker, date)).to.be.empty;
    });

    it('should extend the range to the focused date while the calendar has focus', async () => {
      await focusCalendarWithStart();
      await sendKeys({ press: 'ArrowRight' });
      await sendKeys({ press: 'ArrowRight' });
      await untilOverlayRendered(picker);
      expect(getRangeParts(picker, march(10))).to.have.members(['range-start', 'in-range']);
      expect(getRangeParts(picker, march(12))).to.have.members(['range-end', 'in-range', 'active-range-end']);
    });

    it('should preview the hovered date instead of the focused date', async () => {
      await focusCalendarWithStart();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(getRangeParts(picker, march(17))).to.include('range-end');
      await hoverDate(picker, march(14));
      expect(getRangeParts(picker, march(14))).to.have.members(['range-end', 'in-range', 'active-range-end']);
      expect(getRangeParts(picker, march(17))).to.be.empty;
    });

    it('should not preview the focused date while an input has focus', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      expect(getRangeParts(picker, march(10))).to.have.members(['range-start']);
    });

    it('should remove the preview of the focused date when focus returns to the input', async () => {
      await focusCalendarWithStart();
      await sendKeys({ press: 'ArrowRight' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Shift+Tab' });
      await nextRender();
      expect(getRangeParts(picker, march(10))).to.have.members(['range-start']);
      expect(getRangeParts(picker, march(11))).to.be.empty;
    });
  });
});
