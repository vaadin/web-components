import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/icon';
import '@vaadin/icons';
import '@vaadin/side-nav';

describe('app-sidebar-rail-toggle', () => {
  let div, sidebar;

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
