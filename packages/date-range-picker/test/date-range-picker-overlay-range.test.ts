import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';
import { getRangeParts, open, setInputValue, untilOverlayRendered } from './helpers.js';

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
});
