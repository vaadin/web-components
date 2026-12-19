import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fire, fixtureSync, nextRender, nextUpdate } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '../vaadin-button.js';
import type { Button } from '../vaadin-button.js';

describe('vaadin-button', () => {
  let button: Button;

  describe('custom element definition', () => {
    let tagName: string;

    beforeEach(() => {
      button = fixtureSync('<vaadin-button></vaadin-button>');
      tagName = button.tagName.toLowerCase();
    });

    it('should be defined in custom element registry', () => {
      expect(customElements.get(tagName)).to.be.ok;
    });

    it('should have a valid static "is" getter', () => {
      expect((customElements.get(tagName) as any).is).to.equal(tagName);
    });
  });

  describe('role', () => {
    describe('default', () => {
      beforeEach(async () => {
        button = fixtureSync('<vaadin-button>Press me</vaadin-button>');
        await nextRender();
      });

      it('should set role attribute to button by default', () => {
        expect(button.getAttribute('role')).to.equal('button');
      });
    });

    describe('custom', () => {
      beforeEach(async () => {
        button = fixtureSync('<vaadin-button role="menuitem">Press me</vaadin-button>');
        await nextRender();
      });

      it('should not override custom role attribute', () => {
        expect(button.getAttribute('role')).to.equal('menuitem');
      });
    });
  });

  describe('keyboard', () => {
    beforeEach(async () => {
      button = fixtureSync('<vaadin-button>Press me</vaadin-button>');
      await nextRender();
      button.focus();
    });

    ['Enter', 'Space'].forEach((key) => {
      it(`should fire click event on ${key}`, async () => {
        const spy = sinon.spy();
        button.addEventListener('click', spy);

        await sendKeys({ down: key });

        expect(spy.calledOnce).to.be.true;
      });

      it(`should not fire click event on ${key} when disabled`, async () => {
        const spy = sinon.spy();
        button.addEventListener('click', spy);
        button.disabled = true;
        await nextUpdate(button);

        await sendKeys({ down: key });

        expect(spy.called).to.be.false;
      });

      const modifiers = ['Shift', 'Control', 'Alt'];
      if (navigator.platform === 'MacIntel') {
        modifiers.push('Meta');
      }

      modifiers.forEach((modifier) => {
        it(`should not fire click event on ${key} when using modifier ${modifier}`, async () => {
          const spy = sinon.spy();
          button.addEventListener('click', spy);

          await sendKeys({ down: modifier });
          await sendKeys({ down: key });

          expect(spy.called).to.be.false;
          await sendKeys({ up: modifier });
        });
      });

      it(`should prevent default behavior for keydown event on ${key}`, async () => {
        const spy = sinon.spy();
        button.addEventListener('keydown', spy);

        await sendKeys({ down: key });

        const event = spy.firstCall.args[0];
        expect(event).to.be.an.instanceOf(KeyboardEvent);
        expect(event.defaultPrevented).to.be.true;
      });
    });

    it('should not prevent default behavior for keydown event on non-activation key', async () => {
      const spy = sinon.spy();
      button.addEventListener('keydown', spy);

      await sendKeys({ down: 'ArrowDown' });

      const event = spy.firstCall.args[0];
      expect(event).to.be.an.instanceOf(KeyboardEvent);
      expect(event.defaultPrevented).to.be.false;
    });
  });

  describe('disabled', () => {
    let lastGlobalFocusable: HTMLInputElement;

    beforeEach(async () => {
      [button, lastGlobalFocusable] = fixtureSync(
        `<div>
          <vaadin-button disabled>Press me</vaadin-button>
          <input id="last-global-focusable" />
        </div>`,
      ).children as unknown as [Button, HTMLInputElement];
      await nextRender();
    });

    afterEach(async () => {
      await resetMouse();
    });

    it('should prevent programmatic focus when disabled', () => {
      lastGlobalFocusable.focus();
      button.focus();
      expect(document.activeElement).to.equal(lastGlobalFocusable);
    });

    it('should prevent pointer focus when disabled', async () => {
      await sendMouseToElement({ type: 'click', element: button });
      expect(document.activeElement).to.equal(document.body);
    });

    it('should prevent keyboard focus when disabled', async () => {
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(lastGlobalFocusable);
    });

    ['mousedown', 'mouseup', 'click', 'dblclick', 'keypress', 'keydown', 'keyup'].forEach((eventType) => {
      it(`should suppress ${eventType} events when disabled`, () => {
        const spy = sinon.spy();
        button.addEventListener(eventType, spy, true);
        fire(button, eventType);
        expect(spy.called).to.be.false;
      });
    });
  });

  describe('disabled and accessible', () => {
    let lastGlobalFocusable: HTMLInputElement;

    before(() => {
      window.Vaadin.featureFlags ??= {};
      window.Vaadin.featureFlags.accessibleDisabledButtons = true;
    });

    after(() => {
      window.Vaadin.featureFlags!.accessibleDisabledButtons = false;
    });

    beforeEach(async () => {
      [button, lastGlobalFocusable] = fixtureSync(
        `<div>
          <vaadin-button disabled>Press me</vaadin-button>
          <input id="last-global-focusable" />
        </div>`,
      ).children as unknown as [Button, HTMLInputElement];
      await nextRender();
    });

    afterEach(async () => {
      await resetMouse();
    });

    it('should allow programmatic focus when disabled', () => {
      button.focus();
      expect(document.activeElement).to.equal(button);
    });

    it('should allow pointer focus when disabled', async () => {
      await sendMouseToElement({ type: 'click', element: button });
      expect(document.activeElement).to.equal(button);
    });

    it('should allow keyboard focus when disabled', async () => {
      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(button);

      await sendKeys({ press: 'Tab' });
      expect(document.activeElement).to.equal(lastGlobalFocusable);
    });
  });

  describe('loading indicator', () => {
    beforeEach(async () => {
      button = fixtureSync('<vaadin-button><span slot="prefix">+</span>Save</vaadin-button>');
      await nextRender();
    });

    const getPart = (name: string) => button.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

    it('should toggle loading and has-loading-text attributes on loadingIndicator change', () => {
      button.loadingIndicator = '';
      expect(button.hasAttribute('loading')).to.equal(true);
      expect(button.hasAttribute('has-loading-text')).to.equal(false);

      button.loadingIndicator = 'Saving';
      expect(button.hasAttribute('loading')).to.equal(true);
      expect(button.hasAttribute('has-loading-text')).to.equal(true);

      button.loadingIndicator = null;
      expect(button.hasAttribute('loading')).to.equal(false);
      expect(button.hasAttribute('has-loading-text')).to.equal(false);
    });

    it('should enter and leave the loading state with the loading-indicator attribute', () => {
      button.setAttribute('loading-indicator', '');
      expect(button.hasAttribute('loading')).to.equal(true);

      button.removeAttribute('loading-indicator');
      expect(button.hasAttribute('loading')).to.equal(false);
    });

    it('should only show the spinner in the loading state', () => {
      expect(getPart('loader')).to.equal(null);

      button.loadingIndicator = '';
      expect(getComputedStyle(getPart('loader')!).display).to.not.equal('none');

      button.loadingIndicator = null;
      expect(getPart('loader')).to.equal(null);
    });

    it('should toggle the spinner on loadingSpinnerHidden change while loading', () => {
      button.loadingIndicator = 'Saving';

      button.loadingSpinnerHidden = true;
      expect(getPart('loader')).to.equal(null);

      button.loadingSpinnerHidden = false;
      expect(getPart('loader')).to.be.instanceOf(HTMLElement);
    });

    it('should keep the content in the layout, but invisible, without a loading text', () => {
      const { width } = button.getBoundingClientRect();
      button.loadingIndicator = '';
      expect(button.getBoundingClientRect().width).to.equal(width);
      expect(getComputedStyle(getPart('label')!).display).to.not.equal('none');
      expect(getComputedStyle(getPart('label')!).opacity).to.equal('0');
      expect(getComputedStyle(button.querySelector('[slot="prefix"]')!).opacity).to.equal('0');
    });

    it('should hide the content and show the loading text with a loading text', () => {
      button.loadingIndicator = 'Saving, please wait';
      ['prefix', 'label', 'suffix'].forEach((part) => {
        expect(getComputedStyle(getPart(part)!).display).to.equal('none');
      });
      expect(getPart('loading-text')!.textContent).to.equal('Saving, please wait');
    });

    it('should show the content again when leaving the loading state', () => {
      button.loadingIndicator = 'Saving';
      button.loadingIndicator = null;
      expect(getPart('loading-text')).to.equal(null);
      expect(getComputedStyle(getPart('label')!).display).to.not.equal('none');
      expect(getComputedStyle(getPart('label')!).opacity).to.equal('1');
    });

    it('should start the spinner animation without a delay', () => {
      button.loadingIndicator = '';
      const animations = getPart('loader')!.getAnimations();
      expect(animations.length).to.be.greaterThan(0);
      animations.forEach((animation) => {
        expect(animation.effect!.getTiming().delay).to.equal(0);
      });
    });

    ['', 'Saving'].forEach((loadingIndicator) => {
      it(`should keep the baseline alignment with loadingIndicator "${loadingIndicator}"`, async () => {
        const wrapper = fixtureSync('<div><span>Text</span> <vaadin-button>Save</vaadin-button></div>');
        const text = wrapper.querySelector('span')!;
        button = wrapper.querySelector('vaadin-button')!;
        await nextRender();
        const offset = text.getBoundingClientRect().top - button.getBoundingClientRect().top;
        button.loadingIndicator = loadingIndicator;
        await nextUpdate(button);
        expect(text.getBoundingClientRect().top - button.getBoundingClientRect().top).to.equal(offset);
      });
    });

    it('should not prevent clicks in the loading state', () => {
      const spy = sinon.spy();
      button.addEventListener('click', spy);
      button.loadingIndicator = '';
      button.click();
      expect(spy.callCount).to.equal(1);
    });
  });
});
