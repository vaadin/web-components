/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, noChange } from 'lit';
import { AsyncDirective, directive } from 'lit/async-directive.js';
import { ref } from 'lit/directives/ref.js';
import { isChrome } from '@vaadin/component-base/src/browser-utils.js';
import { setOrRemoveAttribute } from '@vaadin/component-base/src/dom-utils.js';

// Chromium computes an empty accessible name for cells whose content
// element has the `draggable` attribute when the accessibility tree is
// built (https://issues.chromium.org/issues/534049472,
// https://github.com/vaadin/web-components/issues/11726). Blink maps
// `draggable="true"` to the `-webkit-user-drag: element` and
// `user-select: none` styles, and the accessible-name bug is keyed to the
// attribute, not the styles. So on Chromium, mark the draggable cell
// content with the `draggable-source` attribute, which applies the
// equivalent styles from the grid styles, instead of the `draggable`
// attribute. This can be removed once the Chromium issue is fixed.
const DRAGGABLE_ATTRIBUTE = isChrome ? 'draggable-source' : 'draggable';

/**
 * A directive that manages the `<vaadin-grid-cell-content>` element for a cell.
 */
class CellContentDirective extends AsyncDirective {
  #cell;
  #deps;
  #slot;

  #setFocusButton = (button) => {
    if (button) {
      this.#cell._focusButton = button;
      this.#cell.focus = (options) => button.focus(options);
    }
  };

  update(part, [grid, slotName, { textAlign, focusButton, draggable } = {}]) {
    const deps = [grid, slotName, textAlign, focusButton, draggable];
    if (this.#deps?.every((dep, i) => dep === deps[i]) && this.#cell._content.parentNode === grid) {
      return noChange;
    }

    this.#deps = deps;

    if (!this.#cell) {
      this.#cell = part.parentNode;
      this.#cell._content ??= document.createElement('vaadin-grid-cell-content');
      // Assign once while the slot is detached. Lit caches the slot with the
      // cell, so showing it again only needs to reattach the content.
      this.#slot = document.createElement('slot');
      this.#slot.assign(this.#cell._content);
    }

    // TODO: Remove the names, see vaadin/web-components#13780. Manual slot
    // assignment ignores them, but removing them could be considered breaking.
    if (this.#slot.name !== slotName) {
      this.#slot.name = slotName;
      this.#cell._content.slot = slotName;
    }
    this.#cell._content.style.textAlign = textAlign ?? '';
    setOrRemoveAttribute(this.#cell._content, DRAGGABLE_ATTRIBUTE, draggable);

    if (!grid.contains(this.#cell._content)) {
      grid.appendChild(this.#cell._content);
    }

    return focusButton
      ? html`<div role="button" tabindex="-1" ${ref(this.#setFocusButton)}>${this.#slot}</div>`
      : this.#slot;
  }

  disconnected() {
    this.#cell._content?.remove();
    this.#deps = undefined;
  }
}

export const cellContent = directive(CellContentDirective);
