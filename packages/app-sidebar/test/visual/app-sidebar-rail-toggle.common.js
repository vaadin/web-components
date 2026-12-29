import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';

describe('app-sidebar-rail-toggle', () => {
  let div, sidebar;

  describe('custom properties', () => {
    let toggle;

    beforeEach(async () => {
      div = document.createElement('div');
      div.style.width = '240px';
      sidebar = fixtureSync(
        `
          <vaadin-app-sidebar>
            <vaadin-side-nav slot="footer">
              <vaadin-side-nav-item>
                <vaadin-icon icon="vaadin:cog" slot="prefix"></vaadin-icon>
                Settings
              </vaadin-side-nav-item>
            </vaadin-side-nav>
            <vaadin-app-sidebar-rail-toggle slot="footer"></vaadin-app-sidebar-rail-toggle>
          </vaadin-app-sidebar>
        `,
        div,
      );
      await nextRender();
      toggle = sidebar.querySelector('vaadin-app-sidebar-rail-toggle');

      sidebar.style.setProperty('--vaadin-side-nav-item-background', 'lightyellow');
      sidebar.style.setProperty('--vaadin-side-nav-item-border-color', 'orange');
      sidebar.style.setProperty('--vaadin-side-nav-item-border-radius', '0');
      sidebar.style.setProperty('--vaadin-side-nav-item-border-width', '2px');
      sidebar.style.setProperty('--vaadin-side-nav-item-font-size', '1.25rem');
      sidebar.style.setProperty('--vaadin-side-nav-item-font-weight', '700');
      sidebar.style.setProperty('--vaadin-side-nav-item-gap', '1rem');
      sidebar.style.setProperty('--vaadin-side-nav-item-line-height', '2');
      sidebar.style.setProperty('--vaadin-side-nav-item-padding', '1rem');
      sidebar.style.setProperty('--vaadin-side-nav-item-text-color', 'brown');
    });

    it('side nav item properties', async () => {
      await visualDiff(div, 'side-nav-item-properties');
    });

    it('own properties', async () => {
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-background', 'lightblue');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-border-color', 'blue');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-border-radius', '1rem');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-border-width', '4px');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-font-size', '0.75rem');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-font-weight', '400');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-gap', '0.25rem');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-line-height', '1');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-padding', '0.25rem');
      toggle.style.setProperty('--vaadin-app-sidebar-rail-toggle-text-color', 'darkblue');
      await visualDiff(div, 'own-properties');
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

      beforeEach(async () => {
        div = document.createElement('div');
        div.style.width = '240px';
        sidebar = fixtureSync(
          `
            <vaadin-app-sidebar>
              <vaadin-side-nav slot="footer">
                <vaadin-side-nav-item>
                  <vaadin-icon icon="vaadin:cog" slot="prefix"></vaadin-icon>
                  Settings
                </vaadin-side-nav-item>
              </vaadin-side-nav>
              <vaadin-app-sidebar-rail-toggle slot="footer"></vaadin-app-sidebar-rail-toggle>
            </vaadin-app-sidebar>
          `,
          div,
        );
        await nextRender();
      });

      it('default', async () => {
        await visualDiff(div, `${dir}-default`);
      });

      it('focus-ring', async () => {
        await sendKeys({ press: 'Tab' });
        await visualDiff(div, `${dir}-focus-ring`);
      });

      it('rail icon-only', async () => {
        div.style.width = 'fit-content';
        sidebar.rail = true;
        await nextRender();
        await visualDiff(div, `${dir}-rail-icon-only`);
      });

      it('rail icon-on-top', async () => {
        div.style.width = 'fit-content';
        sidebar.rail = true;
        sidebar.railMode = 'icon-on-top';
        await nextRender();
        await visualDiff(div, `${dir}-rail-icon-on-top`);
      });
    });
  });
});
