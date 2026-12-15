import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/vaadin-lumo-styles/src/global/index.css';
import '@vaadin/vaadin-lumo-styles/src/props/index.css';
import '@vaadin/vaadin-lumo-styles/components/side-nav.css';
import '@vaadin/vaadin-lumo-styles/components/icon.css';
import '@vaadin/vaadin-lumo-styles/components/badge.css';
import '../not-animated-styles.css';
import '../../../vaadin-side-nav.js';
import '@vaadin/badge';
import '@vaadin/icon';
import '@vaadin/icons';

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
          <vaadin-badge slot="suffix" theme="number-only filled" number="3"></vaadin-badge>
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

  it('in side nav', async () => {
    div.innerHTML = `
      <vaadin-side-nav style="width: 200px">
        <vaadin-side-nav-item path="/inbox">
          <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
          Inbox
        </vaadin-side-nav-item>
        <vaadin-side-nav-button>
          <vaadin-icon icon="vaadin:bell" slot="prefix"></vaadin-icon>
          Notifications
        </vaadin-side-nav-button>
        <vaadin-side-nav-button>Settings</vaadin-side-nav-button>
      </vaadin-side-nav>
    `;
    await nextRender();
    await visualDiff(div, 'in-side-nav');
  });
});
