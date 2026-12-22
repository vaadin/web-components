/**
 * @license
 * Copyright (c) 2016 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, noChange } from 'lit';
import { AsyncDirective, directive } from 'lit/async-directive.js';
import { ref } from 'lit/directives/ref.js';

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

  update(part, [grid, slotName, { textAlign, focusButton } = {}]) {
    const deps = [grid, slotName, textAlign, focusButton];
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
