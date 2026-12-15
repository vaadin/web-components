import { expect } from '@vaadin/chai-plugins';
import { fire, fixtureSync, nextRender } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import '@vaadin/popover/src/vaadin-popover.js';
import '../src/vaadin-side-nav.js';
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

  it('should fire a single click event from the native button when clicking the content padding', () => {
    const spy = sinon.spy((event) => event.composedPath()[0]);
    button.addEventListener('click', spy);
    content.click();
    expect(spy).to.be.calledOnce;
    expect(spy.firstCall.returnValue).to.equal(nativeButton);
  });

  it('should fire a single click event when clicking the native button', () => {
    const spy = sinon.spy();
    button.addEventListener('click', spy);
    nativeButton.click();
    expect(spy).to.be.calledOnce;
  });

  it('should set popover ARIA attributes on the native button', async () => {
    const wrapper = fixtureSync(`
      <div>
        <vaadin-side-nav-button id="button">Label</vaadin-side-nav-button>
        <vaadin-popover for="button"></vaadin-popover>
      </div>
    `);
    await nextRender();
    const [button, popover] = wrapper.children;
    const nativeButton = button.shadowRoot.querySelector('[part="button"]');
    nativeButton.click();
    await nextRender();
    expect(popover.opened).to.be.true;
    expect(nativeButton.getAttribute('aria-expanded')).to.equal('true');
    expect(button.hasAttribute('aria-expanded')).to.be.false;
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

    it('should remove the tooltip when the button has no prefix', async () => {
      button.querySelector('[slot="prefix"]').remove();
      await nextRender();
      expect(button.querySelector('vaadin-tooltip')).to.be.null;
    });
  });
});
