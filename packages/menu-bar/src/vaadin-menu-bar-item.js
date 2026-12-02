/**
 * @license
 * Copyright (c) 2019 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { DirMixin } from '@vaadin/component-base/src/dir-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { ItemMixin } from '@vaadin/item/src/vaadin-item-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { menuBarItemStyles } from './styles/vaadin-menu-bar-item-base-styles.js';

/**
 * An element used internally by `<vaadin-menu-bar>`. Not intended to be used separately.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-menu-bar-item
 * @extends HTMLElement
 * @protected
 */
class MenuBarItem extends ItemMixin(ThemableMixin(DirMixin(PolylitMixin(LumoInjectionMixin(LitElement))))) {
  static get is() {
    return 'vaadin-menu-bar-item';
  }

  static get styles() {
    return menuBarItemStyles;
  }

  /** @protected */
  render() {
    return html`
      <span part="checkmark" aria-hidden="true"></span>
      <div part="content">
        <slot></slot>
      </div>
    `;
  }

  /**
   * Menu items use the `menuitem` role, which does not support `aria-selected`.
   * @protected
   * @override
   */
  get _reflectSelectedToAria() {
    return false;
  }

  /** @protected */
  connectedCallback() {
    super.connectedCallback();

    // Set role in `connectedCallback()` instead of `ready()`
    // because the role is removed when teleporting to button.
    this.setAttribute('role', 'menuitem');
  }

  /** @override */
  __shouldAllowFocusWhenDisabled() {
    return window.Vaadin.featureFlags.accessibleDisabledMenuItems;
  }
}

defineCustomElement(MenuBarItem);

export { MenuBarItem };
