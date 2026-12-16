import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '../vaadin-date-range-picker.js';
import type { DateRangePicker } from '../vaadin-date-range-picker.js';

describe('vaadin-date-range-picker - pointer', () => {
  let picker: DateRangePicker;
  let startInput: HTMLInputElement;
  let endInput: HTMLInputElement;
  let inputField: HTMLElement;
  let separator: HTMLElement;
  let toggleButton: HTMLElement;

  function above(element: Element): [number, number] {
    const { left, width } = element.getBoundingClientRect();
    return [Math.round(left + width / 2), Math.round(inputField.getBoundingClientRect().top + 2)];
  }

  function center(element: Element): [number, number] {
    const { left, top, width, height } = element.getBoundingClientRect();
    return [Math.round(left + width / 2), Math.round(top + height / 2)];
  }

  async function dragSelect(input: HTMLInputElement, releaseAt: [number, number]) {
    const { left, top, height } = input.getBoundingClientRect();
    const y = Math.round(top + height / 2);
    // Start in the middle of the text, so that a release on either side keeps a selection
    await sendMouse({ type: 'move', position: [Math.round(left + 25), y] });
    await sendMouse({ type: 'down' });
    await sendMouse({ type: 'move', position: [Math.round(left + 35), y] });
    await sendMouse({ type: 'move', position: releaseAt });
    await sendMouse({ type: 'up' });
  }

  beforeEach(async () => {
    picker = fixtureSync('<vaadin-date-range-picker value="2026-01-01/2026-02-02"></vaadin-date-range-picker>');
    await nextRender();
    [startInput, endInput] = picker.querySelectorAll('input');
    inputField = picker.shadowRoot!.querySelector('[part~="input-field"]')!;
    separator = picker.shadowRoot!.querySelector('[part~="separator"]')!;
    toggleButton = picker.shadowRoot!.querySelector('[part~="toggle-button"]')!;
  });

  afterEach(async () => {
    await resetMouse();
  });

  it('should focus the start input without focus-ring when clicking the label', async () => {
    picker.label = 'Trip dates';
    await nextUpdate(picker);
    await sendMouseToElement({ type: 'click', element: picker.querySelector('label')! });
    expect(document.activeElement).to.equal(startInput);
    expect(picker.hasAttribute('focus-ring')).to.be.false;
  });

  [
    { name: 'start', getInput: () => startInput, getOther: () => endInput },
    { name: 'end', getInput: () => endInput, getOther: () => startInput },
  ].forEach(({ name, getInput, getOther }) => {
    it(`should focus the ${name} input when clicking the input field above it`, async () => {
      await sendMouse({ type: 'click', position: above(getInput()) });
      expect(document.activeElement).to.equal(getInput());
    });

    it(`should move focus to the ${name} input when clicking the input field above it`, async () => {
      getOther().focus();
      await sendMouse({ type: 'click', position: above(getInput()) });
      expect(document.activeElement).to.equal(getInput());
    });

    it(`should not blur the ${name} input when clicking the input field above it`, async () => {
      getInput().focus();
      const blurSpy = sinon.spy();
      getInput().addEventListener('blur', blurSpy);
      await sendMouse({ type: 'click', position: above(getInput()) });
      expect(document.activeElement).to.equal(getInput());
      expect(blurSpy.called).to.be.false;
    });

    it(`should keep focus in the ${name} input when clicking the toggle button`, async () => {
      getInput().focus();
      const blurSpy = sinon.spy();
      getInput().addEventListener('blur', blurSpy);
      await sendMouse({ type: 'click', position: center(toggleButton) });
      expect(document.activeElement).to.equal(getInput());
      expect(blurSpy.called).to.be.false;
    });

    [
      { target: 'the input field above the other input', getPosition: () => above(getOther()) },
      { target: 'the separator', getPosition: () => center(separator) },
      { target: 'the toggle button', getPosition: () => center(toggleButton) },
    ].forEach(({ target, getPosition }) => {
      it(`should keep focus and selection in the ${name} input when a drag ends on ${target}`, async () => {
        await dragSelect(getInput(), getPosition());
        expect(document.activeElement).to.equal(getInput());
        expect(getInput().selectionEnd! - getInput().selectionStart!).to.be.above(0);
      });
    });
  });

  it('should focus the closest input when clicking the separator', async () => {
    const { left, right, top, height } = separator.getBoundingClientRect();
    const y = Math.round(top + height / 2);
    await sendMouse({ type: 'click', position: [Math.round(right - 1), y] });
    expect(document.activeElement).to.equal(endInput);
    await sendMouse({ type: 'click', position: [Math.round(left + 1), y] });
    expect(document.activeElement).to.equal(startInput);
  });

  it('should focus the closest input when clicking the separator in RTL', async () => {
    picker.setAttribute('dir', 'rtl');
    await nextRender();
    const { left, right, top, height } = separator.getBoundingClientRect();
    const y = Math.round(top + height / 2);
    await sendMouse({ type: 'click', position: [Math.round(right - 1), y] });
    expect(document.activeElement).to.equal(startInput);
    await sendMouse({ type: 'click', position: [Math.round(left + 1), y] });
    expect(document.activeElement).to.equal(endInput);
  });

  it('should focus the start input without focus-ring when clicking the toggle button', async () => {
    await sendMouse({ type: 'click', position: center(toggleButton) });
    expect(document.activeElement).to.equal(startInput);
    expect(picker.hasAttribute('focus-ring')).to.be.false;
  });

  it('should not commit when moving focus between the inputs with a click', async () => {
    const changeSpy = sinon.spy();
    picker.addEventListener('change', changeSpy);
    startInput.select();
    await sendKeys({ type: '1/15/2026' });
    await sendMouse({ type: 'click', position: above(endInput) });
    expect(document.activeElement).to.equal(endInput);
    expect(changeSpy.called).to.be.false;
  });
});
