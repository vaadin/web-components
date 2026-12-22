import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import { defineLit, escKeyDown, fixtureSync, keyboardEventFor, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import { isTouch } from '@vaadin/component-base/src/browser-utils.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { ClearButtonMixin } from '../src/clear-button-mixin.js';
import { InputController } from '../src/input-controller.js';

describe('ClearButtonMixin', () => {
  const tag = defineLit(
    'clear-button-mixin',
    `
      <slot name="input"></slot>
      <button id="clearButton">Clear</button>
    `,
    (Base) =>
      class extends ClearButtonMixin(PolylitMixin(Base)) {
        get clearElement() {
          return this.$.clearButton;
        }

        ready() {
          super.ready();

          this.addController(
            new InputController(this, (input) => {
              this._setInputElement(input);
            }),
          );
        }
      },
  );

  let element, input, clearButton;

  describe('basic', () => {
    beforeEach(async () => {
      element = fixtureSync(`<${tag} value="foo"></${tag}>`);
      await nextRender();
      input = element.querySelector('[slot=input]');
      clearButton = element.clearElement;
    });

    it('should clear the field value on clear button click', async () => {
      clearButton.click();
      await nextUpdate(element);
      expect(element.value).to.equal('');
    });

    it('should clear the input value on clear button click', async () => {
      clearButton.click();
      await nextUpdate(element);
      expect(input.value).to.equal('');
    });

    it('should dispatch input event on clear button click', () => {
      const spy = sinon.spy();
      input.addEventListener('input', spy);
      clearButton.click();
      expect(spy.calledOnce).to.be.true;
      const event = spy.firstCall.args[0];
      expect(event.bubbles).to.be.true;
      expect(event.composed).to.be.true;
    });

    it('should dispatch change event on clear button click', () => {
      const spy = sinon.spy();
      element.addEventListener('change', spy);
      clearButton.click();
      expect(spy.calledOnce).to.be.true;
      const event = spy.firstCall.args[0];
      expect(event.bubbles).to.be.true;
      expect(event.composed).to.be.false;
    });

    it('should call preventDefault on the button click event', () => {
      const event = new CustomEvent('click', { cancelable: true });
      clearButton.dispatchEvent(event);
      expect(event.defaultPrevented).to.be.true;
    });

    it('should set clearButtonVisible to false by default', () => {
      expect(element.clearButtonVisible).to.be.false;
    });

    it('should reflect clearButtonVisible property to attribute', async () => {
      element.clearButtonVisible = true;
      await nextUpdate(element);
      expect(element.hasAttribute('clear-button-visible')).to.be.true;

      element.clearButtonVisible = false;
      await nextUpdate(element);
      expect(element.hasAttribute('clear-button-visible')).to.be.false;
    });

    it('should clear value on Esc when clearButtonVisible is true', async () => {
      element.clearButtonVisible = true;
      escKeyDown(clearButton);
      await nextUpdate(element);
      expect(input.value).to.equal('');
    });

    it('should not clear value on Esc when clearButtonVisible is false', () => {
      escKeyDown(clearButton);
      expect(input.value).to.equal('foo');
    });

    it('should not clear value on Esc when readonly is true', () => {
      element.clearButtonVisible = true;
      element.readonly = true;
      escKeyDown(clearButton);
      expect(input.value).to.equal('foo');
    });

    it('should dispatch input event when clearing value on Esc', () => {
      const spy = sinon.spy();
      input.addEventListener('input', spy);
      element.clearButtonVisible = true;
      escKeyDown(clearButton);
      expect(spy.calledOnce).to.be.true;
      const event = spy.firstCall.args[0];
      expect(event.bubbles).to.be.true;
      expect(event.composed).to.be.true;
    });

    it('should dispatch change event when clearing value on Esc', () => {
      const spy = sinon.spy();
      input.addEventListener('change', spy);
      element.clearButtonVisible = true;
      escKeyDown(clearButton);
      expect(spy.calledOnce).to.be.true;
      const event = spy.firstCall.args[0];
      expect(event.bubbles).to.be.true;
      expect(event.composed).to.be.false;
    });

    it('should call stopPropagation() on Esc when clearButtonVisible is true', () => {
      element.clearButtonVisible = true;
      const event = keyboardEventFor('keydown', 27, [], 'Escape');
      const spy = sinon.spy(event, 'stopPropagation');
      clearButton.dispatchEvent(event);
      expect(spy.called).to.be.true;
    });

    it('should not call stopPropagation() on Esc when clearButtonVisible is false', () => {
      const event = keyboardEventFor('keydown', 27, [], 'Escape');
      const spy = sinon.spy(event, 'stopPropagation');
      clearButton.dispatchEvent(event);
      expect(spy.called).to.be.false;
    });
  });

  describe('focus', () => {
    let lastGlobalFocusable;

    beforeEach(async () => {
      [element, lastGlobalFocusable] = fixtureSync(`
        <div>
          <${tag} value="foo"></${tag}>
          <input />
        </div>
      `).children;
      await nextRender();
      input = element.querySelector('[slot=input]');
      clearButton = element.clearElement;
    });

    afterEach(async () => {
      await resetMouse();
    });

    it('should not blur the input if it is focused', async () => {
      input.focus();
      const spy = sinon.spy();
      input.addEventListener('blur', spy);
      await sendMouseToElement({ type: 'click', element: clearButton });
      expect(document.activeElement).to.equal(input);
      expect(spy).to.not.be.called;
    });

    (isTouch ? describe.skip : describe)('desktop', () => {
      it('should move focus to the input if nothing is focused', async () => {
        await sendMouseToElement({ type: 'click', element: clearButton });
        expect(document.activeElement).to.equal(input);
      });

      it('should move focus to the input if other element is focused', async () => {
        lastGlobalFocusable.focus();
        await sendMouseToElement({ type: 'click', element: clearButton });
        expect(document.activeElement).to.equal(input);
      });
    });

    // Playwright WebKit supports touch events, so these tests run there.
    (isTouch ? describe : describe.skip)('touch', () => {
      it('should not move focus to the input if nothing is focused', async () => {
        await sendMouseToElement({ type: 'click', element: clearButton });
        expect(document.activeElement).to.equal(document.body);
      });

      it('should blur other focused element without focusing the input', async () => {
        lastGlobalFocusable.focus();
        await sendMouseToElement({ type: 'click', element: clearButton });
        expect(document.activeElement).to.equal(document.body);
      });
    });
  });
});
