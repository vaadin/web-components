import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendKeys, sendMouse } from '@vaadin/test-runner-commands';
import { fire, fixtureSync, nextRender } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '@vaadin/popover/src/vaadin-popover.js';
import '../src/vaadin-side-nav-button.js';
import '../src/vaadin-side-nav.js';
import { getDeepActiveElement } from '@vaadin/a11y-base/src/focus-utils.js';
import { Tooltip } from '@vaadin/tooltip/src/vaadin-tooltip.js';

describe('side-nav-button', () => {
  let button, content, nativeButton;

  before(() => {
    Tooltip.setDefaultHoverDelay(0);
    Tooltip.setDefaultHideDelay(0);
  });

  beforeEach(async () => {
    button = fixtureSync(`
      <vaadin-side-nav-button>
        <span slot="prefix">P</span>
        Label
      </vaadin-side-nav-button>
    `);
    await nextRender();
    content = button.shadowRoot.querySelector('[part="content"]');
    nativeButton = button.shadowRoot.querySelector('[part="button"]');
  });

  afterEach(async () => {
    await resetMouse();
  });

  it('should have a valid static "is" getter', () => {
    expect(customElements.get('vaadin-side-nav-button').is).to.equal('vaadin-side-nav-button');
  });

  it('should set role="listitem" by default', () => {
    expect(button.getAttribute('role')).to.equal('listitem');
  });

  it('should keep a custom role', async () => {
    button = fixtureSync('<vaadin-side-nav-button role="none">Label</vaadin-side-nav-button>');
    await nextRender();
    expect(button.getAttribute('role')).to.equal('none');
  });

  it('should set has-prefix attribute when prefix is slotted', () => {
    expect(button.hasAttribute('has-prefix')).to.be.true;
  });

  it('should set has-suffix attribute when suffix is slotted', async () => {
    const suffix = document.createElement('span');
    suffix.slot = 'suffix';
    button.append(suffix);
    await nextRender();
    expect(button.hasAttribute('has-suffix')).to.be.true;
  });

  it('should disable the native button when disabled', async () => {
    button.disabled = true;
    await nextRender();
    expect(nativeButton.disabled).to.be.true;
  });

  ['content padding', 'native button'].forEach((area) => {
    describe(`${area} click`, () => {
      let spy, position;

      beforeEach(() => {
        spy = sinon.spy();
        button.addEventListener('click', spy);
        const { x, y } = (area === 'native button' ? nativeButton : content).getBoundingClientRect();
        position = [Math.ceil(x) + 2, Math.ceil(y) + 2];
      });

      it('should fire a single click event and focus the native button', async () => {
        await sendMouse({ type: 'click', position });
        expect(spy).to.be.calledOnce;
        expect(getDeepActiveElement()).to.equal(nativeButton);
      });

      it('should not fire click event when disabled', async () => {
        button.disabled = true;
        await nextRender();
        await sendMouse({ type: 'click', position });
        expect(spy).to.be.not.called;
      });
    });
  });

  it('should focus the native button when calling focus() on the host', () => {
    button.focus();
    expect(getDeepActiveElement()).to.equal(nativeButton);
  });

  describe('popover', () => {
    let popover;

    beforeEach(async () => {
      popover = document.createElement('vaadin-popover');
      popover.append(document.createElement('input'));
      button.after(popover);
      popover.target = button;
      await nextRender();
    });

    afterEach(() => {
      popover.remove();
    });

    it('should set popover ARIA attributes on the native button', async () => {
      nativeButton.click();
      await nextRender();
      expect(popover.opened).to.be.true;
      expect(nativeButton.getAttribute('aria-expanded')).to.equal('true');
      expect(button.hasAttribute('aria-expanded')).to.be.false;
    });

    it('should restore focus to the native button when closing popover on Esc', async () => {
      nativeButton.focus();
      await sendKeys({ press: 'Enter' });
      await nextRender();
      popover.querySelector('input').focus();
      await sendKeys({ press: 'Escape' });
      await nextRender();
      expect(popover.opened).to.be.false;
      expect(getDeepActiveElement()).to.equal(nativeButton);
    });

    it('should not show the label tooltip while the popover is open', async () => {
      button.mode = 'icon-only';
      nativeButton.click();
      await nextRender();
      fire(content, 'mouseenter');
      expect(button.querySelector('vaadin-tooltip').opened).to.be.not.ok;
    });

    it('should not throw when a not attached button is set as popover target', () => {
      expect(() => {
        popover.target = document.createElement('vaadin-side-nav-button');
      }).to.not.throw(Error);
    });
  });

  it('should get mode from the side nav', async () => {
    const sideNav = fixtureSync(`
      <vaadin-side-nav mode="icon-only">
        <vaadin-side-nav-button>Label</vaadin-side-nav-button>
      </vaadin-side-nav>
    `);
    await nextRender();
    expect(sideNav.querySelector('vaadin-side-nav-button').mode).to.equal('icon-only');
  });

  describe('label tooltip', () => {
    beforeEach(async () => {
      button.mode = 'icon-only';
      await nextRender();
    });

    it('should show the label in a slotted tooltip on mouseenter', () => {
      const tooltip = button.querySelector('vaadin-tooltip[slot="tooltip"]');
      fire(content, 'mouseenter');
      expect(tooltip.opened).to.be.true;
      expect(tooltip.text).to.equal('Label');
    });

    it('should show the label in a slotted tooltip on mouseenter when disabled', async () => {
      button.disabled = true;
      await nextRender();
      const tooltip = button.querySelector('vaadin-tooltip[slot="tooltip"]');
      const { x, y } = content.getBoundingClientRect();
      await sendMouse({ type: 'move', position: [Math.ceil(x) + 2, Math.ceil(y) + 2] });
      expect(tooltip.opened).to.be.true;
    });

    it('should replace the label tooltip with a custom tooltip', async () => {
      const custom = document.createElement('vaadin-tooltip');
      custom.slot = 'tooltip';
      custom.text = 'Custom';
      button.appendChild(custom);
      await nextRender();
      expect(button.querySelectorAll('vaadin-tooltip')).to.have.lengthOf(1);
      fire(content, 'mouseenter');
      expect(custom.opened).to.be.true;
    });
  });
});
