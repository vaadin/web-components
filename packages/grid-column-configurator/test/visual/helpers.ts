import { fixtureSync } from '@vaadin/testing-helpers';
import type { Grid } from '@vaadin/grid/vaadin-grid.js';
import type { GridColumnConfigurator } from '../../vaadin-grid-column-configurator.js';
import { update } from '../helpers.js';

/**
 * Renders a hidden grid with nested column groups, a column the user cannot
 * hide and a hidden column, and a configurator for it. Returns the element to
 * take screenshots of, with the configurator inside.
 */
export async function createFixture(
  configuratorAttributes = '',
): Promise<{ div: HTMLElement; configurator: GridColumnConfigurator }> {
  const wrapper = fixtureSync(`
    <div>
      <vaadin-grid id="grid" hidden>
        <vaadin-grid-column path="name" hiding-disabled></vaadin-grid-column>
        <vaadin-grid-column-group header="Contact">
          <vaadin-grid-column path="email"></vaadin-grid-column>
          <vaadin-grid-column path="phone" hidden></vaadin-grid-column>
        </vaadin-grid-column-group>
        <vaadin-grid-column-group header="Address">
          <vaadin-grid-column path="street"></vaadin-grid-column>
          <vaadin-grid-column path="city"></vaadin-grid-column>
          <vaadin-grid-column path="country"></vaadin-grid-column>
        </vaadin-grid-column-group>
        <vaadin-grid-column path="status"></vaadin-grid-column>
        <vaadin-grid-column path="joined"></vaadin-grid-column>
      </vaadin-grid>
      <div style="display: inline-block; padding: 10px">
        <vaadin-grid-column-configurator for="grid" ${configuratorAttributes}></vaadin-grid-column-configurator>
      </div>
    </div>
  `);
  const div = wrapper.querySelector<HTMLElement>(':scope > div')!;
  const configurator = div.querySelector<GridColumnConfigurator>('vaadin-grid-column-configurator')!;
  await update(wrapper.querySelector<Grid>('vaadin-grid')!);
  return { div, configurator };
}
