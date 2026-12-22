import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouse, sendMouseToElement, setViewport } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';
import {
  clickDate,
  getDateCell,
  getFocusedDate,
  getOverlayContent,
  isSameDay,
  open,
  openWithTypedDates,
  untilOverlayRendered,
} from './helpers.js';

describe('overlay pick', () => {
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;
  let changeSpy: sinon.SinonSpy;

  function march(day: number) {
    return new Date(2020, 2, day);
  }

  function expectInputs(start: string, end: string) {
    expect(startInput.value).to.equal(start);
    expect(endInput.value).to.equal(end);
  }

  function getButton(slot: 'today-button' | 'cancel-button') {
    return getOverlayContent(picker)!.querySelector<HTMLElement>(`[slot="${slot}"]`)!;
  }

  // A position that is outside of the field and the overlay
  async function clickOutside() {
    await sendMouse({ type: 'click', position: [700, 500] });
  }

  beforeEach(async () => {
    picker = fixtureSync('<vaadin-date-range-picker></vaadin-date-range-picker>');
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
    changeSpy = sinon.spy();
    picker.addEventListener('change', changeSpy);
  });

  afterEach(async () => {
    await resetMouse();
  });

  it('should pick both dates one after the other', async () => {
    await openWithTypedDates(picker, '3/1/2020', '', 'start');
    await clickDate(picker, march(10));
    await clickDate(picker, march(14));
    expect(picker.opened).to.be.false;
    expect(picker.value).to.equal('2020-03-10/2020-03-14');
  });

  describe('start input active', () => {
    it('should start a new range when the field is empty', async () => {
      const date = new Date();
      startInput.focus();
      await open(picker);
      await clickDate(picker, date);
      expect(isSameDay(new Date(Date.parse(startInput.value)), date)).to.be.true;
      expect(endInput.value).to.equal('');
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(document.activeElement).to.equal(endInput);
    });

    it('should set the start and keep the end when the date is before the end', async () => {
      await openWithTypedDates(picker, '3/10/2020', '3/14/2020', 'start');
      await clickDate(picker, march(12));
      expectInputs('3/12/2020', '3/14/2020');
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(document.activeElement).to.equal(endInput);
    });

    it('should set the start and keep the end when the date is the end', async () => {
      await openWithTypedDates(picker, '3/10/2020', '3/14/2020', 'start');
      await clickDate(picker, march(14));
      expectInputs('3/14/2020', '3/14/2020');
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(document.activeElement).to.equal(endInput);
    });

    it('should start a new range when the date is after the end', async () => {
      await openWithTypedDates(picker, '3/10/2020', '3/14/2020', 'start');
      await clickDate(picker, march(16));
      expectInputs('3/16/2020', '');
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(document.activeElement).to.equal(endInput);
    });

    it('should keep the text of the end input that cannot be parsed when setting the start', async () => {
      await openWithTypedDates(picker, '3/1/2020', 'foo', 'start');
      await clickDate(picker, march(10));
      expectInputs('3/10/2020', 'foo');
      expect(document.activeElement).to.equal(endInput);
    });
  });

  describe('end input active', () => {
    it('should set the end and close when the date is after the start', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await clickDate(picker, march(14));
      expectInputs('3/10/2020', '3/14/2020');
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(endInput);
    });

    it('should set the end and close when the date is the start', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await clickDate(picker, march(10));
      expectInputs('3/10/2020', '3/10/2020');
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(endInput);
    });

    it('should replace the end and close when the date is after the start', async () => {
      await openWithTypedDates(picker, '3/10/2020', '3/14/2020', 'end');
      await clickDate(picker, march(12));
      expectInputs('3/10/2020', '3/12/2020');
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(endInput);
    });

    it('should start a new range when the date is before the start', async () => {
      await openWithTypedDates(picker, '3/10/2020', '3/14/2020', 'end');
      await clickDate(picker, march(8));
      expectInputs('3/8/2020', '');
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(document.activeElement).to.equal(endInput);
    });

    it('should set the end and continue with the start input when there is no start', async () => {
      await openWithTypedDates(picker, '', '3/14/2020', 'end');
      await clickDate(picker, march(12));
      expectInputs('', '3/12/2020');
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('start');
      expect(document.activeElement).to.equal(startInput);
    });

    it('should keep the text of the start input that cannot be parsed when setting the end', async () => {
      await openWithTypedDates(picker, 'foo', '3/20/2020', 'end');
      await clickDate(picker, march(14));
      expectInputs('foo', '3/14/2020');
      expect(document.activeElement).to.equal(startInput);
      expect(picker.value).to.equal('');
    });
  });

  describe('keyboard', () => {
    describe('with a start date', () => {
      beforeEach(async () => {
        await openWithTypedDates(picker, '3/10/2020', '', 'end');
        await sendKeys({ press: 'ArrowDown' });
        await untilOverlayRendered(picker);
        await sendKeys({ press: 'ArrowRight' });
        await untilOverlayRendered(picker);
      });

      it('should pick the focused date and close on Enter', async () => {
        await sendKeys({ press: 'Enter' });
        expect(picker.opened).to.be.false;
        expect(picker.value).to.equal('2020-03-10/2020-03-11');
        expect(document.activeElement).to.equal(endInput);
      });

      it('should not propagate the Enter keydown event that picks a date', async () => {
        const keydownSpy = sinon.spy();
        picker.parentElement!.addEventListener('keydown', keydownSpy);
        await sendKeys({ press: 'Enter' });
        expect(keydownSpy).to.be.not.called;
      });

      it('should pick the focused date and stay opened on Space', async () => {
        await sendKeys({ press: 'Space' });
        expect(picker.opened).to.be.true;
        expectInputs('3/10/2020', '3/11/2020');
        expect(isSameDay(getFocusedDate(), march(11))).to.be.true;
      });

      it('should stay opened and move focus to the end input on Enter when starting a new range', async () => {
        await sendKeys({ press: 'ArrowLeft' });
        await sendKeys({ press: 'ArrowLeft' });
        await untilOverlayRendered(picker);
        await sendKeys({ press: 'Enter' });
        expectInputs('3/9/2020', '');
        expect(picker.opened).to.be.true;
        expect(document.activeElement).to.equal(endInput);
      });
    });

    it('should keep the end when picking today as the end and then as the start', async () => {
      endInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Enter' });
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Enter' });
      expect(endInput.value).to.not.equal('');
      expect(startInput.value).to.equal(endInput.value);
    });
  });

  describe('Today button', () => {
    it('should pick today as the start', async () => {
      startInput.focus();
      await open(picker);
      getButton('today-button').click();
      expect(isSameDay(new Date(Date.parse(startInput.value)), new Date())).to.be.true;
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
    });

    it('should pick today as the end and close', async () => {
      startInput.focus();
      await open(picker);
      getButton('today-button').click();
      getButton('today-button').click();
      expect(picker.opened).to.be.false;
      expect(picker.value).to.not.equal('');
    });

    it('should not pick today when another month is in view', async () => {
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      getButton('today-button').click();
      expectInputs('3/10/2020', '');
    });
  });

  describe('complete range', () => {
    it('should fire change after the value has changed and the field is validated', async () => {
      const valueChangedSpy = sinon.spy();
      const validatedSpy = sinon.spy();
      picker.addEventListener('value-changed', valueChangedSpy);
      picker.addEventListener('validated', validatedSpy);
      await openWithTypedDates(picker, '3/10/2020', '', 'end');
      await clickDate(picker, march(14));
      expect(picker.value).to.equal('2020-03-10/2020-03-14');
      expect(valueChangedSpy).to.be.calledOnce;
      expect(validatedSpy).to.be.calledOnce;
      expect(changeSpy).to.be.calledOnce;
      expect(changeSpy).to.be.calledAfter(valueChangedSpy);
      expect(changeSpy).to.be.calledAfter(validatedSpy);
    });

    it('should commit the range while opened when a picked start completes it', async () => {
      picker.value = '2020-03-10/2020-03-14';
      startInput.focus();
      await open(picker);
      await clickDate(picker, march(8));
      expect(picker.opened).to.be.true;
      expect(picker.value).to.equal('2020-03-08/2020-03-14');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should not fire change when the picked range is the same as the value', async () => {
      picker.value = '2020-03-10/2020-03-14';
      endInput.focus();
      await open(picker);
      await clickDate(picker, march(14));
      expect(picker.opened).to.be.false;
      expect(changeSpy).to.be.not.called;
    });

    it('should fire change when a value-changed listener corrects the picked range', async () => {
      picker.value = '2020-03-10/2020-03-14';
      picker.addEventListener('value-changed', () => {
        if (picker.value === '2020-03-10/2020-03-15') {
          picker.value = '2020-03-10/2020-03-16';
        }
      });
      endInput.focus();
      await open(picker);
      await clickDate(picker, march(15));
      expect(picker.opened).to.be.false;
      expectInputs('3/10/2020', '3/16/2020');
      expect(picker.value).to.equal('2020-03-10/2020-03-16');
      expect(changeSpy).to.be.calledOnce;
    });

    describe('picked with Space', () => {
      beforeEach(async () => {
        picker.value = '2020-03-10/2020-03-14';
        endInput.focus();
        await sendKeys({ press: 'ArrowDown' });
        await untilOverlayRendered(picker);
        await sendKeys({ press: 'ArrowRight' });
        await untilOverlayRendered(picker);
        await sendKeys({ press: 'Space' });
      });

      it('should commit the range while opened', () => {
        expect(picker.opened).to.be.true;
        expectInputs('3/10/2020', '3/15/2020');
        expect(picker.value).to.equal('2020-03-10/2020-03-15');
        expect(changeSpy).to.be.calledOnce;
      });

      it('should commit the range of another pick with Space', async () => {
        await sendKeys({ press: 'ArrowRight' });
        await untilOverlayRendered(picker);
        await sendKeys({ press: 'Space' });
        expect(picker.value).to.equal('2020-03-10/2020-03-16');
        expect(changeSpy).to.be.calledTwice;
      });

      it('should not fire change again on outside click', async () => {
        await clickOutside();
        expect(picker.opened).to.be.false;
        expect(picker.value).to.equal('2020-03-10/2020-03-15');
        expect(changeSpy).to.be.calledOnce;
      });

      it('should keep the picked range on Escape', async () => {
        await sendKeys({ press: 'Escape' });
        expect(picker.opened).to.be.false;
        expectInputs('3/10/2020', '3/15/2020');
        expect(picker.value).to.equal('2020-03-10/2020-03-15');
        expect(changeSpy).to.be.calledOnce;
      });
    });
  });

  describe('incomplete range', () => {
    beforeEach(async () => {
      picker.value = '2020-03-10/2020-03-14';
      startInput.focus();
      await open(picker);
      await clickDate(picker, march(16));
    });

    it('should not change the value while opened', () => {
      expectInputs('3/16/2020', '');
      expect(picker.value).to.equal('2020-03-10/2020-03-14');
      expect(changeSpy).to.be.not.called;
    });

    it('should commit the picked date and clear the value on outside click', async () => {
      await clickOutside();
      expect(picker.opened).to.be.false;
      expectInputs('3/16/2020', '');
      expect(picker.value).to.equal('');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should commit the picked date and clear the value on Enter in the input', async () => {
      await sendKeys({ press: 'Enter' });
      expect(picker.opened).to.be.false;
      expectInputs('3/16/2020', '');
      expect(picker.value).to.equal('');
      expect(changeSpy).to.be.calledOnce;
    });

    it('should discard the picked date on Escape', async () => {
      await sendKeys({ press: 'Escape' });
      expect(picker.opened).to.be.false;
      expectInputs('3/10/2020', '3/14/2020');
      expect(picker.value).to.equal('2020-03-10/2020-03-14');
      expect(changeSpy).to.be.not.called;
    });
  });

  describe('fullscreen', () => {
    let width: number;
    let height: number;

    before(() => {
      width = window.innerWidth;
      height = window.innerHeight;
    });

    beforeEach(async () => {
      await setViewport({ width: 420, height });
      await nextRender();
      picker.value = '2020-03-10/2020-03-14';
    });

    afterEach(async () => {
      await setViewport({ width, height });
    });

    it('should keep focus on the picked date when a click sets the start', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await clickDate(picker, march(9));
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(document.activeElement).to.not.equal(endInput);
      expect(isSameDay(getFocusedDate(), march(9))).to.be.true;
      expect(getDateCell(picker, march(9))!.getAttribute('part')).to.contain('focused');
    });

    it('should keep focus on the picked date when Enter sets the start', async () => {
      startInput.focus();
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'ArrowLeft' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Enter' });
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(document.activeElement).to.not.equal(endInput);
      expect(isSameDay(getFocusedDate(), march(9))).to.be.true;
      expect(getDateCell(picker, march(9))!.getAttribute('part')).to.contain('focused');
    });

    it('should not focus an input when a click completes the range', async () => {
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      await clickDate(picker, march(20));
      expect(picker.opened).to.be.false;
      expect(picker.value).to.equal('2020-03-10/2020-03-20');
      expect(document.activeElement).to.not.equal(startInput);
      expect(document.activeElement).to.not.equal(endInput);
      expect(picker.hasAttribute('focused')).to.be.false;
    });
  });
});
