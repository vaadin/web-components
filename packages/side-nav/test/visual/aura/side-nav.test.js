import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/aura/aura.css';
import '../not-animated-styles.css';
import '../../../vaadin-side-nav.js';
import '@vaadin/icon';
import '@vaadin/icons';

describe('side-nav', () => {
  let div, element;

  beforeEach(async () => {
    div = document.createElement('div');
    div.style.padding = '10px';
    element = fixtureSync(
      `
        <vaadin-side-nav>
          <vaadin-side-nav-item path="/inbox">
            <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
            <span>Inbox</span>
          </vaadin-side-nav-item>
          <vaadin-side-nav-item path="/sent">
            <vaadin-icon icon="vaadin:paperplane" slot="prefix"></vaadin-icon>
            <span>Sent</span>
          </vaadin-side-nav-item>
        </vaadin-side-nav>
      `,
      div,
    );
    await nextRender();
  });

  it('filled', async () => {
    element.setAttribute('theme', 'filled');
    document.querySelector('vaadin-side-nav-item').setAttribute('current', '');
    await visualDiff(div, 'filled');
  });

  it('icon-only', async () => {
    element.collapsible = true;
    element.mode = 'icon-only';
    element.style.width = 'fit-content';
    element.insertAdjacentHTML('afterbegin', '<span slot="label">Messages</span>');
    await nextRender();
    await visualDiff(div, 'icon-only');
  });

  it('icon-only non-collapsible', async () => {
    element.mode = 'icon-only';
    element.style.width = 'fit-content';
    element.insertAdjacentHTML('afterbegin', '<span slot="label">Messages</span>');
    await nextRender();
    await visualDiff(div, 'icon-only-non-collapsible');
  });
});
