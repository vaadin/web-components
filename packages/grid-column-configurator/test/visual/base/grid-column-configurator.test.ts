import { emulateMedia } from '@vaadin/test-runner-commands';
import { nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../../../vaadin-grid-column-configurator.js';
import type { TextField } from '@vaadin/text-field';
import type { GridColumnConfigurator } from '../../../vaadin-grid-column-configurator.js';
import { createFixture } from '../helpers.js';

describe('grid-column-configurator', () => {
  let div: HTMLElement;
  let configurator: GridColumnConfigurator;

  async function scrollList() {
    configurator.style.maxHeight = '200px';
    await nextRender();
    configurator.shadowRoot!.querySelector('[part~="list"]')!.scrollTop = 60;
    await nextRender();
  }

  describe('default', () => {
    beforeEach(async () => {
      ({ div, configurator } = await createFixture());
    });

    it('default', async () => {
      await visualDiff(div, 'default');
    });

    it('title hidden', async () => {
      configurator.titleHidden = true;
      await nextRender();
      await visualDiff(div, 'title-hidden');
    });

    it('footer', async () => {
      const footer = document.createElement('span');
      footer.slot = 'footer';
      footer.textContent = 'Changes apply at once';
      configurator.appendChild(footer);
      await nextRender();
      await visualDiff(div, 'footer');
    });

    it('overflow', async () => {
      await scrollList();
      await visualDiff(div, 'overflow');
    });

    it('custom properties', async () => {
      configurator.style.setProperty('--vaadin-grid-column-configurator-gap', '2px');
      configurator.style.setProperty('--vaadin-grid-column-configurator-indent', '48px');
      configurator.style.setProperty('--vaadin-grid-column-configurator-overflow-indicator-color', 'red');
      await scrollList();
      await visualDiff(div, 'custom-properties');
    });
  });

  describe('search field and sort button', () => {
    beforeEach(async () => {
      ({ div, configurator } = await createFixture('search-field-visible sort-button-visible'));
    });

    it('collapsed', async () => {
      await visualDiff(div, 'search-collapsed');
    });

    it('expanded', async () => {
      configurator.querySelector<TextField>('[slot="search-field"]')!.value = 'c';
      await nextRender();
      await visualDiff(div, 'search-expanded');
    });

    it('title hidden', async () => {
      configurator.titleHidden = true;
      await nextRender();
      await visualDiff(div, 'search-title-hidden');
    });

    it('alphabetic order', async () => {
      configurator.listOrder = 'alphabetic';
      await nextRender();
      await visualDiff(div, 'alphabetic-order');
    });
  });

  describe('RTL', () => {
    before(() => {
      document.documentElement.setAttribute('dir', 'rtl');
    });

    after(() => {
      document.documentElement.removeAttribute('dir');
    });

    beforeEach(async () => {
      ({ div, configurator } = await createFixture('search-field-visible sort-button-visible'));
    });

    it('collapsed', async () => {
      await visualDiff(div, 'rtl-search-collapsed');
    });

    it('expanded', async () => {
      configurator.querySelector<TextField>('[slot="search-field"]')!.value = 'c';
      await nextRender();
      await visualDiff(div, 'rtl-search-expanded');
    });
  });

  describe('forced colors', () => {
    before(async () => {
      await emulateMedia({ forcedColors: 'active' });
    });

    after(async () => {
      await emulateMedia({ forcedColors: 'none' });
    });

    beforeEach(async () => {
      ({ div, configurator } = await createFixture('search-field-visible sort-button-visible'));
    });

    it('default', async () => {
      await visualDiff(div, 'forced-colors');
    });

    it('overflow', async () => {
      await scrollList();
      await visualDiff(div, 'forced-colors-overflow');
    });

    it('alphabetic order', async () => {
      configurator.listOrder = 'alphabetic';
      await nextRender();
      await visualDiff(div, 'forced-colors-alphabetic-order');
    });
  });
});
