import { emulateMedia, sendKeys } from '@vaadin/test-runner-commands';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../../../vaadin-grid-column-configurator.js';
import type { GridColumnConfigurator } from '../../../vaadin-grid-column-configurator.js';
import { createFixture } from '../helpers.js';

describe('focus-ring', () => {
  let div: HTMLElement;
  let configurator: GridColumnConfigurator;

  beforeEach(async () => {
    ({ div, configurator } = await createFixture());
    configurator.focus();
  });

  it('first column', async () => {
    await sendKeys({ press: 'Home' });
    await visualDiff(div, 'first-column');
  });

  it('nested column', async () => {
    await sendKeys({ press: 'ArrowDown' });
    await visualDiff(div, 'nested-column');
  });

  it('last column in scrolled list', async () => {
    configurator.style.maxHeight = '200px';
    await sendKeys({ press: 'End' });
    await visualDiff(div, 'last-column-scrolled');
  });

  describe('RTL', () => {
    before(() => {
      document.documentElement.setAttribute('dir', 'rtl');
    });

    after(() => {
      document.documentElement.removeAttribute('dir');
    });

    it('nested column', async () => {
      await sendKeys({ press: 'ArrowDown' });
      await visualDiff(div, 'nested-column-rtl');
    });
  });

  describe('forced colors', () => {
    before(async () => {
      await emulateMedia({ forcedColors: 'active' });
    });

    after(async () => {
      await emulateMedia({ forcedColors: 'none' });
    });

    it('nested column', async () => {
      await sendKeys({ press: 'ArrowDown' });
      await visualDiff(div, 'nested-column-forced-colors');
    });
  });
});
