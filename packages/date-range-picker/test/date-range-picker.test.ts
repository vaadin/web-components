import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';

describe('vaadin-date-range-picker', () => {
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;

  beforeEach(async () => {
    picker = fixtureSync('<vaadin-date-range-picker></vaadin-date-range-picker>');
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
  });

  describe('custom element definition', () => {
    let tagName: string;

    beforeEach(() => {
      tagName = picker.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect((customElements.get(tagName) as any).is).to.equal(tagName);
    });
  });

  describe('disabled', () => {
    beforeEach(async () => {
      picker.disabled = true;
      await nextUpdate(picker);
    });

    it('should disable both inputs', () => {
      expect(startInput.disabled).to.be.true;
      expect(endInput.disabled).to.be.true;
    });

    it('should enable both inputs when set back to false', async () => {
      picker.disabled = false;
      await nextUpdate(picker);
      expect(startInput.disabled).to.be.false;
      expect(endInput.disabled).to.be.false;
    });
  });

  describe('readonly', () => {
    let toggleButton: HTMLElement;

    beforeEach(async () => {
      toggleButton = picker.shadowRoot!.querySelector('[part~="toggle-button"]')!;
      picker.readonly = true;
      await nextUpdate(picker);
    });

    it('should make both inputs read-only', () => {
      expect(startInput.readOnly).to.be.true;
      expect(endInput.readOnly).to.be.true;
    });

    it('should make both inputs editable when set back to false', async () => {
      picker.readonly = false;
      await nextUpdate(picker);
      expect(startInput.readOnly).to.be.false;
      expect(endInput.readOnly).to.be.false;
    });

    it('should hide the toggle button', () => {
      expect(getComputedStyle(toggleButton).display).to.equal('none');
    });

    it('should show the toggle button when set back to false', async () => {
      picker.readonly = false;
      await nextUpdate(picker);
      expect(getComputedStyle(toggleButton).display).to.not.equal('none');
    });
  });

  describe('focus', () => {
    let after: HTMLInputElement;

    beforeEach(() => {
      after = document.createElement('input');
      picker.after(after);
    });

    afterEach(async () => {
      after.remove();
      await resetMouse();
    });

    it('should focus the start input on focus()', () => {
      picker.focus();
      expect(document.activeElement).to.equal(startInput);
    });

    it('should set focused and focus-ring on focus()', () => {
      picker.focus();
      expect(picker.hasAttribute('focused')).to.be.true;
      expect(picker.hasAttribute('focus-ring')).to.be.true;
    });

    it('should not set focus-ring on focus() with focusVisible false', () => {
      picker.focus({ focusVisible: false });
      expect(document.activeElement).to.equal(startInput);
      expect(picker.hasAttribute('focus-ring')).to.be.false;
    });

    it('should not focus on focus() when disabled', async () => {
      picker.disabled = true;
      await nextUpdate(picker);
      picker.focus();
      expect(document.activeElement).to.not.equal(startInput);
      expect(picker.hasAttribute('focus-ring')).to.be.false;
    });

    it('should not throw on focus() when not connected', () => {
      const detached = document.createElement('vaadin-date-range-picker');
      expect(() => detached.focus()).to.not.throw();
    });

    it('should focus the start input when autofocus is set', async () => {
      const autofocused = fixtureSync('<vaadin-date-range-picker autofocus></vaadin-date-range-picker>');
      await nextRender();
      expect(document.activeElement).to.equal(autofocused.querySelector('input'));
    });

    it('should not focus when autofocus is set and the field is disabled', async () => {
      const autofocused = fixtureSync('<vaadin-date-range-picker autofocus disabled></vaadin-date-range-picker>');
      await nextRender();
      expect(document.activeElement).to.not.equal(autofocused.querySelector('input'));
    });

    it('should focus the start input without focus-ring when clicking the label', async () => {
      picker.label = 'Trip dates';
      await nextUpdate(picker);
      await sendMouseToElement({ type: 'click', element: picker.querySelector('label')! });
      expect(document.activeElement).to.equal(startInput);
      expect(picker.hasAttribute('focus-ring')).to.be.false;
    });

    [
      { name: 'start', getInput: () => startInput },
      { name: 'end', getInput: () => endInput },
    ].forEach(({ name, getInput }) => {
      it(`should focus the start input when clicking the input field above the ${name} input`, async () => {
        const inputField = picker.shadowRoot!.querySelector('[part~="input-field"]')!;
        const x = Math.round(getInput().getBoundingClientRect().left + 4);
        const y = Math.round(inputField.getBoundingClientRect().top + 2);
        await sendMouse({ type: 'click', position: [x, y] });
        expect(document.activeElement).to.equal(startInput);
        expect(picker.hasAttribute('focus-ring')).to.be.false;
      });
    });

    it('should move focus from the start input to the end input on Tab', async () => {
      startInput.focus();
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(endInput);
    });

    it('should set focused and focus-ring when focus enters through the end input', async () => {
      after.focus();
      await sendKeys({ press: 'Shift+Tab' });
      expect(document.activeElement).to.equal(endInput);
      expect(picker.hasAttribute('focused')).to.be.true;
      expect(picker.hasAttribute('focus-ring')).to.be.true;
    });

    it('should remove focused when focus leaves the field', async () => {
      endInput.focus();
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(after);
      expect(picker.hasAttribute('focused')).to.be.false;
    });
  });
});
