import { expect } from '@vaadin/chai-plugins';
import { fixtureSync } from '@vaadin/testing-helpers';
import '../enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../../vaadin-grid-column-configurator.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumnConfigurator } from '../../vaadin-grid-column-configurator.js';
import { update } from '../helpers.js';

describe('vaadin-grid-column-configurator', () => {
  let grid: Grid;
  let configurator: GridColumnConfigurator;

  beforeEach(async () => {
    resetUniqueId();
    const wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid">
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-column path="firstName" hiding-disabled></vaadin-grid-column>
            <vaadin-grid-column path="lastName" hidden></vaadin-grid-column>
          </vaadin-grid-column-group>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        </vaadin-grid>
        <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid')!;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    await update(grid);
  });

  describe('host', () => {
    it('default', async () => {
      await expect(configurator).dom.to.equalSnapshot();
    });

    it('title hidden', async () => {
      configurator.titleHidden = true;
      await update(grid);
      await expect(configurator).dom.to.equalSnapshot();
    });

    it('heading level', async () => {
      configurator.headingLevel = 2;
      await update(grid);
      await expect(configurator).dom.to.equalSnapshot();
    });

    it('all columns checkbox hidden', async () => {
      configurator.allColumnsCheckboxHidden = true;
      await update(grid);
      await expect(configurator).dom.to.equalSnapshot();
    });

    it('search field visible', async () => {
      configurator.searchFieldVisible = true;
      await update(grid);
      await expect(configurator).dom.to.equalSnapshot();
    });

    it('search field visible with title hidden', async () => {
      configurator.searchFieldVisible = true;
      configurator.titleHidden = true;
      await update(grid);
      await expect(configurator).dom.to.equalSnapshot();
    });

    it('sort button visible', async () => {
      configurator.sortButtonVisible = true;
      await update(grid);
      await expect(configurator).dom.to.equalSnapshot();
    });

    it('list order alphabetic', async () => {
      configurator.sortButtonVisible = true;
      configurator.listOrder = 'alphabetic';
      await update(grid);
      await expect(configurator).dom.to.equalSnapshot();
    });
  });

  describe('shadow', () => {
    it('default', async () => {
      await expect(configurator).shadowDom.to.equalSnapshot();
    });

    it('title hidden', async () => {
      configurator.titleHidden = true;
      await update(grid);
      await expect(configurator).shadowDom.to.equalSnapshot();
    });

    it('title hidden with search field visible', async () => {
      configurator.titleHidden = true;
      configurator.searchFieldVisible = true;
      await update(grid);
      await expect(configurator).shadowDom.to.equalSnapshot();
    });

    it('i18n', async () => {
      configurator.i18n = { title: 'Spalten' };
      await update(grid);
      await expect(configurator).shadowDom.to.equalSnapshot();
    });
  });
});
