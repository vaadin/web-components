import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import sinon from 'sinon';
import './grid-test-styles.js';
import '../all-imports.js';
import '../vaadin-grid-column-configurator.js';
import { clearWarnings } from '@vaadin/component-base/src/warnings.js';
import { flushGrid } from './helpers.js';

function getCheckboxes(configurator) {
  return [...configurator.querySelectorAll(':scope > li vaadin-checkbox')];
}

function getLabels(configurator) {
  return getCheckboxes(configurator).map((checkbox) => checkbox.label);
}

describe('column configurator', () => {
  let wrapper, grid, configurator;

  async function update() {
    flushGrid(grid);
    await nextFrame();
  }

  beforeEach(async () => {
    wrapper = fixtureSync(`
      <div>
        <vaadin-grid id="grid">
          <vaadin-grid-column-group header="Name">
            <vaadin-grid-column path="firstName"></vaadin-grid-column>
            <vaadin-grid-column path="lastName" hidden></vaadin-grid-column>
          </vaadin-grid-column-group>
          <vaadin-grid-column path="email"></vaadin-grid-column>
        </vaadin-grid>
        <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
      </div>
    `);
    grid = wrapper.querySelector('vaadin-grid');
    configurator = wrapper.querySelector('vaadin-grid-column-configurator');
    await update();
  });

  describe('target', () => {
    beforeEach(() => {
      sinon.stub(console, 'warn');
    });

    afterEach(() => {
      console.warn.restore();
      clearWarnings();
    });

    it('should set target to the grid referenced with for', () => {
      expect(configurator.target).to.equal(grid);
    });

    it('should list the columns of the grid referenced with for', () => {
      expect(getLabels(configurator)).to.eql(['Name', 'First name', 'Last name', 'Email']);
    });

    it('should list the columns of the grid set as target', async () => {
      const other = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid>
      `);
      flushGrid(other);
      configurator.target = other;
      await nextFrame();
      expect(getLabels(configurator)).to.eql(['City']);
    });

    it('should update target when for changes', async () => {
      const other = fixtureSync(`
        <vaadin-grid id="other">
          <vaadin-grid-column path="city"></vaadin-grid-column>
        </vaadin-grid>
      `);
      flushGrid(other);
      configurator.for = 'other';
      await nextFrame();
      expect(configurator.target).to.equal(other);
      expect(getLabels(configurator)).to.eql(['City']);
    });

    it('should set target when connected after setting for', async () => {
      const other = document.createElement('vaadin-grid-column-configurator');
      other.for = 'grid';
      wrapper.appendChild(other);
      await nextFrame();
      expect(other.target).to.equal(grid);
    });

    it('should warn when the element referenced with for is not found', async () => {
      configurator.for = 'missing';
      await nextFrame();
      expect(console.warn).to.be.calledOnce;
      expect(configurator.target).to.equal(grid);
    });
  });
});
