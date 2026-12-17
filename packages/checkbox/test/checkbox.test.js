import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import {
  fixtureSync,
  middleOfNode,
  mousedown,
  mouseup,
  nextFrame,
  nextRender,
  nextUpdate,
} from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-checkbox.js';

describe('checkbox', () => {
  let checkbox, input, label, link;

  describe('custom element definition', () => {
    let tagName;

    beforeEach(() => {
      checkbox = fixtureSync('<vaadin-checkbox></vaadin-checkbox>');
      tagName = checkbox.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect(customElements.get(tagName).is).to.equal(tagName);
    });
  });

  describe('default', () => {
    beforeEach(async () => {
      checkbox = fixtureSync(`
        <vaadin-checkbox>
          <label slot="label">I accept <a href="#">the terms and conditions</a></label>
        </vaadin-checkbox>
      `);
      await nextRender();
      input = checkbox.inputElement;
      label = checkbox._labelNode;
      link = label.children[0];
    });

    it('should have display: none when hidden', () => {
      checkbox.setAttribute('hidden', '');
      expect(getComputedStyle(checkbox).display).to.equal('none');
    });

    it('should toggle checked property on input click', () => {
      input.click();
      expect(checkbox.checked).to.be.true;

      input.click();
      expect(checkbox.checked).to.be.false;
    });

    it('should toggle checked property on label click', () => {
      label.click();
      expect(checkbox.checked).to.be.true;

      label.click();
      expect(checkbox.checked).to.be.false;
    });

    it('should toggle checked property on required indicator click', () => {
      const indicator = checkbox.shadowRoot.querySelector('[part="required-indicator"]');
      indicator.click();
      expect(checkbox.checked).to.be.true;

      indicator.click();
      expect(checkbox.checked).to.be.false;
    });

    it('should not toggle checked property on label link click', () => {
      link.click();
      expect(checkbox.checked).to.be.false;
    });

    it('should not toggle checked property on click when disabled', async () => {
      checkbox.disabled = true;
      await nextUpdate(checkbox);
      checkbox.click();
      expect(checkbox.checked).to.be.false;
    });

    it('should reset indeterminate attribute on first click', () => {
      checkbox.indeterminate = true;
      expect(checkbox.indeterminate).to.be.true;

      checkbox.click();
      expect(checkbox.indeterminate).to.be.false;
    });

    it('should be checked on Space press when initially checked is false and indeterminate is true', async () => {
      checkbox.checked = false;
      checkbox.indeterminate = true;
      await nextUpdate(checkbox);

      // Focus on the input
      await sendKeys({ press: 'Tab' });
      // Press Space on the input
      await sendKeys({ press: 'Space' });

      expect(checkbox.checked).to.be.true;
      expect(checkbox.indeterminate).to.be.false;
    });

    it('should not be checked on Space press when initially checked is true and indeterminate is true', async () => {
      checkbox.checked = true;
      checkbox.indeterminate = true;
      await nextUpdate(checkbox);

      // Focus on the input
      await sendKeys({ press: 'Tab' });
      // Press Space on the input
      await sendKeys({ press: 'Space' });

      expect(checkbox.checked).to.be.false;
      expect(checkbox.indeterminate).to.be.false;
    });

    it('should be checked on click when initially checked is false and indeterminate is true', async () => {
      checkbox.checked = false;
      checkbox.indeterminate = true;
      await nextUpdate(checkbox);

      checkbox.click();

      expect(checkbox.checked).to.be.true;
      expect(checkbox.indeterminate).to.be.false;
    });

    it('should not be checked on click when initially checked is true and indeterminate is true', async () => {
      checkbox.checked = true;
      checkbox.indeterminate = true;
      await nextUpdate(checkbox);

      checkbox.click();

      expect(checkbox.checked).to.be.false;
      expect(checkbox.indeterminate).to.be.false;
    });

    describe('readonly', () => {
      it('should not toggle checked property on click when readonly', async () => {
        checkbox.readonly = true;
        await nextUpdate(checkbox);
        input.click();
        expect(checkbox.checked).to.be.false;
      });

      it('should update input aria-readonly on readonly property change', async () => {
        checkbox.readonly = true;
        await nextUpdate(checkbox);
        expect(input.getAttribute('aria-readonly')).to.equal('true');

        checkbox.readonly = false;
        await nextUpdate(checkbox);
        expect(input.hasAttribute('aria-readonly')).to.be.false;
      });
    });

    describe('focus', () => {
      afterEach(async () => {
        await resetMouse();
      });

      it('should focus on input click when not focused yet', async () => {
        await sendMouseToElement({ type: 'click', element: input });
        expect(checkbox.hasAttribute('focused')).to.be.true;
      });

      it('should keep focus on input click when already focused', async () => {
        const spy = sinon.spy();
        checkbox.addEventListener('focusout', spy);
        input.focus();
        await sendMouseToElement({ type: 'click', element: input });
        expect(spy).to.be.not.called;
      });
    });

    describe('active attribute', () => {
      it('should set active attribute during input click', () => {
        mousedown(input);
        expect(checkbox.hasAttribute('active')).to.be.true;

        mouseup(input);
        expect(checkbox.hasAttribute('active')).to.be.false;
      });

      it('should not set active attribute during label link click', () => {
        mousedown(link);
        expect(checkbox.hasAttribute('active')).to.be.false;
      });

      it('should not set active attribute on mousedown when readonly', async () => {
        checkbox.readonly = true;
        await nextUpdate(checkbox);
        mousedown(link);
        expect(checkbox.hasAttribute('active')).to.be.false;
      });

      it('should set active attribute during Space press on the input', async () => {
        // Focus on the input
        await sendKeys({ press: 'Tab' });
        // Hold down Space on the input
        await sendKeys({ down: 'Space' });
        expect(checkbox.hasAttribute('active')).to.be.true;

        // Release Space on the input
        await sendKeys({ up: 'Space' });
        expect(checkbox.hasAttribute('active')).to.be.false;
      });

      it('should not set active attribute on helper element click', async () => {
        checkbox.helperText = 'Helper';
        await nextFrame();
        mousedown(checkbox.querySelector('[slot="helper"]'));
        expect(checkbox.hasAttribute('active')).to.be.false;
      });

      it('should not set active attribute on helper element click after custom label is removed', async () => {
        label.remove();
        checkbox.helperText = 'Helper';
        await nextFrame();
        mousedown(checkbox.querySelector('[slot="helper"]'));
        expect(checkbox.hasAttribute('active')).to.be.false;
      });

      it('should not set active attribute on error message element click', async () => {
        checkbox.errorMessage = 'Error';
        checkbox.invalid = true;
        await nextFrame();
        mousedown(checkbox.querySelector('[slot="error-message"]'));
        expect(checkbox.hasAttribute('active')).to.be.false;
      });

      it('should set active attribute on required indicator mousedown', () => {
        mousedown(checkbox.shadowRoot.querySelector('[part="required-indicator"]'));
        expect(checkbox.hasAttribute('active')).to.be.true;
      });

      it('should not set active attribute when clicking empty space below the checkbox', () => {
        mousedown(checkbox);
        expect(checkbox.hasAttribute('active')).to.be.false;
      });
    });

    describe('change event', () => {
      let changeSpy;

      beforeEach(() => {
        changeSpy = sinon.spy();
        checkbox.addEventListener('change', changeSpy);
      });

      it('should not fire change event when changing checked state programmatically', () => {
        checkbox.checked = true;

        expect(changeSpy.called).to.be.false;
      });

      it('should fire change event on input click', () => {
        input.click();
        expect(changeSpy.calledOnce).to.be.true;

        input.click();
        expect(changeSpy.calledTwice).to.be.true;
      });

      it('should fire change event on label click', () => {
        label.click();
        expect(changeSpy.calledOnce).to.be.true;

        label.click();
        expect(changeSpy.calledTwice).to.be.true;
      });

      it('should not fire change event on label link click', () => {
        link.click();
        expect(changeSpy.called).to.be.false;
      });

      it('should bubble', () => {
        checkbox.click();

        const event = changeSpy.firstCall.args[0];
        expect(event).to.have.property('bubbles', true);
      });

      it('should not be composed', () => {
        checkbox.click();

        const event = changeSpy.firstCall.args[0];
        expect(event).to.have.property('composed', false);
      });
    });

    describe('click target', () => {
      afterEach(async () => {
        await resetMouse();
      });

      it('should toggle checked property and set active attribute on mouse press on the empty space next to the label', async () => {
        checkbox.style.width = '500px';
        const spy = sinon.spy();
        checkbox.addEventListener('click', spy);
        // Middle of the empty space between the label text and the host edge
        const x = (label.getBoundingClientRect().right + checkbox.getBoundingClientRect().right) / 2;
        const { y } = middleOfNode(label);
        await sendMouse({ type: 'move', position: [Math.round(x), Math.round(y)] });
        await sendMouse({ type: 'down' });
        expect(checkbox.hasAttribute('active')).to.be.true;

        await sendMouse({ type: 'up' });
        expect(checkbox.hasAttribute('active')).to.be.false;
        expect(checkbox.checked).to.be.true;
        expect(spy).to.be.calledOnce;
      });

      it('should not cover the input with the label', () => {
        const { x, y } = middleOfNode(input);
        expect(document.elementFromPoint(x, y)).to.equal(input);
      });

      [undefined, 'reverse'].forEach((theme) => {
        it(`should cover the space above the label when the checkbox is taller${theme ? ` in ${theme} theme` : ''}`, () => {
          if (theme) {
            checkbox.setAttribute('theme', theme);
          }
          checkbox.style.setProperty('--vaadin-checkbox-size', '40px');
          const { x } = middleOfNode(label);
          const y = (checkbox.getBoundingClientRect().top + label.getBoundingClientRect().top) / 2;
          expect(document.elementFromPoint(x, y)).to.equal(label);
        });
      });

      it('should cover the space below the content when the checkbox is taller', () => {
        checkbox.style.height = '100px';
        const { bottom } = checkbox.getBoundingClientRect();
        const part = checkbox.shadowRoot.querySelector('[part="checkbox"]');
        expect(document.elementFromPoint(middleOfNode(part).x, bottom - 5)).to.equal(input);
        expect(document.elementFromPoint(middleOfNode(label).x, bottom - 5)).to.equal(label);
      });

      it('should not cover the label link with the label click area', () => {
        const { x, y } = middleOfNode(link);
        expect(document.elementFromPoint(x, y)).to.equal(link);
      });

      it('should not cover the helper text row', async () => {
        checkbox.helperText = 'Helper';
        await nextUpdate(checkbox);
        const helper = checkbox.querySelector('[slot="helper"]');
        const { x, y } = middleOfNode(helper);
        expect(document.elementFromPoint(x, y)).to.equal(helper);

        // Empty space below the checkbox part
        const part = checkbox.shadowRoot.querySelector('[part="checkbox"]');
        expect(document.elementFromPoint(middleOfNode(part).x, y)).to.equal(checkbox);
      });
    });
  });

  describe('indeterminate property', () => {
    beforeEach(async () => {
      checkbox = fixtureSync(`<vaadin-checkbox></vaadin-checkbox>`);
      await nextRender();
      input = checkbox.inputElement;
    });

    it('should delegate the property to the input', async () => {
      checkbox.indeterminate = true;
      await nextUpdate(checkbox);
      expect(input.indeterminate).to.be.true;

      checkbox.indeterminate = false;
      await nextUpdate(checkbox);
      expect(input.indeterminate).to.be.false;
    });
  });

  describe('input styles', () => {
    beforeEach(async () => {
      checkbox = fixtureSync('<vaadin-checkbox></vaadin-checkbox>');
      await nextRender();
      input = checkbox.inputElement;
    });

    it('should apply opacity: 0 on the slotted input', () => {
      // Emulate CSS normalize styles like used by Tailwind
      fixtureSync(`
        <style>
          input {
            opacity: 1;
          }
        </style>
      `);
      expect(getComputedStyle(input).opacity).to.equal('0');
    });

    it('should stretch the slotted input over the checkbox part', () => {
      // Emulate fixed size set by iOS UA styles or CSS resets
      fixtureSync(`
        <style>
          input {
            width: 1rem;
            height: 1rem;
          }
        </style>
      `);
      const inputRect = input.getBoundingClientRect();
      const partRect = checkbox.shadowRoot.querySelector("[part='checkbox']").getBoundingClientRect();
      expect(inputRect.width).to.be.at.least(partRect.width);
      expect(inputRect.height).to.be.at.least(partRect.height);
    });

    it('should make the slotted input at least 24px wide and high', () => {
      const rect = input.getBoundingClientRect();
      // Round, as Firefox and WebKit snap the size to a fraction below 24px
      expect(Math.round(rect.width)).to.be.at.least(24);
      expect(Math.round(rect.height)).to.be.at.least(24);
    });

    describe('empty space', () => {
      let part;

      // Expect a click at the given position, in the first row by default, to hit the input
      function expectInputClickable(x, y = middleOfNode(part).y) {
        expect(document.elementFromPoint(x, y)).to.equal(input);
      }

      beforeEach(() => {
        checkbox.style.width = '400px';
        part = checkbox.shadowRoot.querySelector('[part="checkbox"]');
      });

      it('should cover the empty space next to the checkbox part with the input', () => {
        const x = (part.getBoundingClientRect().right + checkbox.getBoundingClientRect().right) / 2;
        expectInputClickable(x);
      });

      it('should cover the empty space next to the checkbox part with the input in reverse theme', () => {
        checkbox.setAttribute('theme', 'reverse');
        const x = (checkbox.getBoundingClientRect().left + part.getBoundingClientRect().left) / 2;
        expectInputClickable(x);
      });

      it('should cover the empty space below the checkbox part with the input', () => {
        checkbox.style.height = '100px';
        const { x } = middleOfNode(checkbox);
        expectInputClickable(x, checkbox.getBoundingClientRect().bottom - 5);
      });

      [
        ['helper text', 'helper', { helperText: 'Helper' }],
        ['error message', 'error-message', { errorMessage: 'Error', invalid: true }],
      ].forEach(([name, slot, props]) => {
        it(`should cover the empty space above the ${name} with the input`, async () => {
          Object.assign(checkbox, props);
          await nextUpdate(checkbox);
          const node = checkbox.querySelector(`[slot="${slot}"]`);
          const { x, y } = middleOfNode(node);
          expect(document.elementFromPoint(x, y)).to.equal(node);
          expectInputClickable(x);
        });
      });
    });
  });
});
