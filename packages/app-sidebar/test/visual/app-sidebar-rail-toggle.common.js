import { sendKeys } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';

describe('app-sidebar-rail-toggle', () => {
  let div, element;

  beforeEach(async () => {
    div = document.createElement('div');
    div.style.display = 'inline-block';
    div.style.padding = '10px';
    element = fixtureSync('<vaadin-app-sidebar-rail-toggle></vaadin-app-sidebar-rail-toggle>', div);
    await nextRender();
  });

  it('focus-ring', async () => {
    await sendKeys({ press: 'Tab' });
    await visualDiff(div, 'focus-ring');
  });

  it('rail icon-on-top', async () => {
    element.rail = true;
    element.railMode = 'icon-on-top';
    await nextRender();
    await visualDiff(div, 'rail-icon-on-top');
  });

  ['ltr', 'rtl'].forEach((dir) => {
    describe(dir, () => {
      before(() => {
        document.documentElement.setAttribute('dir', dir);
      });

      after(() => {
        document.documentElement.removeAttribute('dir');
      });

      it('default', async () => {
        await visualDiff(div, `${dir}-default`);
      });

      it('rail icon-only', async () => {
        element.rail = true;
        await nextRender();
        await visualDiff(div, `${dir}-rail-icon-only`);
      });
    });
  });
});
