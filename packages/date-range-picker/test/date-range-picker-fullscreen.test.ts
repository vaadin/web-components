import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouse, sendMouseToElement, setViewport } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';
import {
  getDateCell,
  getFocusedDate,
  getOverlayContent,
  getOverlayPart,
  isSameDay,
  open,
  untilOverlayRendered,
} from './helpers.js';

describe('fullscreen', () => {
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;
  let button: HTMLButtonElement;
  let width: number;
  let height: number;

  // A position on the backdrop, above the overlay
  async function clickBackdrop() {
    const { top } = getOverlayPart(picker).getBoundingClientRect();
    await sendMouse({ type: 'click', position: [200, Math.round(top / 2)] });
  }

  before(() => {
    width = window.innerWidth;
    height = window.innerHeight;
  });

  beforeEach(async () => {
    await setViewport({ width: 420, height });
    const wrapper = fixtureSync(`
      <div>
        <button>Before</button>
        <vaadin-date-range-picker label="Trip dates"></vaadin-date-range-picker>
      </div>
    `);
    [button, picker] = wrapper.children as unknown as [HTMLButtonElement, DateRangePicker];
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
  });

  afterEach(async () => {
    await resetMouse();
    await setViewport({ width, height });
  });

  describe('layout', () => {
    it('should show the overlay across the viewport width when the viewport is small', async () => {
      await open(picker);
      expect(getOverlayPart(picker).getBoundingClientRect().width).to.equal(window.innerWidth);
    });

    it('should show the overlay at the bottom of the viewport when the viewport is small', async () => {
      await open(picker);
      expect(getOverlayPart(picker).getBoundingClientRect().bottom).to.equal(window.innerHeight);
    });

    it('should not show the overlay across the viewport width when the viewport is large', async () => {
      await setViewport({ width: 500, height });
      await open(picker);
      expect(getOverlayPart(picker).getBoundingClientRect().width).to.be.below(window.innerWidth);
    });

    it('should show the toolbar above the calendar when the viewport is small', async () => {
      await open(picker);
      const content = getOverlayContent(picker)!;
      const toolbar = content.shadowRoot!.querySelector('[part~="toolbar"]')!;
      const months = content.querySelector('[slot="months"]')!;
      expect(toolbar.getBoundingClientRect().bottom).to.be.at.most(months.getBoundingClientRect().top);
    });
  });

  describe('pointer', () => {
    let validatedSpy: sinon.SinonSpy;

    beforeEach(() => {
      validatedSpy = sinon.spy();
      picker.addEventListener('validated', validatedSpy);
    });

    [
      { name: 'start input', getElement: () => startInput },
      { name: 'end input', getElement: () => endInput },
      { name: 'label', getElement: () => picker.querySelector('label')! },
      { name: 'toggle button', getElement: () => picker.shadowRoot!.querySelector('[part~="toggle-button"]')! },
    ].forEach(({ name, getElement }) => {
      it(`should open on ${name} click`, async () => {
        await sendMouseToElement({ type: 'click', element: getElement() });
        expect(picker.opened).to.be.true;
      });

      it(`should focus today in the calendar on ${name} click`, async () => {
        await sendMouseToElement({ type: 'click', element: getElement() });
        await untilOverlayRendered(picker);
        expect(isSameDay(getFocusedDate(), new Date())).to.be.true;
      });
    });

    it('should focus the end date in the calendar on end input click', async () => {
      picker.value = '2020-03-10/2020-03-14';
      await sendMouseToElement({ type: 'click', element: endInput });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 14))).to.be.true;
    });

    it('should not change the active input on end input click when read-only', async () => {
      picker.readonly = true;
      await nextUpdate(picker);
      await sendMouseToElement({ type: 'click', element: endInput });
      expect(picker.getAttribute('active-input')).to.equal('start');
    });

    it('should not focus the input on mousedown', async () => {
      await sendMouseToElement({ type: 'move', element: startInput });
      await sendMouse({ type: 'down' });
      expect(document.activeElement).to.not.equal(startInput);
      expect(picker.hasAttribute('focused')).to.be.false;
    });

    it('should not focus an input on input field click', async () => {
      const focusSpy = sinon.spy();
      startInput.addEventListener('focus', focusSpy);
      endInput.addEventListener('focus', focusSpy);
      const { left, top } = picker.shadowRoot!.querySelector('[part~="input-field"]')!.getBoundingClientRect();
      await sendMouse({ type: 'click', position: [Math.round(left + 2), Math.round(top + 2)] });
      expect(focusSpy).to.be.not.called;
      expect(picker.opened).to.be.true;
    });

    it('should not validate when opened with a click on the input', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      expect(validatedSpy).to.be.not.called;
    });

    it('should open and focus today in the calendar on focus()', async () => {
      // Make sure that the keyboard is not active
      await sendMouse({ type: 'click', position: [300, 300] });
      picker.focus();
      await untilOverlayRendered(picker);
      expect(picker.opened).to.be.true;
      expect(isSameDay(getFocusedDate(), new Date())).to.be.true;
    });

    it('should close on backdrop click', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await clickBackdrop();
      expect(picker.opened).to.be.false;
    });

    it('should not focus an input when closed with a backdrop click', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await clickBackdrop();
      expect(document.activeElement).to.not.equal(startInput);
      expect(document.activeElement).to.not.equal(endInput);
    });

    it('should remove focused attribute when closed with a backdrop click', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await clickBackdrop();
      expect(picker.hasAttribute('focused')).to.be.false;
    });

    it('should validate once when closed with a backdrop click', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await clickBackdrop();
      await nextRender();
      expect(validatedSpy).to.be.calledOnce;
    });

    it('should remove focused attribute when closed with the Cancel button', async () => {
      await sendMouseToElement({ type: 'click', element: startInput });
      await untilOverlayRendered(picker);
      await sendMouseToElement({
        type: 'click',
        element: getOverlayContent(picker)!.querySelector('[slot="cancel-button"]')!,
      });
      expect(picker.opened).to.be.false;
      expect(picker.hasAttribute('focused')).to.be.false;
    });
  });

  describe('keyboard', () => {
    beforeEach(async () => {
      button.focus();
      await sendKeys({ press: 'Tab' });
    });

    it('should keep focus in the input when focused with the keyboard', () => {
      expect(document.activeElement).to.equal(startInput);
      expect(picker.opened).to.be.false;
    });

    it('should not accept typing in the input', async () => {
      await sendKeys({ type: '1' });
      expect(startInput.value).to.equal('');
      expect(picker.opened).to.be.false;
    });

    it('should move focus to the end input on Tab', async () => {
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should open and focus today in the calendar on ArrowDown', async () => {
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      expect(isSameDay(getFocusedDate(), new Date())).to.be.true;
    });

    it('should return focus to the input when closed with Escape', async () => {
      await sendKeys({ press: 'Tab' });
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Escape' });
      expect(picker.opened).to.be.false;
      expect(document.activeElement).to.equal(endInput);
      expect(picker.hasAttribute('focused')).to.be.true;
    });

    it('should keep the picked start as the focused date when the range has an end', async () => {
      picker.value = '2020-03-10/2020-03-14';
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'ArrowLeft' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Enter' });
      expect(startInput.value).to.equal('3/9/2020');
      expect(picker.opened).to.be.true;
      expect(picker.getAttribute('active-input')).to.equal('end');
      expect(isSameDay(getFocusedDate(), new Date(2020, 2, 9))).to.be.true;
      expect(getDateCell(picker, new Date(2020, 2, 9))!.getAttribute('part')).to.contain('focused');
    });

    it('should keep focus in the overlay on Shift+Tab in the calendar', async () => {
      await sendKeys({ press: 'ArrowDown' });
      await untilOverlayRendered(picker);
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(getOverlayContent(picker)!.querySelector('[slot="cancel-button"]'));
    });
  });

  describe('accessibility', () => {
    it('should hide the inputs from assistive technology while opened', async () => {
      await open(picker);
      expect(startInput.getAttribute('aria-hidden')).to.equal('true');
      expect(endInput.getAttribute('aria-hidden')).to.equal('true');
    });

    it('should show the inputs to assistive technology again when closed', async () => {
      await open(picker);
      picker.close();
      await nextUpdate(picker);
      expect(startInput.hasAttribute('aria-hidden')).to.be.false;
      expect(endInput.hasAttribute('aria-hidden')).to.be.false;
    });
  });
});
