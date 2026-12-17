/**
 * @license
 * Copyright (c) 2019 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { LitElement } from 'lit';
import { DirMixin } from '@vaadin/component-base/src/dir-mixin.js';
import { ContextMenuMixin } from '@vaadin/context-menu/src/vaadin-context-menu-mixin.js';
import { ThemePropertyMixin } from '@vaadin/vaadin-themable-mixin/vaadin-theme-property-mixin.js';

/**
 * An element used internally by `<vaadin-menu-bar>`. Not intended to be used separately.
 */
declare class MenuBarSubmenu extends ContextMenuMixin(DirMixin(ThemePropertyMixin(LitElement))) {}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-menu-bar-submenu': MenuBarSubmenu;
  }
}

export { MenuBarSubmenu };
