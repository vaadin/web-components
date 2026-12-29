import { resetMouse, sendKeys, sendMouseToElement } from '@vaadin/test-runner-commands';
import { fixtureSync, nextRender } from '@vaadin/testing-helpers';
import { visualDiff } from '@web/test-runner-visual-regression';
import '../../../src/vaadin-grid-pro.js';
import '../../../src/vaadin-grid-pro-edit-column.js';
import '@vaadin/grid/src/vaadin-grid-selection-column.js';
import { getContainerCell } from '../../helpers.js';
import { users } from '../users.js';

describe('grid-pro', () => {
  let div, element;

  beforeEach(() => {
    div = document.createElement('div');
    div.style.display = 'block';
    div.style.width = '200px';
  });

  describe('editable-cell', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-grid-pro style="height: 100px;">
            <vaadin-grid-pro-edit-column path="name.first"></vaadin-grid-pro-edit-column>
            <vaadin-grid-column path="name.last"></vaadin-grid-column>
          </vaadin-grid-pro>
        `,
        div,
      );
      element.items = users;
      await nextRender();
      div.style.width = '300px';
      element.focus();
    });

    describe('default', () => {
      afterEach(async () => {
        await resetMouse();
      });

      it('editable-cell focus', async () => {
        // Focus the header cell
        await sendKeys({ press: 'Tab' });

        // Focus the editable cell
        await sendKeys({ press: 'Tab' });

        await visualDiff(div, 'editable-cell-focus');
      });

      it('editable-cell hover', async () => {
        const cell = getContainerCell(element.$.items, 0, 0);
        await sendMouseToElement({ type: 'move', element: cell });

        await visualDiff(div, 'editable-cell-hover');
      });

      it('read-only-cell focus', async () => {
        // Focus the header cell
        await sendKeys({ press: 'Tab' });

        // Focus the editable cell
        await sendKeys({ press: 'Tab' });

        // Focus the read-only cell
        await sendKeys({ press: 'ArrowRight' });

        await visualDiff(div, 'read-only-cell-focus');
      });

      it('loading-editor', async () => {
        // Focus the header cell
        await sendKeys({ press: 'Tab' });

        // Focus the editable cell
        await sendKeys({ press: 'Tab' });

        element.setAttribute('loading-editor', '');

        // Freeze the animation at a fixed point where the outline is semi-transparent
        element.shadowRoot.getAnimations().forEach((animation) => {
          animation.playbackRate = 0;
          animation.currentTime = 210;
        });

        await visualDiff(div, 'loading-editor');
      });

      it('loading-editor focus button', async () => {
        // Render a focus button inside the editable cell, as on macOS
        element.querySelector('vaadin-grid-pro-edit-column')._focusButtonMode = true;
        element.requestContentUpdate();

        // Focus the header cell
        await sendKeys({ press: 'Tab' });

        // Focus the editable cell
        await sendKeys({ press: 'Tab' });

        element.setAttribute('loading-editor', '');

        // Freeze the animation at a fixed point where the outline is semi-transparent
        element.shadowRoot.getAnimations().forEach((animation) => {
          animation.playbackRate = 0;
          animation.currentTime = 210;
        });

        await visualDiff(div, 'loading-editor-focus-button');
      });

      it('updating-cell', async () => {
        element.cellPartNameGenerator = (_column, { index }) => (index === 0 ? 'updating-cell' : '');

        // Focus the header cell
        await sendKeys({ press: 'Tab' });

        // Focus the editable cell
        await sendKeys({ press: 'Tab' });

        // Freeze the animation at a fixed point where the shimmer is visible
        element.shadowRoot.getAnimations().forEach((animation) => {
          animation.playbackRate = 0;
          animation.currentTime = 400;
        });

        await visualDiff(div, 'updating-cell');
      });
    });

    ['highlight-editable-cells', 'highlight-read-only-cells'].forEach((theme) => {
      describe(theme, () => {
        beforeEach(() => {
          element.setAttribute('theme', theme);
        });

        it('default', async () => {
          await visualDiff(div, `theme-${theme}`);
        });

        it('focus', async () => {
          // Focus the header cell
          await sendKeys({ press: 'Tab' });

          // Focus the editable cell
          await sendKeys({ press: 'Tab' });

          await visualDiff(div, `theme-${theme}-focus`);
        });
      });
    });
  });

  describe('selection', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-grid-pro style="height: 100px;">
            <vaadin-grid-selection-column></vaadin-grid-selection-column>
            <vaadin-grid-pro-edit-column path="name.first"></vaadin-grid-pro-edit-column>
          </vaadin-grid-pro>
        `,
        div,
      );
      element.items = users;
      await nextRender();
    });

    it('select-all', async () => {
      await visualDiff(div, 'select-all');
    });

    it('select-all-unavailable', async () => {
      element.isItemSelectable = () => true;
      await nextRender();
      await visualDiff(div, 'select-all-unavailable');
    });
  });

  describe('edit-column-text', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-grid-pro style="height: 100px;">
            <vaadin-grid-pro-edit-column path="name.first"></vaadin-grid-pro-edit-column>
          </vaadin-grid-pro>
        `,
        div,
      );
      element.items = users;
      await nextRender();
    });

    it('text', async () => {
      const cell = getContainerCell(element.$.items, 0, 0);
      cell._content.dispatchEvent(new CustomEvent('dblclick', { bubbles: true }));
      await visualDiff(div, 'edit-column-text');
    });
  });

  describe('edit-column-checkbox', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-grid-pro style="height: 100px;">
            <vaadin-grid-pro-edit-column path="married" editor-type="checkbox"></vaadin-grid-pro-edit-column>
          </vaadin-grid-pro>
        `,
        div,
      );
      element.items = users;
      await nextRender();
    });

    it('checkbox', async () => {
      const cell = getContainerCell(element.$.items, 0, 0);
      cell._content.dispatchEvent(new CustomEvent('dblclick', { bubbles: true }));
      await visualDiff(div, 'edit-column-checkbox');
    });
  });

  describe('edit-column-select', () => {
    beforeEach(async () => {
      element = fixtureSync(
        `
          <vaadin-grid-pro style="height: 225px;">
            <vaadin-grid-pro-edit-column path="name.title" editor-type="select"></vaadin-grid-pro-edit-column>
          </vaadin-grid-pro>
        `,
        div,
      );
      element.items = users;
      const column = element.querySelector('vaadin-grid-pro-edit-column');
      column.editorOptions = ['mr', 'mrs', 'ms'];
      await nextRender();
    });

    it('select', async () => {
      const cell = getContainerCell(element.$.items, 0, 0);
      cell._content.dispatchEvent(new CustomEvent('dblclick', { bubbles: true }));
      await visualDiff(div, 'edit-column-select');
    });
  });
});
