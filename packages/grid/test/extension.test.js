import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import './grid-test-styles.js';
import { Grid } from '../src/vaadin-grid.js';

customElements.define('vaadin-custom-grid', class CustomGrid extends Grid {});

customElements.define(
  'custom-slot-grid',
  class CustomSlotGrid extends Grid {
    firstUpdated() {
      super.firstUpdated();
      const slot = document.createElement('slot');
      slot.name = 'custom';
      this.shadowRoot.appendChild(slot);
    }
  },
);

describe('extended grid', () => {
  let grid;

  beforeEach(() => {
    grid = fixtureSync(`
      <vaadin-custom-grid items='[{"foo": "bar"}]'>
        <vaadin-grid-column path="foo" header="Foo"></vaadin-grid-column>
      </vaadin-custom-grid>
    `);
  });

  it('child column should be able to find host grid', () => {
    expect(grid.querySelector('vaadin-grid-column')._grid).to.be.equal(grid);
  });

  it('should render content in a slot added by the extension', async () => {
    grid = fixtureSync(`
      <custom-slot-grid>
        <vaadin-grid-column></vaadin-grid-column>
        <div slot="custom">Custom</div>
      </custom-slot-grid>
    `);
    await nextFrame();
    expect(grid.querySelector('[slot="custom"]').offsetHeight).to.be.above(0);
  });
});
