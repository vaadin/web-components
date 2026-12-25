import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/vaadin-lumo-styles/src/global/index.css';
import '@vaadin/vaadin-lumo-styles/src/props/index.css';
import '@vaadin/vaadin-lumo-styles/components/side-nav.css';
import '@vaadin/vaadin-lumo-styles/components/icon.css';
import '@vaadin/vaadin-lumo-styles/components/badge.css';
import '../not-animated-styles.css';
import '@vaadin/vaadin-lumo-styles/components/tooltip.css';
import '@vaadin/tooltip/test/not-animated-styles.css';
import '../../../vaadin-side-nav-button.js';
import '../../../vaadin-side-nav.js';
import '@vaadin/badge';
import '@vaadin/icon';
import '@vaadin/icons';
import { Tooltip } from '@vaadin/tooltip/src/vaadin-tooltip.js';

describe('side-nav-button', () => {
  let div, element;

  beforeEach(async () => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
    div.style.padding = '10px';
    element = fixtureSync(
      `
        <vaadin-side-nav-button>
          <vaadin-icon icon="vaadin:bell" slot="prefix"></vaadin-icon>
          <span>Notifications</span>
          <vaadin-badge slot="suffix" theme="number-only" number="3"></vaadin-badge>
        </vaadin-side-nav-button>
      `,
      div,
    );
    await nextRender();
  });

  it('basic', async () => {
    await visualDiff(div, 'basic');
  });

  it('focused', async () => {
    await sendKeys({ press: 'Tab' });
    await visualDiff(div, 'focused');
  });

  it('disabled', async () => {
    element.disabled = true;
    await nextRender();
    await visualDiff(div, 'disabled');
  });

  it('icon-only', async () => {
    element.mode = 'icon-only';
    div.style.paddingInlineEnd = '20px';
    await nextRender();
    await visualDiff(div, 'icon-only');
  });

  it('icon-on-top', async () => {
    element.mode = 'icon-on-top';
    await nextRender();
    await visualDiff(div, 'icon-on-top');
  });

  it('icon-only no prefix', async () => {
    element.mode = 'icon-only';
    element.querySelector('[slot="prefix"]').remove();
    div.style.paddingInlineEnd = '20px';
    await nextRender();
    await visualDiff(div, 'icon-only-no-prefix');
  });

  it('icon-on-top no prefix', async () => {
    element.mode = 'icon-on-top';
    element.querySelector('[slot="prefix"]').remove();
    await nextRender();
    await visualDiff(div, 'icon-on-top-no-prefix');
  });

  describe('tooltip', () => {
    let content;

    before(() => {
      Tooltip.setDefaultHoverDelay(0);
    });

    beforeEach(async () => {
      element.mode = 'icon-only';
      div.style.paddingInlineEnd = '100px';
      await nextRender();
      content = element.shadowRoot.querySelector('[part="content"]');
    });

    afterEach(async () => {
      await resetMouse();
    });

    it('default', async () => {
      await sendMouseToElement({ type: 'move', element: content });
      await nextRender();
      await visualDiff(div, 'icon-only-tooltip');
    });

    it('disabled', async () => {
      element.disabled = true;
      await nextRender();
      await sendMouseToElement({ type: 'move', element: content });
      await nextRender();
      await visualDiff(div, 'icon-only-tooltip-disabled');
    });
  });
});
