/**
 * @license
 * Copyright (c) 2019 - 2027 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { DirMixin } from '@vaadin/component-base/src/dir-mixin.js';
import { ContextMenuMixin } from '@vaadin/context-menu/src/vaadin-context-menu-mixin.js';
import { ThemePropertyMixin } from '@vaadin/vaadin-themable-mixin/vaadin-theme-property-mixin.js';

/**
 * An element used internally by `<vaadin-menu-bar>`. Not intended to be used separately.
 *
 * @csspart backdrop - The backdrop of the overlay.
 * @csspart overlay - The overlay container.
 * @csspart content - The overlay content.
 */
declare class MenuBarSubmenu extends ContextMenuMixin(DirMixin(ThemePropertyMixin(HTMLElement))) {}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-menu-bar-submenu': MenuBarSubmenu;
  }
}

export { MenuBarSubmenu };
