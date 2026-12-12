import { sendKeys } from '@vaadin/test-runner-commands';
import { nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '@vaadin/vaadin-lumo-styles/src/global/index.css';
import '@vaadin/vaadin-lumo-styles/src/props/index.css';
import '@vaadin/vaadin-lumo-styles/components/button.css';
import '@vaadin/vaadin-lumo-styles/components/checkbox.css';
import '@vaadin/vaadin-lumo-styles/components/grid-column-configurator.css';
import '@vaadin/vaadin-lumo-styles/components/icon.css';
import '@vaadin/vaadin-lumo-styles/components/text-field.css';
import '@vaadin/vaadin-lumo-styles/components/tooltip.css';
import '../../enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../../../vaadin-grid-column-configurator.js';
import type { TextField } from '@vaadin/text-field';
import type { GridColumnConfigurator } from '../../../vaadin-grid-column-configurator.js';
import { createFixture } from '../helpers.js';

describe('grid-column-configurator', () => {
  let div: HTMLElement;
  let configurator: GridColumnConfigurator;

  describe('default', () => {
    beforeEach(async () => {
      ({ div, configurator } = await createFixture());
    });

    it('default', async () => {
      await visualDiff(div, 'default');
    });

    it('overflow', async () => {
      configurator.style.maxHeight = '200px';
      await nextRender();
      configurator.shadowRoot!.querySelector('[part~="list"]')!.scrollTop = 60;
      await nextRender();
      await visualDiff(div, 'overflow');
    });

    it('focus ring', async () => {
      configurator.focus();
      await sendKeys({ press: 'ArrowDown' });
      await visualDiff(div, 'focus-ring');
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

    it('focused', async () => {
      await sendKeys({ press: 'Tab' });
      await visualDiff(div, 'search-focused');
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
});
