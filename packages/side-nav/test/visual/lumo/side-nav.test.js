import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/vaadin-lumo-styles/src/props/index.css';
import '@vaadin/vaadin-lumo-styles/components/side-nav.css';
import '@vaadin/vaadin-lumo-styles/components/icon.css';
import '../not-animated-styles.css';
import '../../../vaadin-side-nav.js';
import '@vaadin/icon';
import '@vaadin/icons';

describe('side-nav', () => {
  let div, element;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.padding = '10px';
  });

  describe('states', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
        <vaadin-side-nav collapsible>
          <span slot="label">Messages</span>
          <vaadin-side-nav-item path="/inbox">
            <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
            <span>Inbox</span>
          </vaadin-side-nav-item>
          <vaadin-side-nav-item path="/sent">
            <vaadin-icon icon="vaadin:paperplane" slot="prefix"></vaadin-icon>
            <span>Sent</span>
          </vaadin-side-nav-item>
          <vaadin-side-nav-item path="/trash">
            <vaadin-icon icon="vaadin:trash" slot="prefix"></vaadin-icon>
            <span>Trash</span>
          </vaadin-side-nav-item>
        </vaadin-side-nav>
        `,
        div,
      );
      await nextRender();
    });

    it('focused label', async () => {
      await sendKeys({ press: 'Tab' });
      await visualDiff(div, 'focused-label');
    });

    it('overflowing item', async () => {
      const span = document.querySelector('vaadin-side-nav-item span');
      span.textContent = 'Very long item that does not fit';
      element.style.maxWidth = '200px';
      await visualDiff(div, 'overflowing-item');
    });
  });

  it('custom prefix', async () => {
    element = fixtureSync(
      `
      <vaadin-side-nav>
        <vaadin-side-nav-item path="/inbox">
          <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
          <span>Inbox</span>
        </vaadin-side-nav-item>
        <vaadin-side-nav-item path="/sent">
          <span slot="prefix" style="display: block; width: 1em; height: 1em; border: 2px solid; border-radius: 50%"></span>
          <span>Sent</span>
        </vaadin-side-nav-item>
      </vaadin-side-nav>
      `,
      div,
    );
    await nextRender();
    await visualDiff(div, 'custom-prefix');
  });

  describe('icon-only', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-side-nav mode="icon-only" style="width: fit-content">
            <vaadin-side-nav-item path="/inbox">
              <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
              <span>Inbox</span>
            </vaadin-side-nav-item>
            <vaadin-side-nav-item path="/sent">
              <vaadin-icon icon="vaadin:paperplane" slot="prefix"></vaadin-icon>
              <span>Sent</span>
            </vaadin-side-nav-item>
            <vaadin-side-nav-item path="/trash">
              <vaadin-icon icon="vaadin:trash" slot="prefix"></vaadin-icon>
              <span>Trash</span>
            </vaadin-side-nav-item>
          </vaadin-side-nav>
        `,
        div,
      );
      await nextRender();
    });

    it('basic', async () => {
      await visualDiff(div, 'icon-only');
    });

    it('collapsible', async () => {
      element.insertAdjacentHTML('afterbegin', '<span slot="label">Messages</span>');
      element.collapsible = true;
      await nextRender();
      await visualDiff(div, 'icon-only-collapsible');
    });
  });

  it('icon-only divider', async () => {
    fixtureSync(
      `
        <div style="width: fit-content">
          <vaadin-side-nav mode="icon-only">
            <vaadin-side-nav-item path="/inbox">
              <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
              <span>Inbox</span>
            </vaadin-side-nav-item>
          </vaadin-side-nav>
          <vaadin-side-nav mode="icon-only">
            <span slot="label">Reports</span>
            <vaadin-side-nav-item path="/chart">
              <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
              <span>Chart</span>
            </vaadin-side-nav-item>
          </vaadin-side-nav>
        </div>
      `,
      div,
    );
    await nextRender();
    await visualDiff(div, 'icon-only-divider');
  });

  describe('icon-on-top', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-side-nav mode="icon-on-top" style="width: fit-content">
            <vaadin-side-nav-item path="/inbox">
              <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
              <span>Inbox</span>
            </vaadin-side-nav-item>
            <vaadin-side-nav-item path="/sent">
              <vaadin-icon icon="vaadin:paperplane" slot="prefix"></vaadin-icon>
              <span>Sent</span>
            </vaadin-side-nav-item>
            <vaadin-side-nav-item path="/trash">
              <vaadin-icon icon="vaadin:trash" slot="prefix"></vaadin-icon>
              <span>Deleted messages</span>
            </vaadin-side-nav-item>
          </vaadin-side-nav>
        `,
        div,
      );
      await nextRender();
    });

    it('basic', async () => {
      await visualDiff(div, 'icon-on-top');
    });

    it('collapsible', async () => {
      element.insertAdjacentHTML('afterbegin', '<span slot="label">Messages</span>');
      element.collapsible = true;
      await nextRender();
      await visualDiff(div, 'icon-on-top-collapsible');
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

      describe(`${dir}-basic`, () => {
        beforeEach(() => {
          element = fixtureSync(
            `
              <vaadin-side-nav>
                <span slot="label">Main menu</span>
                <vaadin-side-nav-item>
                  <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
                  Item 1
                  <span slot="suffix">2</span>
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

        it('basic', async () => {
          await visualDiff(div, `${dir}-basic`);
        });
      });

      describe(`${dir}-collapsible`, () => {
        beforeEach(() => {
          element = fixtureSync(
            `
              <vaadin-side-nav collapsible>
                <span slot="label">Main menu</span>
                <vaadin-side-nav-item>Item 1</vaadin-side-nav-item>
                <vaadin-side-nav-item>Item 2</vaadin-side-nav-item>
              </vaadin-side-nav>
            `,
            div,
          );
        });

        it('expanded', async () => {
          await visualDiff(div, `${dir}-expanded`);
        });

        it('collapsed', async () => {
          element.collapsed = true;
          await visualDiff(div, `${dir}-collapsed`);
        });
      });
    });
  });
});
