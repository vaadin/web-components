import { expect } from '@vaadin/chai-plugins';
import { resetMouse, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender, oneEvent } from '@vaadin/testing-helpers';
import '@vaadin/grid-column-configurator/test/enable-feature-flag.js';
import '@vaadin/button/src/vaadin-button.js';
import '@vaadin/grid/all-imports.js';
import '@vaadin/grid-column-configurator/src/vaadin-grid-column-configurator.js';
import '@vaadin/popover/src/vaadin-popover.js';
import '@vaadin/popover/test/not-animated-styles.css';
import type { Grid } from '@vaadin/grid/src/vaadin-grid.js';
import type { GridColumn } from '@vaadin/grid/src/vaadin-grid-column.js';
import type { GridColumnConfigurator } from '@vaadin/grid-column-configurator/src/vaadin-grid-column-configurator.js';
import { getCheckbox, update } from '@vaadin/grid-column-configurator/test/helpers.js';
import type { Popover } from '@vaadin/popover/src/vaadin-popover.js';

/** Returns the overlay that fires the open event of the popover. */
function getOverlay(popover: Popover): HTMLElement {
  return (popover as unknown as { _overlayElement: HTMLElement })._overlayElement;
}

/**
 * Defines the tests of a configurator in a popover with a theme. The test file
 * imports the theme's CSS before it calls this function.
 *
 * @param theme the name of the theme, used in the test titles
 * @param fontSizeProperty a custom property of the theme that sets the font size of the configurator title
 */
export function describeThemedPopover(theme: string, fontSizeProperty: string): void {
  describe(`grid column configurator in popover with ${theme}`, () => {
    let popover: Popover;
    let grid: Grid;
    let configurator: GridColumnConfigurator;

    beforeEach(async () => {
      const wrapper = fixtureSync(`
        <div>
          <vaadin-button id="columns-button">Columns</vaadin-button>
          <vaadin-popover for="columns-button">
            <vaadin-grid-column-configurator for="grid"></vaadin-grid-column-configurator>
          </vaadin-popover>
          <vaadin-grid id="grid">
            <vaadin-grid-column path="name"></vaadin-grid-column>
            <vaadin-grid-column path="email"></vaadin-grid-column>
          </vaadin-grid>
        </div>
      `);
      popover = wrapper.querySelector('vaadin-popover')!;
      grid = wrapper.querySelector('vaadin-grid')!;
      configurator = wrapper.querySelector('vaadin-grid-column-configurator')!;
      await nextRender();
      const opened = oneEvent(getOverlay(popover), 'vaadin-overlay-open');
      wrapper.querySelector<HTMLElement>('vaadin-button')!.click();
      await opened;
      await update(grid);
    });

    afterEach(async () => {
      await resetMouse();
    });

    it(`should apply the ${theme} styles to the configurator`, () => {
      const probe = fixtureSync(`<div style="font-size: var(${fontSizeProperty}, 1px)"></div>`);
      const title = configurator.shadowRoot!.querySelector('[part="title"]')!;
      expect(getComputedStyle(title).fontSize).to.equal(getComputedStyle(probe).fontSize);
    });

    it('should hide the column when the user clicks its checkbox', async () => {
      await sendMouseToElement({ type: 'click', element: getCheckbox(configurator, 'Email').querySelector('input')! });
      await update(grid);
      expect(grid.querySelector<GridColumn>('[path="email"]')!.hidden).to.be.true;
    });
  });
}
