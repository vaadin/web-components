import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';
import {
  clickDate,
  getFocusedDate,
  getOverlayContent,
  isSameDay,
  open,
  setInputValue,
  untilOverlayRendered,
} from './helpers.js';

describe('overlay keyboard', () => {
  let wrapper: HTMLElement;
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;

  function getButton(slot: 'today-button' | 'cancel-button') {
    return getOverlayContent(picker)!.querySelector<HTMLElement>(`[slot="${slot}"]`)!;
  }

  beforeEach(async () => {
    wrapper = fixtureSync(`
      <div>
        <vaadin-date-range-picker></vaadin-date-range-picker>
        <button>After</button>
      </div>
    `);
    picker = wrapper.querySelector('vaadin-date-range-picker')!;
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
  });

  afterEach(async () => {
    await resetMouse();
  });

  describe('arrow keys', () => {
    ['ArrowDown', 'ArrowUp'].forEach((key) => {
      it(`should open on ${key} in the start input`, async () => {
        startInput.focus();
        await sendKeys({ press: key });
        expect(picker.opened).to.be.true;
      });

      it(`should open on ${key} in the end input`, async () => {
        endInput.focus();
        await sendKeys({ press: key });
        expect(picker.opened).to.be.true;
      });

      it(`should focus today in the calendar when opened with ${key}`, async () => {
        startInput.focus();
        await sendKeys({ press: key });
        await untilOverlayRendered(picker);
        expect(isSameDay(getFocusedDate(), new Date())).to.be.true;
      });

      it(`should focus today in the calendar on ${key} when already opened`, async () => {
        startInput.focus();
        await open(picker);
        await sendKeys({ press: key });
        await untilOverlayRendered(picker);
        expect(isSameDay(getFocusedDate(), new Date())).to.be.true;
      });
    });

    it('should focus the date of the active input when opened with ArrowDown', async () => {
      picker.value = '2020-03-10/2020-04-15';
      endInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 3, 15))).to.be.true;
    });

    it('should focus the typed date on ArrowDown when already opened', async () => {
      startInput.focus();
      await open(picker);
      setInputValue(startInput, '3/12/2020');
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 12))).to.be.true;
    });

    it('should focus the date of the other input on ArrowDown after focusing it while opened', async () => {
      picker.value = '2020-03-10/2020-03-14';
      startInput.focus();
      await open(picker);
      endInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 14))).to.be.true;
    });

    it('should keep the focused date on ArrowDown after focusing an empty input while opened', async () => {
      picker.value = '2020-03-10/2020-03-14';
      setInputValue(endInput, '');
      startInput.focus();
      await open(picker);
      endInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 10))).to.be.true;
    });

    it('should focus the date of the other input on ArrowDown after picking the start', async () => {
      picker.value = '2020-03-10/2020-03-14';
      startInput.focus();
      await open(picker);
      await clickDate(picker, new Date(2020, 2, 8));
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 14))).to.be.true;
    });

    it('should focus the picked date on ArrowDown after picking the start of a new range', async () => {
      picker.value = '2020-03-10/2020-03-14';
      startInput.focus();
      await open(picker);
      await clickDate(picker, new Date(2020, 2, 16));
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 16))).to.be.true;
    });

    it('should keep the focused date when the value is set while focus is in the calendar', async () => {
      picker.value = '2020-03-10/2020-03-14';
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'PageDown' });
      await untilOverlayRendered(picker);
      picker.value = '2020-01-05/2020-01-20';
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 3, 10))).to.be.true;
    });

    it('should not open on ArrowDown when read-only', async () => {
      picker.readonly = true;
      await nextUpdate(picker);
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      expect(picker.opened).to.be.false;
    });

    it('should keep focus in the input when opened after ArrowDown was pressed while read-only', async () => {
      picker.readonly = true;
      await nextUpdate(picker);
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      picker.readonly = false;
      await nextUpdate(picker);
      picker.open();
      await untilOverlayRendered(picker);
      expect(document.activeElement).to.equal(startInput);
    });

    it('should focus today again when reopened after navigating in the calendar', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Escape' });
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date())).to.be.true;
    });

    it('should not move the caret of the input on ArrowUp', async () => {
      startInput.focus();
      await sendKeys({ type: '12' });
      picker.close();
      await nextUpdate(picker);
      await sendKeys({ press: 'ArrowUp' });
      expect(startInput.selectionStart).to.equal(startInput.value.length);
    });
  });

  describe('Tab', () => {
    beforeEach(async () => {
      picker.value = '2020-03-10/2020-03-14';
      startInput.focus();
      await open(picker);
    });

    it('should move focus from the start input to the end input on Tab', async () => {
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should move focus from the end input to the calendar on Tab', async () => {
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Tab' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 14))).to.be.true;
    });

    it('should move focus from the start input to the Cancel button on Shift+Tab', async () => {
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(getButton('cancel-button'));
    });

    it('should move focus from the Cancel button to the start input on Tab', async () => {
      await sendKeys({ press: 'Shift+Tab' });
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(startInput);
    });

    it('should select the text of the start input when focus moves to it from the Cancel button', async () => {
      await sendKeys({ press: 'Shift+Tab' });
      await sendKeys({ press: 'Tab' });
      expect(startInput.selectionStart).to.equal(0);
      expect(startInput.selectionEnd).to.equal(startInput.value.length);
    });

    it('should move focus from the calendar to the end input on Shift+Tab', async () => {
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should move focus from the end input to the start input on Shift+Tab', async () => {
      endInput.focus();
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(startInput);
    });

    it('should stay opened while focus moves through the field', async () => {
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Tab' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(startInput);
      expect(picker.opened).to.be.true;
    });

    it('should move focus out of the field on Tab in the end input when closed', async () => {
      picker.close();
      endInput.focus();
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(wrapper.querySelector('button'));
    });
  });

  describe('Escape', () => {
    let keydownSpy: sinon.SinonSpy;

    beforeEach(() => {
      keydownSpy = sinon.spy();
      wrapper.addEventListener('keydown', keydownSpy);
    });

    it('should close on Escape in the input', async () => {
      endInput.focus();
      await sendKeys({ type: '1' });
      await sendKeys({ press: 'Escape' });
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(endInput);
    });

    it('should close on Escape in the calendar and return focus to the input', async () => {
      endInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Escape' });
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(endInput);
    });

    it('should close on Escape on the Cancel button and return focus to the input', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Escape' });
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(startInput);
    });

    it('should not propagate the Escape keydown event that closes the overlay', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      keydownSpy.resetHistory();
      await sendKeys({ press: 'Escape' });
      expect(keydownSpy).to.be.not.called;
    });

    it('should propagate the Escape keydown event when closed', async () => {
      startInput.focus();
      await sendKeys({ press: 'Escape' });
      expect(keydownSpy).to.be.calledOnce;
    });

    it('should discard typed text on Escape', async () => {
      const changeSpy = sinon.spy();
      picker.addEventListener('change', changeSpy);
      picker.value = '2026-03-10/2026-03-15';
      startInput.focus();
      startInput.select();
      await sendKeys({ type: '3/5/2026' });
      await sendKeys({ press: 'Escape' });
      expect(startInput.value).to.equal('3/10/2026');
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
      expect(changeSpy).to.be.not.called;
    });

    it('should revert typed text on Escape when closed', async () => {
      const changeSpy = sinon.spy();
      picker.addEventListener('change', changeSpy);
      picker.value = '2026-03-10/2026-03-15';
      startInput.focus();
      startInput.select();
      await sendKeys({ press: 'Backspace' });
      expect(picker.opened).to.be.false;
      await sendKeys({ press: 'Escape' });
      expect(startInput.value).to.equal('3/10/2026');
      expect(changeSpy).to.be.not.called;
    });
  });

  describe('Enter', () => {
    let changeSpy: sinon.SinonSpy;

    beforeEach(async () => {
      changeSpy = sinon.spy();
      picker.addEventListener('change', changeSpy);
      startInput.focus();
      await sendKeys({ type: '3/10/2026' });
      await sendKeys({ press: 'Tab' });
      await sendKeys({ type: '3/15/2026' });
      await untilOverlayRendered(picker);
    });

    it('should close on Enter in the input', async () => {
      await sendKeys({ press: 'Enter' });
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(endInput);
    });

    it('should commit typed text on Enter in the input while opened', async () => {
      await sendKeys({ press: 'Enter' });
      expect(picker.value).to.equal('2026-03-10/2026-03-15');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should not commit typed text on Enter on the Cancel button', async () => {
      await sendKeys({ press: 'Tab' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'Enter' });
      expect(picker.opened).to.be.false;
      expect(changeSpy).to.be.not.called;
    });
  });
});
