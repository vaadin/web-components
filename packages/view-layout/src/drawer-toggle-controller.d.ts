/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { SlotController } from '@vaadin/component-base/src/slot-controller.js';

/**
 * A controller that adds a drawer toggle to the `header-start` slot of the View Layout
 * when the layout is inside an App Layout with the drawer as an overlay. The toggle is
 * the default content of the slot: other content in the slot replaces it, and so does
 * a drawer toggle anywhere else in the layout.
 */
export class DrawerToggleController extends SlotController {
  constructor(host: HTMLElement);

  /**
   * Add or remove the default drawer toggle based on the App Layout and the slot content.
   */
  update(): void;
}
