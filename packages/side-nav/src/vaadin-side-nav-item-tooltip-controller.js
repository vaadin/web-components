/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { TooltipController } from '@vaadin/component-base/src/tooltip-controller.js';

/**
 * Controller for the tooltip slotted into `<vaadin-side-nav-item>`. Adds a
 * tooltip with the item label when the label is hidden, unless the item has
 * its own slotted tooltip.
 */
export class SideNavItemTooltipController extends TooltipController {
  /** @type {string} */
  #label = '';

  /** @type {HTMLElement | undefined} */
  #labelTooltip;

  /** @type {() => void} */
  #refreshLabel;

  /**
   * @param {HTMLElement} host
   * @param {HTMLElement} target
   * @param {() => void} refreshLabel called before the label tooltip shows
   */
  constructor(host, target, refreshLabel) {
    super(host);
    this.#refreshLabel = refreshLabel;
    this.setTarget(target);
    this.setAriaTarget(null);
  }

  /**
   * The text to add to the link name. Empty for the label tooltip,
   * because the link already has the label as its name.
   *
   * @return {string}
   */
  get description() {
    const node = this.node;
    return node && node !== this.#labelTooltip ? node.textContent.trim() : '';
  }

  /**
   * Sets the label to show in a tooltip, or an empty string to show no label tooltip.
   *
   * @param {string} label
   */
  setLabel(label) {
    this.#label = label;
    this.#updateLabelTooltip();
  }

  /**
   * @param {Node} tooltipNode
   * @protected
   * @override
   */
  initCustomNode(tooltipNode) {
    tooltipNode.setAttribute('aria-hidden', 'true');
    super.initCustomNode(tooltipNode);
  }

  /**
   * @param {Node} tooltipNode
   * @protected
   * @override
   */
  teardownNode(tooltipNode) {
    super.teardownNode(tooltipNode);

    // Restore the label tooltip when a custom tooltip is removed
    if (!this.node) {
      this.#updateLabelTooltip();
    }
  }

  #updateLabelTooltip() {
    // Check the children, as `node` only updates on slotchange
    const hasCustomTooltip = this.getSlotChildren().some((node) => node !== this.#labelTooltip);
    if (this.#label && !hasCustomTooltip) {
      this.#labelTooltip ??= Object.assign(document.createElement('vaadin-tooltip'), {
        slot: 'tooltip',
        position: 'end',
        shouldShow: () => {
          this.#refreshLabel();
          return true;
        },
      });
      this.#labelTooltip.text = this.#label;
      if (!this.#labelTooltip.isConnected) {
        this.host.append(this.#labelTooltip);
      }
    } else {
      this.#labelTooltip?.remove();
    }
  }
}
