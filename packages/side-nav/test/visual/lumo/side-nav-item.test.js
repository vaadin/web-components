import { resetMouse, sendKeys, sendMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/vaadin-lumo-styles/src/global/index.css';
import '@vaadin/vaadin-lumo-styles/src/props/index.css';
import '@vaadin/vaadin-lumo-styles/components/side-nav.css';
import '@vaadin/vaadin-lumo-styles/components/icon.css';
import '@vaadin/vaadin-lumo-styles/components/tooltip.css';
import '@vaadin/tooltip/test/not-animated-styles.css';
import '@vaadin/vaadin-lumo-styles/components/badge.css';
import '../not-animated-styles.css';
import '../../../vaadin-side-nav.js';
import '@vaadin/badge';
import '@vaadin/icon';
import '@vaadin/icons';
import { Tooltip } from '@vaadin/tooltip/src/vaadin-tooltip.js';

describe('side-nav-item', () => {
  let div, element;

  before(() => {
    Tooltip.setDefaultHoverDelay(0);
  });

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

    afterEach(async () => {
      await resetMouse();
    });

    it('focused', async () => {
      await sendKeys({ press: 'Tab' });
      await visualDiff(div, 'focused');
    });

    it('current', async () => {
      element.setAttribute('current', '');
      await visualDiff(div, 'current');
    });

    it('current collapsed', async () => {
      element.setAttribute('current', '');
      const child = document.createElement('vaadin-side-nav-item');
      child.setAttribute('slot', 'children');
      element.appendChild(child);
      await visualDiff(div, 'current-collapsed');
    });

    it('disabled', async () => {
      element.disabled = true;
      await nextRender();
      await visualDiff(div, 'disabled');
    });

    it('disabled active', async () => {
      element.disabled = true;
      await nextRender();
      await sendMouseToElement({ type: 'move', element: element.shadowRoot.querySelector('[part="link"]') });
      await sendMouse({ type: 'down' });
      await visualDiff(div, 'disabled-active');
    });
  });

  describe('icon-only', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-side-nav-item mode="icon-only">
            <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
            <span>Inbox</span>
            <span slot="suffix">12</span>
          </vaadin-side-nav-item>
        `,
        div,
      );
      await nextRender();
    });

    it('basic', async () => {
      await visualDiff(div, 'icon-only');
    });

    it('no prefix', async () => {
      element.querySelector('[slot="prefix"]').remove();
      await nextRender();
      await visualDiff(div, 'icon-only-no-prefix');
    });

    it('current', async () => {
      element.setAttribute('current', '');
      await visualDiff(div, 'icon-only-current');
    });

    it('children', async () => {
      const child = document.createElement('vaadin-side-nav-item');
      child.setAttribute('slot', 'children');
      element.appendChild(child);
      await nextRender();
      await visualDiff(div, 'icon-only-children');
    });

    it('has-current-child', async () => {
      const child = document.createElement('vaadin-side-nav-item');
      child.setAttribute('slot', 'children');
      child.path = '';
      element.appendChild(child);
      await nextRender();
      await visualDiff(div, 'icon-only-has-current-child');
    });

    describe('tooltip', () => {
      let content;

      beforeEach(() => {
        div.style.paddingInlineEnd = '100px';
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

    describe('badge', () => {
      let badge;

      beforeEach(() => {
        badge = document.createElement('vaadin-badge');
        badge.setAttribute('slot', 'suffix');
        badge.number = 12;
        badge.textContent = 'new items';
        element.querySelector('[slot="suffix"]').replaceWith(badge);
      });

      it('default', async () => {
        badge.setAttribute('theme', 'number-only');
        div.style.paddingInlineEnd = '20px';
        await nextRender();
        await visualDiff(div, 'icon-only-badge-default');
      });

      it('filled', async () => {
        badge.setAttribute('theme', 'number-only filled');
        div.style.paddingInlineEnd = '20px';
        await nextRender();
        await visualDiff(div, 'icon-only-badge');
      });

      it('dot', async () => {
        badge.setAttribute('theme', 'dot');
        await nextRender();
        await visualDiff(div, 'icon-only-badge-dot');
      });

      it('filled without number-only', async () => {
        badge.setAttribute('theme', 'filled');
        await nextRender();
        await visualDiff(div, 'icon-only-badge-filled');
      });
    });

    describe('popover', () => {
      beforeEach(async () => {
        element.innerHTML += `
          <vaadin-side-nav-item slot="children">Sent</vaadin-side-nav-item>
          <vaadin-side-nav-item slot="children">Archived</vaadin-side-nav-item>
        `;
        div.style.paddingInlineEnd = '200px';
        div.style.paddingBlockEnd = '100px';
        await nextRender();
        element.shadowRoot.querySelector('[part="toggle-button"]').click();
        await nextRender();
      });

      it('basic', async () => {
        await visualDiff(div, 'icon-only-popover');
      });

      it('link', async () => {
        element.path = '/inbox';
        await nextRender();
        await visualDiff(div, 'icon-only-popover-link');
      });

      it('link focus-ring', async () => {
        element.path = '/inbox';
        await nextRender();
        // Move focus to the popover, then to the link
        await sendKeys({ press: 'Tab' });
        await sendKeys({ press: 'Tab' });
        await visualDiff(div, 'icon-only-popover-link-focus-ring');
      });

      it('current', async () => {
        element.path = '';
        await nextRender();
        await visualDiff(div, 'icon-only-popover-current');
      });
    });
  });

  describe('icon-on-top', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-side-nav-item mode="icon-on-top">
            <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
            <span>Inbox</span>
            <span slot="suffix">12</span>
          </vaadin-side-nav-item>
        `,
        div,
      );
      await nextRender();
    });

    it('basic', async () => {
      await visualDiff(div, 'icon-on-top');
    });

    it('no prefix', async () => {
      element.querySelector('[slot="prefix"]').remove();
      await nextRender();
      await visualDiff(div, 'icon-on-top-no-prefix');
    });

    it('current', async () => {
      element.setAttribute('current', '');
      await visualDiff(div, 'icon-on-top-current');
    });

    it('children', async () => {
      const child = document.createElement('vaadin-side-nav-item');
      child.setAttribute('slot', 'children');
      element.appendChild(child);
      await nextRender();
      await visualDiff(div, 'icon-on-top-children');
    });

    describe('has-current-child', () => {
      beforeEach(async () => {
        const child = document.createElement('vaadin-side-nav-item');
        child.setAttribute('slot', 'children');
        child.path = '';
        element.appendChild(child);
        await nextRender();
      });

      it('basic', async () => {
        await visualDiff(div, 'icon-on-top-has-current-child');
      });

      it('disabled', async () => {
        element.disabled = true;
        await nextRender();
        await visualDiff(div, 'icon-on-top-has-current-child-disabled');
      });
    });

    it('popover', async () => {
      element.innerHTML += `
        <vaadin-side-nav-item slot="children">Sent</vaadin-side-nav-item>
        <vaadin-side-nav-item slot="children">Archived</vaadin-side-nav-item>
      `;
      div.style.paddingInlineEnd = '200px';
      div.style.paddingBlockEnd = '100px';
      await nextRender();
      element.shadowRoot.querySelector('[part="toggle-button"]').click();
      await nextRender();
      await visualDiff(div, 'icon-on-top-popover');
    });

    describe('badge', () => {
      let badge;

      beforeEach(() => {
        badge = document.createElement('vaadin-badge');
        badge.setAttribute('slot', 'suffix');
        badge.number = 12;
        badge.textContent = 'new items';
        element.querySelector('[slot="suffix"]').replaceWith(badge);
      });

      it('default', async () => {
        badge.setAttribute('theme', 'number-only');
        await nextRender();
        await visualDiff(div, 'icon-on-top-badge-default');
      });

      it('filled', async () => {
        badge.setAttribute('theme', 'number-only filled');
        await nextRender();
        await visualDiff(div, 'icon-on-top-badge');
      });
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

      describe(`${dir}-children`, () => {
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

        it('collapsed', async () => {
          await visualDiff(div, `${dir}-children-collapsed`);
        });

        it('expanded', async () => {
          element.querySelector('vaadin-side-nav-item').expanded = true;
          await visualDiff(div, `${dir}-children-expanded`);
        });
      });
    });
  });
});
