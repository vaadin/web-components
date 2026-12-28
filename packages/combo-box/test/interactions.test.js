import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import {
  click,
  escKeyDown,
  fire,
  fixtureSync,
  focusout,
  nextRender,
  nextUpdate,
  oneEvent,
  outsideClick,
  tabKeyDown,
  tap,
} from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../src/vaadin-combo-box.js';
import { isTouch } from '@vaadin/component-base/src/browser-utils.js';
import { getFirstItem, setInputValue } from './helpers.js';

describe('interactions', () => {
  let comboBox, overlay, input;

  beforeEach(async () => {
    comboBox = fixtureSync(
      `<div>
        <vaadin-combo-box label="Label"></vaadin-combo-box>
        <input id="last-global-focusable" />
      </div>`,
    ).firstElementChild;

    await nextRender();
    comboBox.items = ['foo', 'bar', 'baz'];
    input = comboBox.inputElement;
    overlay = comboBox.$.overlay;
  });

  describe('closing', () => {
    beforeEach(() => {
      comboBox.open();
    });

    it('should close overlay on outside click', () => {
      outsideClick();

      expect(comboBox.opened).to.be.false;
      expect(overlay.opened).to.be.false;
    });

    it('should not close when clicking on the overlay', () => {
      click(overlay);

      expect(comboBox.opened).to.be.true;
    });

    it('should not close when clicking on any overlay children', () => {
      comboBox._scroller.click();

      expect(comboBox.opened).to.be.true;
    });

    it('should close on toggle button click', () => {
      tap(comboBox._toggleElement);

      expect(comboBox.opened).to.be.false;
    });

    it('should close when focus is lost from keyboard', () => {
      tabKeyDown(input);
      focusout(input);

      expect(comboBox.opened).to.be.false;
    });

    it('should not close when focus is moved to item', () => {
      const item = getFirstItem(comboBox);
      focusout(input, item);

      expect(comboBox.opened).to.be.true;
    });

    it('should not close when focus is moved to overlay', () => {
      focusout(input, overlay);

      expect(comboBox.opened).to.be.true;
    });

    it('should close the overlay on entering non-existent value', () => {
      // Existent value
      setInputValue(comboBox, 'foo');
      expect(overlay.opened).to.be.true;
      expect(comboBox.opened).to.be.true;

      // Non-existent value
      setInputValue(comboBox, 'qux');
      expect(overlay.opened).to.be.false;
      expect(comboBox.opened).to.be.true;
    });

    it('should not commit non-existent value on overlay closing', () => {
      setInputValue(comboBox, 'qux');
      expect(input.value).to.equal('qux');
      expect(comboBox.value).to.be.empty;

      focusout(input);
      expect(input.value).to.be.empty;
    });

    it('should not select item when clicked during closing animation', async () => {
      const style = document.createElement('style');
      style.textContent = `
        :host([closing]) {
          animation: 200ms closing-animation;
        }

        :host([closing]) [part='overlay'] {
          animation: 200ms overlay-closing-animation;
        }

        @keyframes closing-animation {
          to {
            opacity: 1;
          }
        }

        @keyframes overlay-closing-animation {
          to {
            opacity: 0;
          }
        }
      `;
      overlay.shadowRoot.appendChild(style);

      const item = getFirstItem(comboBox);
      comboBox.close();
      await sendMouseToElement({ type: 'click', element: item });

      expect(comboBox.selectedItem).to.be.null;
      expect(comboBox.value).to.be.empty;

      await oneEvent(overlay, 'vaadin-overlay-closed');

      expect(comboBox.selectedItem).to.be.null;
      expect(comboBox.value).to.be.empty;
    });
  });

  describe('focus', () => {
    it('should not be focused by default', () => {
      expect(comboBox.hasAttribute('focused')).to.be.false;
    });

    it('should focus the input with focus method', () => {
      comboBox.focus();

      expect(document.activeElement).to.equal(input);
      expect(comboBox.hasAttribute('focused')).to.be.true;
    });

    it('should blur the input with the blur method', () => {
      comboBox.focus();
      comboBox.blur();

      expect(comboBox.hasAttribute('focused')).to.be.false;
      expect(document.activeElement).to.not.equal(input);
    });

    it('should focus the input on required indicator click', () => {
      comboBox.required = true;
      comboBox.shadowRoot.querySelector('[part="required-indicator"]').click();

      expect(comboBox.hasAttribute('focused')).to.be.true;
      expect(document.activeElement).to.equal(input);
    });

    it('should not blur the input on overlay touchstart', () => {
      comboBox.focus();
      comboBox.open();

      const spy = sinon.spy(input, 'blur');
      overlay.dispatchEvent(new CustomEvent('touchstart'));
      expect(spy).to.be.not.called;
    });

    it('should not blur the input on overlay touchend', () => {
      comboBox.focus();
      comboBox.open();

      const spy = sinon.spy(input, 'blur');
      overlay.dispatchEvent(new CustomEvent('touchend'));
      expect(spy).to.be.not.called;
    });

    it('should blur the input on click outside of items after touchend', () => {
      comboBox.focus();
      comboBox.open();

      const spy = sinon.spy(input, 'blur');
      const selector = comboBox._scroller.$.selector;
      fire(selector, 'touchend');
      selector.click();

      expect(spy).to.be.calledOnce;
      expect(comboBox.opened).to.be.true;
    });

    it('should blur the input on item click after touchend', async () => {
      comboBox.focus();
      comboBox.open();

      const spy = sinon.spy(input, 'blur');
      const item = getFirstItem(comboBox);
      fire(item, 'touchend');
      item.click();
      await nextUpdate(comboBox);

      expect(spy).to.be.calledOnce;
      expect(comboBox.opened).to.be.false;
      expect(comboBox.value).to.equal('foo');
    });

    it('should not blur the input on item click without touchend', async () => {
      comboBox.focus();
      comboBox.open();

      const spy = sinon.spy(input, 'blur');
      getFirstItem(comboBox).click();
      await nextUpdate(comboBox);

      expect(spy).to.be.not.called;
      expect(comboBox.value).to.equal('foo');
    });

    it('should not blur the input on item click after touchend without click and re-opening', async () => {
      comboBox.focus();
      comboBox.open();
      fire(getFirstItem(comboBox), 'touchend');
      comboBox.close();
      await nextUpdate(comboBox);

      comboBox.open();
      await nextUpdate(comboBox);

      const spy = sinon.spy(input, 'blur');
      getFirstItem(comboBox).click();
      expect(spy).to.be.not.called;
    });

    it('should blur the input on overlay touchmove', () => {
      comboBox.focus();
      comboBox.open();

      const spy = sinon.spy(input, 'blur');
      overlay.dispatchEvent(new CustomEvent('touchmove'));
      expect(spy.callCount).to.eql(1);
    });

    it('should prevent default on overlay mousedown', () => {
      const event = fire(overlay, 'mousedown');
      expect(event.defaultPrevented).to.be.true;
    });

    // NOTE: WebKit incorrectly detects touch environment
    // See https://github.com/vaadin/web-components/issues/257
    (isTouch ? it.skip : it)('should focus the input on opening if not focused', () => {
      const spy = sinon.spy(input, 'focus');
      comboBox.open();

      expect(spy).to.be.calledOnce;
      expect(comboBox.hasAttribute('focused')).to.be.true;
    });

    (isTouch ? it : it.skip)('should not focus input on dropdown open if not focused', () => {
      const spy = sinon.spy(input, 'focus');
      comboBox.open();

      expect(spy).to.be.not.called;
    });

    (isTouch ? it : it.skip)('should not restore focus to the input on toggle button click', () => {
      const spy = sinon.spy(input, 'focus');
      comboBox.open();
      tap(comboBox._toggleElement);

      expect(spy).to.be.not.called;
    });

    it('should not remove the focused attribute when focusing the scroll bar', () => {
      comboBox.focus();
      comboBox.open();
      focusout(input, overlay);
      expect(comboBox.hasAttribute('focused')).to.be.true;
    });

    it('should keep focus-ring attribute after closing with Escape', () => {
      comboBox.focus();
      comboBox.setAttribute('focus-ring', '');
      comboBox.open();
      escKeyDown(input);
      expect(comboBox.hasAttribute('focus-ring')).to.be.true;
    });

    describe('close on click', () => {
      afterEach(async () => {
        await resetMouse();
      });

      it('should restore focus to the input on outside click', async () => {
        comboBox.focus();
        comboBox.open();
        await sendMouseToElement({ type: 'click', element: document.body });
        expect(document.activeElement).to.equal(input);
      });

      it('should keep focus in the input on toggle button click', async () => {
        comboBox.focus();
        comboBox.open();
        await sendMouseToElement({ type: 'click', element: comboBox._toggleElement });
        expect(document.activeElement).to.equal(input);
      });

      it('should keep focus-ring attribute after closing with outside click', async () => {
        comboBox.focus();
        comboBox.setAttribute('focus-ring', '');
        comboBox.open();
        await sendMouseToElement({ type: 'click', element: document.body });
        expect(comboBox.hasAttribute('focus-ring')).to.be.true;
      });
    });
  });

  describe('clear button', () => {
    let clearButton;

    describe('default', () => {
      it('should not have clear button visible by default', () => {
        expect(comboBox.clearButtonVisible).to.be.false;
      });

      it('should reflect clear-button-visible property to attribute', async () => {
        comboBox.clearButtonVisible = true;
        await nextUpdate(comboBox);
        expect(comboBox.hasAttribute('clear-button-visible')).to.be.true;
      });
    });

    describe('visible', () => {
      beforeEach(async () => {
        comboBox.clearButtonVisible = true;
        comboBox.value = 'foo';
        await nextUpdate(comboBox);
        clearButton = comboBox.$.clearButton;
      });

      it('should show clear button only when value property is set', () => {
        expect(getComputedStyle(clearButton).display).to.equal('block');

        comboBox.value = '';
        expect(getComputedStyle(clearButton).display).to.equal('none');
      });

      it('should not show clear button should when disabled', async () => {
        comboBox.disabled = true;
        await nextUpdate(comboBox);
        expect(getComputedStyle(clearButton).display).to.equal('none');
      });

      it('should not show clear button when readonly', async () => {
        comboBox.readonly = true;
        await nextUpdate(comboBox);
        expect(getComputedStyle(clearButton).display).to.equal('none');
      });

      it('should clear the value on clear button click', () => {
        comboBox.open();

        clearButton.click();

        expect(comboBox.value).to.eql('');
        expect(comboBox._scroller.selectedItem).to.be.null;
        expect(comboBox.selectedItem).to.be.null;
      });

      it('should propagate prevented click event on clear button click', () => {
        const spy = sinon.spy();
        comboBox.parentElement.addEventListener('click', spy);
        clearButton.click();
        expect(spy).to.be.calledOnce;
        expect(spy.firstCall.args[0].defaultPrevented).to.be.true;
      });

      it('should not open the overlay on clear button click', () => {
        clearButton.click();

        expect(comboBox.opened).to.be.false;
      });

      it('should not close the overlay on clear button click', () => {
        comboBox.open();

        clearButton.click();

        expect(comboBox.opened).to.be.true;
      });

      it('should de-select dropdown item on clear button click', () => {
        comboBox.open();

        const item = getFirstItem(comboBox);
        expect(item.hasAttribute('selected')).to.be.true;

        clearButton.click();
        expect(item.hasAttribute('selected')).to.be.false;
      });

      it('should prevent mousedown event to avoid input blur', () => {
        comboBox.open();

        const event = new CustomEvent('mousedown', { cancelable: true });
        clearButton.dispatchEvent(event);

        expect(event.defaultPrevented).to.be.true;
      });

      it('should not prevent touchend event to allow moving focus', () => {
        const event = new CustomEvent('touchend', { bubbles: true, composed: true, cancelable: true });
        clearButton.dispatchEvent(event);

        expect(event.defaultPrevented).to.be.false;
      });

      describe('focus on click', () => {
        let lastGlobalFocusable;

        beforeEach(() => {
          lastGlobalFocusable = comboBox.nextElementSibling;
          lastGlobalFocusable.focus();
        });

        afterEach(async () => {
          await resetMouse();
        });

        (isTouch ? it.skip : it)('should move focus to the input on desktop', async () => {
          await sendMouseToElement({ type: 'click', element: clearButton });
          expect(document.activeElement).to.equal(input);
        });

        (isTouch ? it : it.skip)('should blur other focused element without focusing the input on touch', async () => {
          await sendMouseToElement({ type: 'click', element: clearButton });
          expect(document.activeElement).to.equal(document.body);
        });
      });
    });
  });
});
