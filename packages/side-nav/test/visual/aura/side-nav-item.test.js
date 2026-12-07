import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/aura/aura.css';
import '../not-animated-styles.css';
import '../../../vaadin-side-nav.js';
import '@vaadin/icon';
import '@vaadin/icons';

describe('side-nav-item', () => {
  let div, element;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
    div.style.padding = '10px';
  });

  describe('states', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-side-nav-item path="/inbox">
            <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
            <span>Inbox</span>
          </vaadin-side-nav-item>
        `,
        div,
      );
      await nextRender();
    });

    it('current item', async () => {
      element.setAttribute('current', '');
      await visualDiff(div, 'current-item');
    });

    it('current collapsed item', async () => {
      element.setAttribute('current', '');
      const child = document.createElement('vaadin-side-nav-item');
      child.setAttribute('slot', 'children');
      element.appendChild(child);
      await visualDiff(div, 'current-collapsed-item');
    });

    it('disabled item', async () => {
      element.disabled = true;
      await nextRender();
      await visualDiff(div, 'disabled-item');
    });
  });
});
