import { expect } from '@vaadin/chai-plugins';
import { escKeyDown, fixtureSync, mousedown, nextRender, oneEvent } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './fixtures/mock-dialog.js';
import './fixtures/mock-overlay.js';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';

customElements.define(
  'overlay-field-wrapper',
  class extends HTMLElement {
    constructor() {
      super();

      this.attachShadow({ mode: 'open' });

      const overlay = document.createElement('mock-overlay');
      overlay.focusTrap = true;
      overlay.renderer = (root) => {
        if (!root.firstChild) {
          root.appendChild(document.createElement('input'));
        }
      };

      const input = document.createElement('input');

      this.shadowRoot.append(overlay, input);
    }
  },
);

customElements.define(
  'focus-input-wrapper',
  class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.shadowRoot.innerHTML = `<slot></slot>`;
    }
  },
);

describe('restore focus', () => {
  let wrapper, overlay, focusable, focusInput;

  beforeEach(async () => {
    focusInput = document.createElement('input');
    wrapper = fixtureSync('<overlay-field-wrapper></overlay-field-wrapper>');
    await nextRender();
    overlay = wrapper.shadowRoot.querySelector('mock-overlay');
    focusable = wrapper.shadowRoot.querySelector('input');
  });

  describe('default', () => {
    beforeEach(() => {
      document.body.appendChild(focusInput);
    });

    afterEach(() => {
      document.body.removeChild(focusInput);
    });

    it('should not restore focus on close by default', async () => {
      focusInput.focus();
      overlay.opened = true;
      await oneEvent(overlay, 'vaadin-overlay-open');
      overlay.opened = false;
      expect(getDeepActiveElement()).to.not.equal(focusInput);
    });

    describe('restoreFocusNode', () => {
      beforeEach(() => {
        overlay.restoreFocusNode = focusInput;
      });

      it('should not restore focus on close by default', async () => {
        focusInput.focus();
        overlay.opened = true;
        await oneEvent(overlay, 'vaadin-overlay-open');
        overlay.opened = false;
        expect(getDeepActiveElement()).to.not.equal(focusInput);
      });
    });
  });

  describe('restoreFocusOnClose', () => {
    beforeEach(() => {
      overlay.restoreFocusOnClose = true;
    });

    describe('basic', () => {
      beforeEach(() => {
        document.body.appendChild(focusInput);
      });

      afterEach(() => {
        document.body.removeChild(focusInput);
      });

      it('should restore focus on close', async () => {
        focusInput.focus();
        overlay.opened = true;
        await oneEvent(overlay, 'vaadin-overlay-open');
        overlay.opened = false;
        expect(getDeepActiveElement()).to.equal(focusInput);
      });

      it('should restore focus on close in Shadow DOM', async () => {
        focusable.focus();
        overlay.opened = true;
        await oneEvent(overlay, 'vaadin-overlay-open');
        overlay.opened = false;
        expect(getDeepActiveElement()).to.equal(focusable);
      });

      it('should not restore focus on close if focus was moved outside overlay', async () => {
        focusInput.focus();
        overlay.opened = true;
        await oneEvent(overlay, 'vaadin-overlay-open');
        focusable.focus();
        overlay.opened = false;
        expect(getDeepActiveElement()).to.equal(focusable);
      });

      describe('restoreFocusNode', () => {
        beforeEach(() => {
          overlay.restoreFocusNode = focusInput;
        });

        it('should restore focus to the restoreFocusNode', async () => {
          focusable.focus();
          overlay.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');
          overlay.opened = false;
          expect(getDeepActiveElement()).to.equal(focusInput);
        });
      });

      describe('prevent scroll', () => {
        it('should prevent scroll when restoring focus on close after mousedown', async () => {
          focusable.focus();
          overlay.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');
          const spy = sinon.spy(focusable, 'focus');
          mousedown(document.body);
          overlay.opened = false;
          expect(spy).to.be.calledOnce;
          expect(spy.firstCall.args[0]).to.deep.include({ preventScroll: true });
        });

        it('should not prevent scroll when restoring focus on close after keydown', async () => {
          focusable.focus();
          overlay.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');
          const spy = sinon.spy(focusable, 'focus');
          escKeyDown(document.body);
          overlay.opened = false;
          expect(spy).to.be.calledOnce;
          expect(spy.firstCall.args[0]).to.deep.include({ preventScroll: false });
        });
      });

      describe('focusVisible', () => {
        it('should set focusVisible: false when restoring focus on close after mousedown', async () => {
          focusable.focus();
          overlay.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');
          const spy = sinon.spy(focusable, 'focus');
          mousedown(document.body);
          overlay.opened = false;
          expect(spy).to.be.calledOnce;
          expect(spy.firstCall.args[0]).to.deep.include({ focusVisible: false });
        });

        it('should set focusVisible: true when restoring focus on close after keydown', async () => {
          focusable.focus();
          overlay.opened = true;
          await oneEvent(overlay, 'vaadin-overlay-open');
          const spy = sinon.spy(focusable, 'focus');
          escKeyDown(document.body);
          overlay.opened = false;
          expect(spy).to.be.calledOnce;
          expect(spy.firstCall.args[0]).to.deep.include({ focusVisible: true });
        });
      });
    });
  });
});

// Emulate dialog DOM structure, where the content root is slotted into the overlay
describe('custom content root', () => {
  let wrapper, overlay, contentRoot, focusInput;

  beforeEach(async () => {
    focusInput = document.createElement('input');
    document.body.appendChild(focusInput);

    wrapper = fixtureSync('<mock-dialog></mock-dialog>');
    await nextRender();
    overlay = wrapper.shadowRoot.querySelector('mock-dialog-overlay');
    contentRoot = wrapper.querySelector('div');

    overlay.restoreFocusOnClose = true;
  });

  afterEach(() => {
    document.body.removeChild(focusInput);
  });

  it('should restore focus from the element in content root on close', async () => {
    focusInput.focus();

    overlay.opened = true;
    await oneEvent(overlay, 'vaadin-overlay-open');

    const input = contentRoot.querySelector('input');
    input.focus();

    overlay.opened = false;
    expect(getDeepActiveElement()).to.equal(focusInput);
  });
});

customElements.define(
  'slotted-overlay-wrapper',
  class extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' }).innerHTML = `
        <mock-overlay>
          <slot name="inside"></slot>
        </mock-overlay>
        <slot name="outside"></slot>
      `;
    }
  },
);

describe('slotted content', () => {
  let overlay, focusInput, inside, outside;

  beforeEach(async () => {
    let wrapper;
    [focusInput, wrapper] = fixtureSync(`
      <div>
        <input />
        <slotted-overlay-wrapper>
          <input slot="inside" />
          <input slot="outside" />
        </slotted-overlay-wrapper>
      </div>
    `).children;
    await nextRender();
    overlay = wrapper.shadowRoot.querySelector('mock-overlay');
    overlay.restoreFocusOnClose = true;
    [inside, outside] = wrapper.children;

    focusInput.focus();
    overlay.opened = true;
    await oneEvent(overlay, 'vaadin-overlay-open');
  });

  it('should restore focus from the element slotted into the overlay on close', () => {
    inside.focus();
    overlay.opened = false;
    expect(getDeepActiveElement()).to.equal(focusInput);
  });

  it('should not restore focus on close if focus was moved to the element slotted outside', () => {
    outside.focus();
    overlay.opened = false;
    expect(getDeepActiveElement()).to.equal(outside);
  });
});
