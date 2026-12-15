/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import '@vaadin/app-layout/src/vaadin-drawer-toggle.js';
import { SlotController } from '@vaadin/component-base/src/slot-controller.js';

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
 * A controller that adds a drawer toggle to the `header-start` slot of the View Layout
 * when the layout is inside an App Layout with the drawer as an overlay. The toggle is
 * the default content of the slot: other content in the slot replaces it, and so does
 * a drawer toggle anywhere else in the layout.
 */
export class DrawerToggleController extends SlotController {
  /** @type {HTMLElement | undefined} */
  #appLayout;

  // Wait for other listeners, which may add or remove a drawer toggle of their own.
  #onOverlayChanged = () => queueMicrotask(() => this.update());

  constructor(host) {
    // Don't provide a tag name, as the toggle is created only when needed.
    super(host, 'header-start', null, { multiple: true });
  }

  hostConnected() {
    super.hostConnected();

    this.#appLayout = findAppLayout(this.host);
    this.#appLayout?.addEventListener('overlay-changed', this.#onOverlayChanged);
    this.update();
  }

  hostDisconnected() {
    this.#appLayout?.removeEventListener('overlay-changed', this.#onOverlayChanged);
    this.#appLayout = undefined;
  }

  /**
   * Add or remove the default drawer toggle based on the App Layout and the slot content.
   */
  update() {
    const show = !!this.#appLayout?.overlay && !this.#hasOtherContent();
    const node = this.defaultNode;

    if (show && !node?.isConnected) {
      this.#attachToggle();
    } else if (!show && node?.isConnected) {
      node.remove();
    }
  }

  /**
   * Override method inherited from `SlotController` to restore the default
   * drawer toggle when other content leaves the slot.
   *
   * @param {Node} _node
   * @protected
   * @override
   */
  teardownNode(_node) {
    this.update();
  }

  /**
   * Whether the slot has other content, or the layout has another drawer toggle.
   * @return {boolean}
   */
  #hasOtherContent() {
    const isOther = (node) => node !== this.defaultNode;
    return (
      this.getSlotChildren().some(isOther) || [...this.host.querySelectorAll('vaadin-drawer-toggle')].some(isOther)
    );
  }

  /**
   * Add the default drawer toggle as the first child of the layout, so that it
   * precedes the other header elements in the DOM, like a header start element would.
   */
  #attachToggle() {
    if (!this.defaultNode) {
      this.defaultNode = document.createElement('vaadin-drawer-toggle');
      this.defaultNode.setAttribute('slot', this.slotName);
    }

    const node = this.defaultNode;
    this.node = node;
    this.nodes = [node];
    this.host.prepend(node);
    this.initNode(node);
  }
}
