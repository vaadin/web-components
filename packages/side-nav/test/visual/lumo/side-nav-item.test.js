import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/vaadin-lumo-styles/src/global/index.css';
import '@vaadin/vaadin-lumo-styles/src/props/index.css';
import '@vaadin/vaadin-lumo-styles/components/side-nav.css';
import '@vaadin/vaadin-lumo-styles/components/icon.css';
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

    it('focused item', async () => {
      await sendKeys({ press: 'Tab' });
      await visualDiff(div, 'focused-item');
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

  ['ltr', 'rtl'].forEach((dir) => {
    describe(dir, () => {
      before(() => {
        document.documentElement.setAttribute('dir', dir);
      });

      after(() => {
        document.documentElement.removeAttribute('dir');
      });

      describe(`${dir}-item-expanded`, () => {
        beforeEach(() => {
          element = fixtureSync(
            `
              <vaadin-side-nav>
                <vaadin-side-nav-item>
                  <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
                  Item 1
                  <span slot="suffix">2</span>
                  <vaadin-side-nav-item slot="children">
                    <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
                    Child item 1
                    <span slot="suffix">12</span>
                  </vaadin-side-nav-item>
                  <vaadin-side-nav-item slot="children">
                    <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
                    Child item 2
                    <span slot="suffix">13</span>
                  </vaadin-side-nav-item>
                </vaadin-side-nav-item>
                <vaadin-side-nav-item>
                  <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
                  Item 2
                  <span slot="suffix">3</span>
                </vaadin-side-nav-item>
              </vaadin-side-nav>
            `,
            div,
          );
        });

        it('item collapsed', async () => {
          await visualDiff(div, `${dir}-item-collapsed`);
        });

        it('item expanded', async () => {
          element.querySelector('vaadin-side-nav-item').expanded = true;
          await visualDiff(div, `${dir}-item-expanded`);
        });
      });
    });
  });
});
