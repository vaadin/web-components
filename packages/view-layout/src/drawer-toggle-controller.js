/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/app-layout/src/vaadin-drawer-toggle.js';

/**
 * The elements that count as a button at the start of the header, which replaces the toggle.
 */
const BUTTON_SELECTOR = ':is(vaadin-button, vaadin-drawer-toggle, vaadin-menu-bar, button)';

/**
 * Find the closest App Layout around the node, also across shadow roots.
 *
 * @param {Node} node
 * @return {HTMLElement | undefined}
 */
function findAppLayout(node) {
  let current = node;
  while (current) {
    current = current.parentNode ?? current.host;
    if (current?.localName === 'vaadin-app-layout') {
      return current;
    }
  }
  return undefined;
}

/**
 * A controller that adds a drawer toggle to the start of the `header` slot of the View
 * Layout when the layout is inside an App Layout with the drawer as an overlay. A button
 * at the start of the header, such as a back button, replaces the toggle, and so does
 * a drawer toggle anywhere else in the layout.
 */
export class DrawerToggleController {
  /** @type {HTMLElement | undefined} */
  #appLayout;

  /** @type {HTMLElement | undefined} */
  #toggle;

  /** @type {HTMLSlotElement | undefined} */
  #slot;

  // Wait for other listeners, which may add or remove a drawer toggle of their own.
  #onOverlayChanged = () => queueMicrotask(() => this.update());

  #onSlotChange = () => this.update();

  /** @param {HTMLElement} host */
  constructor(host) {
    this.host = host;
  }

  hostConnected() {
    this.#slot ??= this.host.shadowRoot.querySelector('slot[name="header"]');
    this.#slot.addEventListener('slotchange', this.#onSlotChange);

    this.#appLayout = findAppLayout(this.host);
    this.#appLayout?.addEventListener('overlay-changed', this.#onOverlayChanged);
    this.update();
  }

  hostDisconnected() {
    this.#slot.removeEventListener('slotchange', this.#onSlotChange);
    this.#appLayout?.removeEventListener('overlay-changed', this.#onOverlayChanged);
    this.#appLayout = undefined;
  }

  /**
   * Add or remove the drawer toggle based on the App Layout and the header content.
   */
  update() {
    const show = !!this.#appLayout?.overlay && !this.#hasOtherButton();
    const toggle = this.#toggle;

    if (show && !toggle?.isConnected) {
      this.#attachToggle();
    } else if (!show && toggle?.isConnected) {
      toggle.remove();
    }
  }

  /**
   * Whether the header starts with another button, or the layout has another drawer toggle.
   * @return {boolean}
   */
  #hasOtherButton() {
    const isOther = (node) => node !== this.#toggle;
    if ([...this.host.querySelectorAll('vaadin-drawer-toggle')].some(isOther)) {
      return true;
    }

    const first = [...this.host.children].find(
      (node) => node.slot === 'header' && isOther(node) && !node.hidden && !node.hasAttribute('data-view-layout-span'),
    );
    return !!first?.matches(BUTTON_SELECTOR);
  }

  /**
   * Add the drawer toggle as the first child of the layout, so that it precedes the
   * other header elements.
   */
  #attachToggle() {
    if (!this.#toggle) {
      this.#toggle = document.createElement('vaadin-drawer-toggle');
      this.#toggle.slot = 'header';
    }

    this.host.prepend(this.#toggle);
  }
}
