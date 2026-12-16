import { expect } from '@vaadin/chai-plugins';
import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, focusout, nextRender, nextUpdate, oneEvent, outsideClick, tab } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import { Popover } from '../src/vaadin-popover.js';
import { mouseenter, mouseleave } from './helpers.js';

describe('a11y', () => {
  let popover, target, overlay;

  before(() => {
    Popover.setDefaultFocusDelay(0);
    Popover.setDefaultHoverDelay(0);
    Popover.setDefaultHideDelay(0);
  });

  beforeEach(async () => {
    [popover, target] = fixtureSync(`
      <div>
        <vaadin-popover>
          <input />
        </vaadin-popover>
        <button>Target</button>
      </div>
    `).children;
    popover.target = target;
    await nextRender();
    overlay = popover.shadowRoot.querySelector('vaadin-popover-overlay');
  });

  describe('id', () => {
    beforeEach(() => {
      popover = document.createElement('vaadin-popover');
    });

    afterEach(() => {
      popover.remove();
    });

    it('should set generated ID on the host by default', async () => {
      const ID_REGEX = /^vaadin-popover-\d+$/u;
      document.body.appendChild(popover);
      await nextRender();
      expect(popover.id).to.match(ID_REGEX);
    });

    it('should not override custom ID set on the popover', async () => {
      popover.id = 'custom-id';
      document.body.appendChild(popover);
      await nextRender();
      expect(popover.id).to.equal('custom-id');
    });
  });

  describe('ARIA attributes', () => {
    it('should set role attribute to dialog', () => {
      expect(popover.getAttribute('role')).to.equal('dialog');
    });

    it('should allow setting role declaratively', () => {
      popover = fixtureSync('<vaadin-popover role="menu"></vaadin-popover>');
      expect(popover.role).to.equal('menu');
      expect(popover.getAttribute('role')).to.equal('menu');
    });

    it('should change role attribute when setting role', async () => {
      popover.role = 'alertdialog';
      await nextUpdate(popover);
      expect(popover.getAttribute('role')).to.equal('alertdialog');
    });

    it('should change role attribute based on overlayRole', async () => {
      popover.overlayRole = 'alertdialog';
      await nextUpdate(popover);
      expect(popover.getAttribute('role')).to.equal('alertdialog');
    });

    ['target', 'ariaTarget'].forEach((prop) => {
      describe(prop, () => {
        let element;

        beforeEach(async () => {
          if (prop === 'ariaTarget') {
            target = fixtureSync('<div><input></div>');
            element = target.firstElementChild;
            target.ariaTarget = element;
            popover.target = target;
            await nextUpdate(popover);
          } else {
            element = target;
          }
        });

        it(`should set aria-haspopup attribute on the ${prop}`, () => {
          expect(element.getAttribute('aria-haspopup')).to.equal('dialog');
        });

        it(`should keep aria-haspopup attribute on the ${prop} when role is set to alertdialog`, async () => {
          popover.role = 'alertdialog';
          await nextUpdate(popover);
          expect(element.getAttribute('aria-haspopup')).to.equal('dialog');
        });

        it(`should keep aria-haspopup attribute on the ${prop} when overlayRole is set to alertdialog`, async () => {
          popover.overlayRole = 'alertdialog';
          await nextUpdate(popover);
          expect(element.getAttribute('aria-haspopup')).to.equal('dialog');
        });

        it(`should update aria-haspopup attribute on the ${prop} when role is set to different value`, async () => {
          popover.role = 'menu';
          await nextUpdate(popover);
          expect(element.getAttribute('aria-haspopup')).to.equal('true');
        });

        it(`should update aria-haspopup attribute on the ${prop} when overlayRole is set to different value`, async () => {
          popover.overlayRole = 'menu';
          await nextUpdate(popover);
          expect(element.getAttribute('aria-haspopup')).to.equal('true');
        });

        it(`should set aria-expanded attribute on the ${prop} when closed`, () => {
          expect(element.getAttribute('aria-expanded')).to.equal('false');
        });

        it(`should set aria-expanded attribute on the ${prop} when opened`, async () => {
          popover.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');
          expect(element.getAttribute('aria-expanded')).to.equal('true');
        });

        it(`should set aria-controls attribute on the ${prop} by default`, () => {
          expect(element.getAttribute('aria-controls')).to.equal(popover.id);
        });

        it(`should keep aria-controls attribute on the ${prop} when closed`, async () => {
          popover.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');

          popover.opened = false;
          await nextUpdate(popover);
          expect(element.getAttribute('aria-controls')).to.equal(popover.id);
        });

        it(`should remove aria-haspopup attribute from ${prop} when target is cleared`, async () => {
          popover.target = null;
          await nextUpdate(popover);
          expect(element.hasAttribute('aria-haspopup')).to.be.false;
        });

        it(`should remove aria-controls attribute from ${prop} when target is cleared`, async () => {
          popover.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');

          popover.target = null;
          await nextUpdate(popover);
          expect(element.hasAttribute('aria-controls')).to.be.false;
        });

        it(`should remove aria-expanded attribute from ${prop} when target is cleared`, async () => {
          popover.target = null;
          await nextUpdate(popover);
          expect(element.hasAttribute('aria-expanded')).to.be.false;
        });

        it(`should remove ARIA attributes from ${prop} when popover is removed`, () => {
          popover.remove();
          expect(element.hasAttribute('aria-haspopup')).to.be.false;
          expect(element.hasAttribute('aria-expanded')).to.be.false;
          expect(element.hasAttribute('aria-controls')).to.be.false;
        });

        it(`should not change ARIA attributes on former ${prop} when popover is removed`, async () => {
          popover.target = null;
          await nextUpdate(popover);
          element.setAttribute('aria-expanded', 'true');
          popover.remove();
          expect(element.getAttribute('aria-expanded')).to.equal('true');
        });

        it(`should restore ARIA attributes on ${prop} when popover is added back`, () => {
          const parent = popover.parentNode;
          popover.remove();
          parent.appendChild(popover);
          expect(element.getAttribute('aria-haspopup')).to.equal('dialog');
          expect(element.getAttribute('aria-expanded')).to.equal('false');
          expect(element.getAttribute('aria-controls')).to.equal(popover.id);
        });
      });
    });

    it('should move ARIA attributes to ariaTarget when it is set after the target', async () => {
      const element = document.createElement('span');
      target.append(element);
      target.ariaTarget = element;

      popover.opened = true;
      await oneEvent(overlay, 'vaadin-overlay-open');

      ['aria-haspopup', 'aria-expanded', 'aria-controls'].forEach((attr) => {
        expect(target.hasAttribute(attr)).to.be.false;
        expect(element.hasAttribute(attr)).to.be.true;
      });
    });

    describe('ariaTarget in shadow root', () => {
      let element;

      beforeEach(async () => {
        target = fixtureSync('<div></div>');
        target.attachShadow({ mode: 'open' }).innerHTML = '<button>Target</button>';
        element = target.shadowRoot.firstElementChild;
        target.ariaTarget = element;
        popover.target = target;
        await nextUpdate(popover);
      });

      it('should set aria-controls element reference on the ariaTarget', () => {
        expect(element.ariaControlsElements).to.eql([popover]);
      });

      it('should remove aria-controls element reference from the ariaTarget when target is changed', async () => {
        popover.target = fixtureSync('<button>Other</button>');
        await nextUpdate(popover);
        expect(element.ariaControlsElements).to.be.null;
      });

      it('should remove aria-controls element reference from the ariaTarget when target is cleared', async () => {
        popover.target = null;
        await nextUpdate(popover);
        expect(element.ariaControlsElements).to.be.null;
      });

      it('should remove aria-controls element reference from the ariaTarget when popover is removed', () => {
        popover.remove();
        expect(element.ariaControlsElements).to.be.null;
      });
    });
  });

  describe('accessible name', () => {
    it('should not set aria-label on the host element by default', () => {
      expect(popover.hasAttribute('aria-label')).to.be.false;
    });

    it('should set aria-label on the host element when accessibleName is set', async () => {
      popover.accessibleName = 'Label text';
      await nextUpdate(popover);
      expect(popover.getAttribute('aria-label')).to.equal('Label text');
    });

    it('should remove aria-label from the host element when accessibleName is removed', async () => {
      popover.accessibleName = 'Label text';
      await nextUpdate(popover);

      popover.accessibleName = null;
      await nextUpdate(popover);
      expect(popover.hasAttribute('aria-label')).to.be.false;
    });

    it('should not set aria-labelledby on the host element by default', () => {
      expect(popover.hasAttribute('aria-labelledby')).to.be.false;
    });

    it('should set aria-labelledby the host element when accessibleNameRef is set', async () => {
      popover.accessibleNameRef = 'custom-label';
      await nextUpdate(popover);
      expect(popover.getAttribute('aria-labelledby')).to.equal('custom-label');
    });

    it('should remove aria-labelledby from the host element when accessibleNameRef is removed', async () => {
      popover.accessibleNameRef = 'custom-label';
      await nextUpdate(popover);

      popover.accessibleNameRef = null;
      await nextUpdate(popover);
      expect(popover.hasAttribute('aria-labelledby')).to.be.false;
    });
  });

  describe('autofocus', () => {
    let spy;

    beforeEach(() => {
      spy = sinon.spy(popover, 'focus');
    });

    it('should not focus the popover when opened by default', async () => {
      target.click();
      await oneEvent(overlay, 'vaadin-overlay-open');
      expect(spy).to.not.be.called;
    });

    it('should focus the popover when opened if autofocus is true', async () => {
      popover.autofocus = true;
      target.click();
      await oneEvent(overlay, 'vaadin-overlay-open');
      expect(spy).to.be.calledOnce;
    });

    describe('element with autofocus', () => {
      let input;

      beforeEach(() => {
        input = popover.querySelector('input');
        input.autofocus = true;
      });

      it('should focus the element with autofocus when opened', async () => {
        target.click();
        await oneEvent(overlay, 'vaadin-overlay-open');
        expect(getDeepActiveElement()).to.equal(input);
      });

      it('should focus the element with autofocus when opened if autofocus is true', async () => {
        popover.autofocus = true;
        target.click();
        await oneEvent(overlay, 'vaadin-overlay-open');
        expect(getDeepActiveElement()).to.equal(input);
      });

      it('should keep the popover opened when focusing the element with trigger set to focus', async () => {
        popover.trigger = ['focus'];
        await nextUpdate(popover);
        target.focus();
        await oneEvent(overlay, 'vaadin-overlay-open');
        expect(getDeepActiveElement()).to.equal(input);
        expect(popover.opened).to.be.true;
      });

      it('should focus the element with autofocus if autofocus is true in a shadow root', async () => {
        const host = fixtureSync('<div></div>');
        host.attachShadow({ mode: 'open' }).append(target, popover);
        popover.autofocus = true;
        await nextRender();
        target.click();
        await oneEvent(overlay, 'vaadin-overlay-open');
        expect(getDeepActiveElement()).to.equal(input);
      });
    });
  });

  describe('focus restoration', () => {
    describe('focus trigger', () => {
      beforeEach(async () => {
        popover.trigger = ['focus'];
        await nextUpdate(popover);

        target.focus();
        await oneEvent(overlay, 'vaadin-overlay-open');
      });

      it('should restore focus on Esc with trigger set to focus', async () => {
        const focusSpy = sinon.spy(target, 'focus');
        popover.focus();
        await sendKeys({ press: 'Escape' });
        await nextRender();

        expect(focusSpy).to.be.calledOnce;
      });

      it('should not re-open when restoring focus on Esc with trigger set to focus', async () => {
        popover.focus();
        await sendKeys({ press: 'Escape' });
        await nextRender();

        expect(popover.opened).to.be.false;
      });

      it('should not re-open when restoring focus on outside click with trigger set to focus', async () => {
        popover.focus();
        outsideClick();
        await nextRender();

        expect(popover.opened).to.be.false;
      });

      it('should re-open when re-focusing after closing on outside click with trigger set to focus', async () => {
        popover.focus();
        outsideClick();
        await nextRender();

        target.blur();
        target.focus();
        await nextRender();

        expect(popover.opened).to.be.true;
      });
    });

    describe('click trigger', () => {
      beforeEach(async () => {
        popover.trigger = ['click'];
        await nextUpdate(popover);

        target.click();
        await oneEvent(overlay, 'vaadin-overlay-open');
      });

      it('should restore focus on Esc with trigger set to click', async () => {
        const focusSpy = sinon.spy(target, 'focus');
        popover.focus();
        await sendKeys({ press: 'Escape' });
        await nextRender();

        expect(focusSpy).to.be.calledOnce;
      });

      it('should restore focus on outside click with trigger set to click', async () => {
        const focusSpy = sinon.spy(target, 'focus');
        outsideClick();
        await nextRender();

        expect(focusSpy).to.be.calledOnce;
      });

      it('should restore focus on close after Tab to overlay with trigger set to click', async () => {
        const focusSpy = sinon.spy(target, 'focus');
        tab(target);
        focusout(target, overlay);
        popover.focus();
        await sendKeys({ press: 'Escape' });
        await nextRender();

        expect(focusSpy).to.be.calledOnce;
      });
    });

    describe('hover trigger', () => {
      beforeEach(async () => {
        popover.trigger = ['hover'];
        await nextUpdate(popover);
      });

      it('should not restore focus on Esc with trigger set to hover', async () => {
        mouseenter(target);
        await oneEvent(overlay, 'vaadin-overlay-open');

        const focusSpy = sinon.spy(target, 'focus');
        popover.focus();
        await sendKeys({ press: 'Escape' });
        await nextRender();

        expect(focusSpy).to.not.be.called;
      });

      it('should set pointer-events: auto on the target when opened if modal', async () => {
        popover.modal = true;
        await nextUpdate(popover);

        mouseenter(target);
        await oneEvent(overlay, 'vaadin-overlay-open');

        expect(target.style.pointerEvents).to.equal('auto');
      });

      it('should remove pointer-events on the target when closed if modal', async () => {
        popover.modal = true;
        await nextUpdate(popover);

        mouseenter(target);
        await oneEvent(overlay, 'vaadin-overlay-open');

        mouseleave(target);
        await nextRender();

        expect(target.style.pointerEvents).to.equal('');
      });
    });

    describe('hover and focus trigger', () => {
      beforeEach(async () => {
        popover.trigger = ['hover', 'focus'];
        await nextUpdate(popover);

        target.focus();
        await oneEvent(overlay, 'vaadin-overlay-open');
      });

      it('should not restore focus when re-opening on hover after being restored', async () => {
        outsideClick();
        await nextRender();

        // Re-open overlay
        mouseenter(target);
        await nextRender();

        const focusSpy = sinon.spy(target, 'focus');
        popover.focus();
        await sendKeys({ press: 'Escape' });
        await nextRender();

        expect(focusSpy).to.not.be.called;
      });

      it('should restore focus when hover occurs after opening on focus', async () => {
        mouseenter(target);

        const focusSpy = sinon.spy(target, 'focus');
        popover.focus();
        await sendKeys({ press: 'Escape' });
        await nextRender();

        expect(focusSpy).to.be.calledOnce;
      });
    });

    describe('scroll behavior', () => {
      it('should not scroll the page when focusing the popover', async () => {
        // Create a tall element to make the page scrollable
        const spacer = fixtureSync(`
          <div style="height: 200vh"></div>
        `);
        document.body.insertBefore(spacer, document.body.firstChild);

        // Scroll to the top
        window.scrollTo(0, 0);

        // Open the popover
        popover.opened = true;
        await oneEvent(overlay, 'vaadin-overlay-open');

        // Focus the popover programmatically
        popover.focus();

        // The page should not have scrolled
        expect(window.scrollY).to.equal(0);
      });
    });
  });

  describe('Tab order', () => {
    ['default', 'focusElement'].forEach((suite) => {
      describe(suite, () => {
        let input;

        beforeEach(async () => {
          input = document.createElement('input');
          target.parentElement.appendChild(input);

          popover.trigger = [];
          popover.opened = true;

          if (suite === 'focusElement') {
            const wrapper = document.createElement('div');
            target.parentElement.insertBefore(wrapper, target);
            wrapper.focusElement = target;
            wrapper.appendChild(target);

            popover.target = wrapper;
          }
          await oneEvent(overlay, 'vaadin-overlay-open');
        });

        it('should focus the popover on target Tab', async () => {
          target.focus();

          const spy = sinon.spy(popover, 'focus');
          await sendKeys({ press: 'Tab' });

          expect(spy).to.be.calledOnce;
        });

        it('should focus the overlay content on popover Tab', async () => {
          target.focus();

          // Move focus to the popover
          await sendKeys({ press: 'Tab' });

          const spy = sinon.spy(popover.querySelector('input'), 'focus');

          // Move focus to the input inside the overlay
          await sendKeys({ press: 'Tab' });

          expect(spy).to.be.calledOnce;
        });

        it('should focus the target on overlay content part Shift Tab', async () => {
          target.focus();

          // Move focus to the overlay
          await sendKeys({ press: 'Tab' });

          const spy = sinon.spy(target, 'focus');

          // Move focus back to the target
          await sendKeys({ press: 'Shift+Tab' });

          expect(spy).to.be.calledOnce;
        });

        it('should focus the next element after target on last overlay child Tab', async () => {
          target.focus();

          // Move focus to the overlay
          await sendKeys({ press: 'Tab' });

          // Move focus to the input inside the overlay
          await sendKeys({ press: 'Tab' });

          const spy = sinon.spy(input, 'focus');

          // Move focus to the input after the overlay
          await sendKeys({ press: 'Tab' });

          expect(spy).to.be.calledOnce;
        });

        it('should focus the last overlay child on the next element Shift Tab', async () => {
          input.focus();

          const focusable = popover.querySelector('input');
          const spy = sinon.spy(focusable, 'focus');

          await sendKeys({ press: 'Shift+Tab' });

          expect(spy).to.be.calledOnce;
        });

        it('should not focus the popover on the next element Tab', async () => {
          // Add another input after the test input that focus can move to
          // Otherwise playwright sometimes wraps focus back to the popover instead of the body
          const anotherInput = document.createElement('input');
          input.after(anotherInput);

          input.focus();

          await sendKeys({ press: 'Tab' });

          expect(document.activeElement).to.equal(anotherInput);
        });

        it('should focus previous element on target Shift Tab while opened', async () => {
          target.parentElement.insertBefore(input, target);

          // Make popover open on focus
          popover.opened = false;
          popover.trigger = ['focus'];
          await nextUpdate(popover);

          target.focus();
          await oneEvent(overlay, 'vaadin-overlay-open');

          // Move focus back from the target
          await sendKeys({ press: 'Shift+Tab' });
          await nextRender();

          const activeElement = getDeepActiveElement();
          expect(activeElement).to.equal(input);
        });
      });
    });

    describe('focus trigger', () => {
      describe('popover after target', () => {
        let input;

        beforeEach(async () => {
          // DOM = [target, popover, input]
          target.parentElement.insertBefore(target, popover);

          input = document.createElement('input');
          target.parentElement.appendChild(input);

          popover.trigger = ['focus'];
          target.focus();

          await oneEvent(overlay, 'vaadin-overlay-open');
        });

        it('should focus the next element after target on last overlay child Tab', async () => {
          // Move focus to the overlay
          await sendKeys({ press: 'Tab' });

          // Move focus to the input inside the overlay
          await sendKeys({ press: 'Tab' });

          // Move focus to the input after the overlay
          await sendKeys({ press: 'Tab' });

          const activeElement = getDeepActiveElement();
          expect(activeElement).to.equal(input);
        });

        it('should focus the popover on focusable content Shift Tab', async () => {
          // Move focus to the overlay
          await sendKeys({ press: 'Tab' });

          // Move focus to the input inside the overlay
          await sendKeys({ press: 'Tab' });

          // Move focus back to the popover
          await sendKeys({ press: 'Shift+Tab' });

          const activeElement = getDeepActiveElement();
          expect(activeElement).to.equal(popover);
        });
      });

      describe('popover before target', () => {
        let before;

        beforeEach(async () => {
          // DOM = [before, popover, target, input]
          before = document.createElement('input');
          const input = document.createElement('input');
          target.parentElement.insertBefore(popover, target);
          target.parentElement.insertBefore(before, popover);
          target.parentElement.appendChild(input);

          popover.trigger = ['focus'];
          target.focus();
          await oneEvent(overlay, 'vaadin-overlay-open');
        });

        it('should focus previous element on target Shift Tab without entering popover', async () => {
          // Shift+Tab from target must not land on the popover (DOM-prev).
          await sendKeys({ press: 'Shift+Tab' });
          await nextRender();

          expect(getDeepActiveElement()).to.equal(before);
        });
      });
    });

    describe('noTabFocus', () => {
      let input, overlayInput;

      beforeEach(async () => {
        // DOM = [target, popover, input]
        target.parentElement.insertBefore(target, popover);

        input = document.createElement('input');
        target.parentElement.appendChild(input);

        overlayInput = popover.querySelector('input');

        popover.trigger = [];
        popover.noTabFocus = true;
        popover.opened = true;
        await oneEvent(overlay, 'vaadin-overlay-open');
      });

      it('should focus next element after target on target Tab', async () => {
        target.focus();

        await sendKeys({ press: 'Tab' });

        expect(getDeepActiveElement()).to.equal(input);
      });

      it('should focus target on next element Shift Tab', async () => {
        input.focus();

        await sendKeys({ press: 'Shift+Tab' });

        expect(getDeepActiveElement()).to.equal(target);
      });

      it('should focus next element after target on last overlay child Tab', async () => {
        overlayInput.focus();

        await sendKeys({ press: 'Tab' });

        expect(getDeepActiveElement()).to.equal(input);
      });

      it('should focus target on popover host Shift Tab', async () => {
        popover.focus();

        await sendKeys({ press: 'Shift+Tab' });

        expect(getDeepActiveElement()).to.equal(target);
      });

      it('should not affect modal popover behavior', async () => {
        popover.opened = false;
        await nextUpdate(popover);
        popover.modal = true;
        popover.opened = true;
        await oneEvent(overlay, 'vaadin-overlay-open');

        target.focus();
        await sendKeys({ press: 'Tab' });

        // Modal popover uses overlay focus trap; noTabFocus has no effect.
        expect(getDeepActiveElement()).to.equal(popover);
      });

      describe('popover last in DOM', () => {
        beforeEach(() => {
          // DOM = [target, popover]
          input.remove();
        });

        it('should not focus popover on target Tab', async () => {
          target.focus();
          await sendKeys({ press: 'Tab' });

          // Nothing to Tab to past the popover, so focus stays on target.
          expect(getDeepActiveElement()).to.equal(target);
        });
      });

      describe('sibling between target and popover', () => {
        beforeEach(() => {
          // DOM = [target, input, popover] — native Tab from input would land on the popover.
          target.parentElement.appendChild(popover);
        });

        it('should not focus popover on sibling Tab', async () => {
          input.focus();
          await sendKeys({ press: 'Tab' });

          expect(getDeepActiveElement()).to.equal(input);
        });
      });

      describe('popover before target, focus trigger', () => {
        let beforeInput;

        beforeEach(async () => {
          // DOM = [beforeInput, popover, target, input]
          beforeInput = document.createElement('input');
          target.parentElement.insertBefore(popover, target);
          target.parentElement.insertBefore(beforeInput, popover);

          popover.opened = false;
          popover.trigger = ['focus'];
          await nextUpdate(popover);

          target.focus();
          await oneEvent(overlay, 'vaadin-overlay-open');
        });

        it('should not focus popover on target Shift Tab', async () => {
          await sendKeys({ press: 'Shift+Tab' });
          await nextRender();

          expect(getDeepActiveElement()).to.equal(beforeInput);
        });
      });

      describe('popover first in DOM', () => {
        let firstInput;

        beforeEach(() => {
          // DOM = [popover, firstInput, target, input] — native Shift+Tab
          // from firstInput would land on the popover host.
          firstInput = document.createElement('input');
          target.parentElement.insertBefore(popover, target);
          target.parentElement.insertBefore(firstInput, target);
        });

        it('should not focus popover on sibling Shift Tab', async () => {
          firstInput.focus();
          await sendKeys({ press: 'Shift+Tab' });

          expect(getDeepActiveElement()).to.equal(firstInput);
        });
      });
    });
  });

  describe('in shadow root', () => {
    let host, lastGlobalFocusable, first, last;

    before(() => {
      customElements.define(
        'slotted-popover-host',
        class extends HTMLElement {
          constructor() {
            super();
            this.attachShadow({ mode: 'open' }).innerHTML = `
              <button>Target</button>
              <vaadin-popover>
                <slot></slot>
              </vaadin-popover>
            `;
          }
        },
      );
    });

    beforeEach(async () => {
      [host, lastGlobalFocusable] = fixtureSync(`
        <div>
          <slotted-popover-host>
            <button>First</button>
            <button>Last</button>
          </slotted-popover-host>
          <input id="last-global-focusable" />
        </div>
      `).children;
      [first, last] = host.children;
      target = host.shadowRoot.querySelector('button');
      popover = host.shadowRoot.querySelector('vaadin-popover');
      popover.target = target;
      await nextRender();
      overlay = popover.shadowRoot.querySelector('vaadin-popover-overlay');
    });

    describe('click trigger', () => {
      beforeEach(async () => {
        target.focus();
        target.click();
        await oneEvent(overlay, 'vaadin-overlay-open');
      });

      it('should focus the next element after target on last slotted child Tab', async () => {
        last.focus();
        await sendKeys({ press: 'Tab' });

        expect(getDeepActiveElement()).to.equal(lastGlobalFocusable);
      });

      it('should focus the popover on first slotted child Shift Tab', async () => {
        first.focus();
        await sendKeys({ press: 'Shift+Tab' });

        expect(getDeepActiveElement()).to.equal(popover);
      });
    });

    describe('focus trigger', () => {
      beforeEach(async () => {
        popover.trigger = ['focus'];
        target.focus();
        await oneEvent(overlay, 'vaadin-overlay-open');
      });

      it('should not close when focus moves to slotted content', async () => {
        // Move focus to the popover
        await sendKeys({ press: 'Tab' });

        // Move focus to the first slotted child
        await sendKeys({ press: 'Tab' });
        await nextRender();

        expect(getDeepActiveElement()).to.equal(first);
        expect(popover.opened).to.be.true;
      });

      it('should not close on target focusout to slotted content', async () => {
        focusout(target, first);
        await nextUpdate(popover);

        expect(popover.opened).to.be.true;
      });
    });

    describe('hover trigger', () => {
      beforeEach(async () => {
        popover.trigger = ['hover'];
        mouseenter(target);
        await oneEvent(overlay, 'vaadin-overlay-open');
      });

      it('should not close on target mouseleave to slotted content', async () => {
        mouseleave(target, first);
        await nextUpdate(popover);

        expect(popover.opened).to.be.true;
      });
    });
  });
});
