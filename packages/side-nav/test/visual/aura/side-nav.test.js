import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/aura/aura.css';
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

  describe('filled', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
        <vaadin-side-nav theme="filled">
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

    it('basic', async () => {
      document.querySelector('vaadin-side-nav-item').setAttribute('current', '');
      await visualDiff(div, 'filled');
    });

    it('current disabled', async () => {
      const item = element.querySelector('vaadin-side-nav-item');
      item.setAttribute('current', '');
      item.disabled = true;
      await nextRender();
      await visualDiff(div, 'filled-disabled');
    });

    describe('icon-only has-current-child', () => {
      let item;

      beforeEach(async () => {
        element.mode = 'icon-only';
        element.style.width = 'fit-content';
        item = element.querySelector('vaadin-side-nav-item');
        const child = document.createElement('vaadin-side-nav-item');
        child.setAttribute('slot', 'children');
        child.path = '';
        item.appendChild(child);
        await nextRender();
      });

      it('basic', async () => {
        await visualDiff(div, 'filled-icon-only-has-current-child');
      });

      it('disabled', async () => {
        item.disabled = true;
        await nextRender();
        await visualDiff(div, 'filled-icon-only-has-current-child-disabled');
      });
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

  it('button', async () => {
    element = fixtureSync(
      `
      <vaadin-side-nav>
        <vaadin-side-nav-item path="/inbox">
          <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
          <span>Inbox</span>
        </vaadin-side-nav-item>
        <vaadin-side-nav-button>
          <vaadin-icon icon="vaadin:bell" slot="prefix"></vaadin-icon>
          <span>Notifications</span>
        </vaadin-side-nav-button>
        <vaadin-side-nav-button>
          <span>Settings</span>
        </vaadin-side-nav-button>
      </vaadin-side-nav>
      `,
      div,
    );
    await nextRender();
    await visualDiff(div, 'button');
  });

  describe('icon-only', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-side-nav mode="icon-only" style="width: fit-content">
            <span slot="label">Messages</span>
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

    it('basic', async () => {
      await visualDiff(div, 'icon-only');
    });

    it('collapsible', async () => {
      element.collapsible = true;
      await nextRender();
      await visualDiff(div, 'icon-only-collapsible');
    });
  });

  describe('icon-on-top', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-side-nav mode="icon-on-top" style="width: fit-content">
            <span slot="label">Messages</span>
            <vaadin-side-nav-item path="/inbox">
              <vaadin-icon icon="vaadin:inbox" slot="prefix"></vaadin-icon>
              <span>Inbox</span>
            </vaadin-side-nav-item>
            <vaadin-side-nav-item path="/trash">
              <vaadin-icon icon="vaadin:trash" slot="prefix"></vaadin-icon>
              <span>Deleted messages</span>
            </vaadin-side-nav-item>
            <vaadin-side-nav-item path="/admin">
              <vaadin-icon icon="vaadin:cog" slot="prefix"></vaadin-icon>
              <span>Administration</span>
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
      element.collapsible = true;
      await nextRender();
      await visualDiff(div, 'icon-on-top-collapsible');
    });
  });
});
