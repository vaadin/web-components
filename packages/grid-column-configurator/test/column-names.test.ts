import { expect } from '@vaadin/chai-plugins';
import { fixtureSync } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './enable-feature-flag.js';
import '@vaadin/grid/all-imports.js';
import '../vaadin-grid-column-configurator.js';
import { clearWarnings } from '@vaadin/component-base/src/warnings.js';
import { GridColumn } from '@vaadin/grid/src/vaadin-grid-column.js';
import { GridSelectionColumnBaseMixin } from '@vaadin/grid/src/vaadin-grid-selection-column-base-mixin.js';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumnConfigurator } from '../vaadin-grid-column-configurator.js';
import { getLabels, getLabelTree, update } from './helpers.js';

// Like the selection column of Vaadin Flow, which shares only the base mixin
customElements.define('test-select-column', class extends GridSelectionColumnBaseMixin(GridColumn) {});

describe('column names', () => {
  let grid: Grid;
  let configurator: GridColumnConfigurator;

  async function setup(columns: string): Promise<void> {
    const wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid">${columns}</vaadin-grid>
        <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid')!;
    configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
    await update(grid);
  }

  beforeEach(() => {
    sinon.stub(console, 'warn');
  });

  afterEach(() => {
    (console.warn as sinon.SinonStub).restore();
    clearWarnings();
  });

  describe('columns', () => {
    it('should name a column after its label', async () => {
      await setup('<vaadin-grid-column path="email" header="Email" label="Email address"></vaadin-grid-column>');
      expect(getLabels(configurator)).to.eql(['Email address']);
    });

    it('should name a column after its header text', async () => {
      await setup('<vaadin-grid-column path="email" header="E-mail"></vaadin-grid-column>');
      expect(getLabels(configurator)).to.eql(['E-mail']);
    });

    it('should name a column after the header generated from its path', async () => {
      await setup('<vaadin-grid-column path="address.streetName"></vaadin-grid-column>');
      expect(getLabels(configurator)).to.eql(['Street name']);
    });

    it('should name special columns after the header generated from their path', async () => {
      await setup(`
        <vaadin-grid-sort-column path="firstName"></vaadin-grid-sort-column>
        <vaadin-grid-filter-column path="lastName"></vaadin-grid-filter-column>
        <vaadin-grid-tree-column path="name"></vaadin-grid-tree-column>
      `);
      expect(getLabels(configurator)).to.eql(['First name', 'Last name', 'Name']);
    });

    it('should not use the text rendered with a header renderer', async () => {
      await setup('<vaadin-grid-column path="email"></vaadin-grid-column>');
      grid.querySelector('vaadin-grid-column')!.headerRenderer = (root) => {
        root.textContent = 'Rendered';
      };
      await update(grid);
      expect(getLabels(configurator)).to.eql(['Email']);
    });

    describe('without a name', () => {
      beforeEach(async () => {
        await setup(`
          <vaadin-grid-column path="email"></vaadin-grid-column>
          <vaadin-grid-column></vaadin-grid-column>
        `);
      });

      it('should list a column without a name with an empty name', () => {
        expect(getLabels(configurator)).to.eql(['Email', '']);
      });

      it('should warn about a column without a name', () => {
        expect(console.warn).to.be.calledOnce;
        expect((console.warn as sinon.SinonStub).firstCall.args[0]).to.include('has no name');
      });

      it('should list the column with its label once it is set', async () => {
        grid.querySelectorAll('vaadin-grid-column')[1].label = 'Actions';
        await update(grid);
        expect(getLabels(configurator)).to.eql(['Email', 'Actions']);
      });
    });

    describe('selection column', () => {
      beforeEach(async () => {
        await setup(`
          <vaadin-grid-selection-column></vaadin-grid-selection-column>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        `);
      });

      it('should not list a selection column', () => {
        expect(getLabels(configurator)).to.eql(['Email']);
      });

      it('should not warn about a selection column without a name', () => {
        expect(console.warn).to.be.not.called;
      });
    });

    it('should not list a column that uses the selection column base mixin', async () => {
      await setup(`
        <test-select-column></test-select-column>
        <vaadin-grid-column path="email"></vaadin-grid-column>
      `);
      expect(getLabels(configurator)).to.eql(['Email']);
    });

    it('should leave out a group that has only a selection column', async () => {
      await setup(`
        <vaadin-grid-column-group header="Select">
          <vaadin-grid-selection-column></vaadin-grid-selection-column>
        </vaadin-grid-column-group>
        <vaadin-grid-column path="email"></vaadin-grid-column>
      `);
      expect(getLabels(configurator)).to.eql(['Email']);
    });
  });

  describe('column groups', () => {
    it('should list a group with several columns with its columns nested', async () => {
      await setup(`
        <vaadin-grid-column-group header="Address">
          <vaadin-grid-column path="street"></vaadin-grid-column>
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid-column-group>
      `);
      expect(getLabelTree(configurator)).to.eql(['Address', ['Street', 'City']]);
    });

    it('should name a group after its label', async () => {
      await setup(`
        <vaadin-grid-column-group header="Addr." label="Address">
          <vaadin-grid-column path="street"></vaadin-grid-column>
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid-column-group>
      `);
      expect(getLabelTree(configurator)).to.eql(['Address', ['Street', 'City']]);
    });

    it('should not name a group after its columns', async () => {
      await setup(`
        <vaadin-grid-column-group>
          <vaadin-grid-column path="street"></vaadin-grid-column>
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid-column-group>
      `);
      expect(getLabelTree(configurator)).to.eql(['', ['Street', 'City']]);
      expect(console.warn).to.be.calledOnce;
    });

    it('should list nested groups', async () => {
      await setup(`
        <vaadin-grid-column-group header="Person">
          <vaadin-grid-column path="name"></vaadin-grid-column>
          <vaadin-grid-column-group header="Address">
            <vaadin-grid-column path="street"></vaadin-grid-column>
            <vaadin-grid-column path="city"></vaadin-grid-column>
          </vaadin-grid-column-group>
        </vaadin-grid-column-group>
      `);
      expect(getLabelTree(configurator)).to.eql(['Person', ['Name', 'Address', ['Street', 'City']]]);
    });

    it('should leave out a group without columns', async () => {
      await setup(`
        <vaadin-grid-column path="email"></vaadin-grid-column>
        <vaadin-grid-column-group header="Empty"></vaadin-grid-column-group>
      `);
      expect(getLabels(configurator)).to.eql(['Email']);
    });

    it('should leave out a group that only holds groups without columns', async () => {
      await setup(`
        <vaadin-grid-column path="email"></vaadin-grid-column>
        <vaadin-grid-column-group header="Outer">
          <vaadin-grid-column-group header="Empty"></vaadin-grid-column-group>
        </vaadin-grid-column-group>
      `);
      expect(getLabels(configurator)).to.eql(['Email']);
    });

    describe('with one column', () => {
      it('should list the column in place of the group', async () => {
        await setup(`
          <vaadin-grid-column-group header="Contact">
            <vaadin-grid-column path="email" header="Email"></vaadin-grid-column>
          </vaadin-grid-column-group>
          <vaadin-grid-column path="phone"></vaadin-grid-column>
        `);
        expect(getLabelTree(configurator)).to.eql(['Email', 'Phone']);
      });

      it('should use the header text of the group when the column has none', async () => {
        await setup(`
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-column></vaadin-grid-column>
          </vaadin-grid-column-group>
        `);
        expect(getLabels(configurator)).to.eql(['Name']);
        expect(console.warn).to.be.not.called;
      });

      it('should use the header text closest to the column', async () => {
        await setup(`
          <vaadin-grid-column-group header="Outer">
            <vaadin-grid-column-group header="Inner">
              <vaadin-grid-column></vaadin-grid-column>
            </vaadin-grid-column-group>
          </vaadin-grid-column-group>
        `);
        expect(getLabels(configurator)).to.eql(['Inner']);
      });

      it('should use the header text of the group over the header generated from the path of the column', async () => {
        await setup(`
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-filter-column path="lastName"></vaadin-grid-filter-column>
          </vaadin-grid-column-group>
        `);
        expect(getLabels(configurator)).to.eql(['Name']);
      });

      it('should use the header generated from the path when no column has a header text', async () => {
        await setup(`
          <vaadin-grid-column-group>
            <vaadin-grid-column path="email"></vaadin-grid-column>
          </vaadin-grid-column-group>
        `);
        expect(getLabels(configurator)).to.eql(['Email']);
      });

      it('should use the label of the group over the header text of the column', async () => {
        await setup(`
          <vaadin-grid-column-group header="Contact" label="Email address">
            <vaadin-grid-column path="email"></vaadin-grid-column>
          </vaadin-grid-column-group>
        `);
        expect(getLabels(configurator)).to.eql(['Email address']);
      });

      it('should use the label closest to the column', async () => {
        await setup(`
          <vaadin-grid-column-group label="Outer">
            <vaadin-grid-column-group label="Inner">
              <vaadin-grid-column path="email"></vaadin-grid-column>
            </vaadin-grid-column-group>
          </vaadin-grid-column-group>
        `);
        expect(getLabels(configurator)).to.eql(['Inner']);
      });

      it('should merge a group that has one group with several columns into that group', async () => {
        await setup(`
          <vaadin-grid-column-group header="Outer">
            <vaadin-grid-column-group>
              <vaadin-grid-column path="street"></vaadin-grid-column>
              <vaadin-grid-column path="city"></vaadin-grid-column>
            </vaadin-grid-column-group>
          </vaadin-grid-column-group>
        `);
        expect(getLabelTree(configurator)).to.eql(['Outer', ['Street', 'City']]);
      });

      it('should count only the groups that are listed', async () => {
        await setup(`
          <vaadin-grid-column-group header="Contact">
            <vaadin-grid-column path="email" header="Email"></vaadin-grid-column>
            <vaadin-grid-column-group header="Empty"></vaadin-grid-column-group>
          </vaadin-grid-column-group>
        `);
        expect(getLabelTree(configurator)).to.eql(['Email']);
      });
    });
  });
});
