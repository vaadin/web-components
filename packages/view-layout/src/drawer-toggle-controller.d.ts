/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import type { ReactiveController } from 'lit';

/**
 * A controller that adds a drawer toggle to the start of the `header` slot of the View
 * Layout when the layout is inside an App Layout with the drawer as an overlay. A button
 * at the start of the header, such as a back button, replaces the toggle, and so does
 * a drawer toggle anywhere else in the layout.
 */
export class DrawerToggleController implements ReactiveController {
  constructor(host: HTMLElement);

  host: HTMLElement;

  hostConnected(): void;

  hostDisconnected(): void;

  /**
   * Add or remove the drawer toggle based on the App Layout and the header content.
   */
  update(): void;
}
