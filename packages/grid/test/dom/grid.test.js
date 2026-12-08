import { expect } from '@vaadin/chai-plugins';
import { fixtureSync, nextFrame } from '@vaadin/testing-helpers';
import '../grid-test-styles.js';
import '../../vaadin-grid.js';
import '../../vaadin-grid-column-group.js';
import { resetUniqueId } from '@vaadin/component-base/src/unique-id-utils.js';
import { dragAndDropOver, getHeaderCellContent } from '../helpers.js';
import { users } from '../visual/users.js';

describe('vaadin-grid', () => {
  let grid;

  beforeEach(() => {
    resetUniqueId();
  });

  describe('basic', () => {
    beforeEach(async () => {
      grid = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column path="name.first"></vaadin-grid-column>
          <vaadin-grid-column path="name.last"></vaadin-grid-column>
        </vaadin-grid>
      `);
      grid.items = users.slice(0, 2);
      await nextFrame();
    });

    describe('host', () => {
      it('default', async () => {
        await expect(grid).dom.to.equalSnapshot();
      });
    });

    describe('shadow', () => {
      it('default', async () => {
        await expect(grid).shadowDom.to.equalSnapshot();
      });

      it('selected', async () => {
        grid.selectedItems = [grid.items[0]];
        await expect(grid).shadowDom.to.equalSnapshot();
      });

      it('details opened', async () => {
        grid.detailsOpenedItems = [grid.items[0]];
        await expect(grid).shadowDom.to.equalSnapshot();
      });

      it('hidden column', async () => {
        grid.querySelector('vaadin-grid-column').hidden = true;
        await nextFrame();
        await expect(grid).shadowDom.to.equalSnapshot();
      });

      it('hidden column selected', async () => {
        grid.selectedItems = [grid.items[0]];
        grid.querySelector('vaadin-grid-column').hidden = true;
        await nextFrame();
        await expect(grid).shadowDom.to.equalSnapshot();
      });

      it('with footer', async () => {
        grid.querySelector('vaadin-grid-column').footerRenderer = (root) => {
          root.textContent = 'Footer';
        };
        await nextFrame();
        await expect(grid).shadowDom.to.equalSnapshot();
      });

      it('with footer in empty state', async () => {
        grid.querySelector('vaadin-grid-column').footerRenderer = (root) => {
          root.textContent = 'Footer';
        };
        const emptyState = document.createElement('div');
        emptyState.slot = 'empty-state';
        emptyState.textContent = 'No items';
        grid.appendChild(emptyState);
        grid.items = [];
        await nextFrame();
        await expect(grid).shadowDom.to.equalSnapshot();
      });
    });
  });

  describe('column groups', () => {
    beforeEach(async () => {
      grid = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column-group>
            <vaadin-grid-column path="name.first"></vaadin-grid-column>
            <vaadin-grid-column path="name.last"></vaadin-grid-column>
          </vaadin-grid-column-group>
        </vaadin-grid>
      `);
      grid.querySelector('vaadin-grid-column').footerRenderer = (root) => {
        root.textContent = 'Footer';
      };
      grid.items = users.slice(0, 2);
      await nextFrame();
    });

    it('default', async () => {
      await expect(grid).shadowDom.to.equalSnapshot();
    });

    it('with header', async () => {
      grid.querySelector('vaadin-grid-column-group').headerRenderer = (root) => {
        root.textContent = 'Header';
      };
      await nextFrame();
      await expect(grid.$.header).dom.to.equalSnapshot();
    });

    it('with footer', async () => {
      grid.querySelector('vaadin-grid-column-group').footerRenderer = (root) => {
        root.textContent = 'Footer';
      };
      await nextFrame();
      await expect(grid.$.footer).dom.to.equalSnapshot();
    });

    it('with footer only on group', async () => {
      grid.querySelector('vaadin-grid-column-group').footerRenderer = (root) => {
        root.textContent = 'Footer';
      };
      grid.querySelector('vaadin-grid-column').footerRenderer = null;
      await nextFrame();
      await expect(grid.$.footer).dom.to.equalSnapshot();
    });
  });

  describe('hidden column group', () => {
    beforeEach(async () => {
      grid = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column></vaadin-grid-column>
          <vaadin-grid-column-group hidden>
            <vaadin-grid-column></vaadin-grid-column>
          </vaadin-grid-column-group>
        </vaadin-grid>
      `);
      grid.items = users.slice(0, 2);
      await nextFrame();
    });

    it('with group header', async () => {
      grid.querySelector('vaadin-grid-column-group').header = 'Group';
      await nextFrame();
      await expect(grid).shadowDom.to.equalSnapshot();
    });

    it('with group and column header', async () => {
      grid.querySelector('vaadin-grid-column').header = 'Col';
      grid.querySelector('vaadin-grid-column-group').header = 'Group';
      await nextFrame();
      await expect(grid).shadowDom.to.equalSnapshot();
    });

    it('with group footer', async () => {
      grid.querySelector('vaadin-grid-column-group').footerRenderer = (root) => {
        root.textContent = 'Footer';
      };
      await nextFrame();
      await expect(grid).shadowDom.to.equalSnapshot();
    });

    it('with group and column footer', async () => {
      grid.querySelector('vaadin-grid-column').footerRenderer = (root) => {
        root.textContent = 'Col';
      };
      grid.querySelector('vaadin-grid-column-group').footerRenderer = (root) => {
        root.textContent = 'Group';
      };
      await nextFrame();
      await expect(grid).shadowDom.to.equalSnapshot();
    });
  });

  describe('column reordering', () => {
    beforeEach(async () => {
      grid = fixtureSync(`
        <vaadin-grid column-reordering-allowed>
          <vaadin-grid-column path="name.first"></vaadin-grid-column>
          <vaadin-grid-column path="name.last"></vaadin-grid-column>
        </vaadin-grid>
      `);
      grid.items = users.slice(0, 2);
      await nextFrame();
    });

    it('reordered', async () => {
      dragAndDropOver(getHeaderCellContent(grid, 0, 0), getHeaderCellContent(grid, 0, 1));
      await nextFrame();
      await expect(grid.$.table).dom.to.equalSnapshot();
    });

    it('reordered details opened', async () => {
      grid.rowDetailsRenderer = (root) => {
        root.textContent = 'Details';
      };
      grid.detailsOpenedItems = [grid.items[0]];
      await nextFrame();
      dragAndDropOver(getHeaderCellContent(grid, 0, 0), getHeaderCellContent(grid, 0, 1));
      await nextFrame();
      await expect(grid.$.table).dom.to.equalSnapshot();
    });
  });

  describe('column text align', () => {
    beforeEach(async () => {
      grid = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column path="name.first" text-align="right"></vaadin-grid-column>
          <vaadin-grid-column path="name.last"></vaadin-grid-column>
        </vaadin-grid>
      `);
      grid.querySelectorAll('vaadin-grid-column').forEach((column) => {
        column.headerRenderer = (root) => {
          root.textContent = 'Header';
        };
        column.footerRenderer = (root) => {
          root.textContent = 'Footer';
        };
      });
      grid.items = users.slice(0, 2);
      await nextFrame();
    });

    it('default', async () => {
      await expect(grid).dom.to.equalSnapshot();
    });
  });

  describe('column custom part names', () => {
    beforeEach(async () => {
      grid = fixtureSync(`
        <vaadin-grid>
          <vaadin-grid-column-group
            header-part-name="custom-group-header"
            footer-part-name="custom-group-footer"
          >
            <vaadin-grid-column
              header-part-name="custom-first-header"
              footer-part-name="custom-first-footer"
            >
            </vaadin-grid-column>
          </vaadin-grid-column-group>
          <vaadin-grid-column
            header-part-name="custom-last-header"
            footer-part-name="custom-last-footer"
          ></vaadin-grid-column>
        </vaadin-grid>
      `);
      grid.querySelectorAll('vaadin-grid-column, vaadin-grid-column-group').forEach((column) => {
        column.headerRenderer = (root) => {
          root.textContent = 'Header';
        };
        column.footerRenderer = (root) => {
          root.textContent = 'Footer';
        };
      });
      grid.items = users.slice(0, 2);
      await nextFrame();
    });

    it('default', async () => {
      await expect(grid.$.table).dom.to.equalSnapshot();
    });
  });
});
