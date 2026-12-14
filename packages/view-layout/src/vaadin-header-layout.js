/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { headerLayoutStyles } from './styles/vaadin-header-layout-base-styles.js';

const SLOT_STATE_ATTRIBUTES = {
  prefix: 'has-prefix',
  suffix: 'has-suffix',
};

/**
 * `<vaadin-header-layout>` lays out the header of a view or a section: a title, a subtitle
 * and other content, with elements before and after them.
 *
 * ```html
 * <vaadin-header-layout>
 *   <vaadin-avatar slot="prefix" name="Ada Lovelace"></vaadin-avatar>
 *   <h1 slot="title">Ada Lovelace</h1>
 *   <span slot="subtitle">Guest since 2024</span>
 *   <vaadin-button slot="suffix">Edit</vaadin-button>
 * </vaadin-header-layout>
 * ```
 *
 * The title and the subtitle get the text styles of the layout. To place other content
 * above the title, such as breadcrumbs, put the title in the default slot with the
 * `header-layout-title` class:
 *
 * ```html
 * <vaadin-header-layout>
 *   <nav>Bookings / 204</nav>
 *   <h1 class="header-layout-title">Sea view room</h1>
 * </vaadin-header-layout>
 * ```
 *
 * When the layout is narrower than 30rem, the suffix moves below the other content.
 *
 * In the header of `<vaadin-view-layout>`, the `view-layout-header-shrink` class makes the
 * title smaller and hides the subtitle as content scrolls under the header.
 *
 * This component is experimental. Enable it with the `viewLayoutComponent` feature flag:
 *
 * ```js
 * window.Vaadin.featureFlags.viewLayoutComponent = true;
 * ```
 *
 * ### Styling
 *
 * The following state attributes are available for styling:
 *
 * Attribute    | Description
 * -------------|-------------
 * `has-prefix` | Set when the `prefix` slot has content
 * `has-suffix` | Set when the `suffix` slot has content
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                            | Description
 * :----------------------------------------------|:-------------
 * `--vaadin-header-layout-gap`                   | The space between the prefix, the content and the suffix
 * `--vaadin-header-layout-subtitle-color`        | The text color of the subtitle
 * `--vaadin-header-layout-subtitle-font-size`    | The font size of the subtitle
 * `--vaadin-header-layout-subtitle-font-weight`  | The font weight of the subtitle
 * `--vaadin-header-layout-subtitle-line-height`  | The line height of the subtitle
 * `--vaadin-header-layout-title-color`           | The text color of the title
 * `--vaadin-header-layout-title-font-size`       | The font size of the title
 * `--vaadin-header-layout-title-font-weight`     | The font weight of the title
 * `--vaadin-header-layout-title-line-height`     | The line height of the title
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot - Other content, below the title
 * @slot prefix - Elements before the title, such as an avatar or an icon
 * @slot title - The title, such as a heading
 * @slot subtitle - The subtitle, below the other content
 * @slot suffix - Elements after the title, such as actions
 *
 * @customElement vaadin-header-layout
 * @extends HTMLElement
 * @mixes ElementMixin
 * @mixes ThemableMixin
 */
class HeaderLayout extends ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement)))) {
  static get is() {
    return 'vaadin-header-layout';
  }

  static get experimental() {
    return 'viewLayoutComponent';
  }

  static get styles() {
    return headerLayoutStyles;
  }

  static get lumoInjector() {
    return { ...super.lumoInjector, includeBaseStyles: true };
  }

  /** @protected */
  render() {
    return html`
      <slot name="prefix" @slotchange="${this.#onSlotChange}"></slot>
      <slot name="title"></slot>
      <slot></slot>
      <slot name="subtitle"></slot>
      <slot name="suffix" @slotchange="${this.#onSlotChange}"></slot>
    `;
  }

  /**
   * Reflect whether the prefix or the suffix slot has content.
   * @param {Event} event
   */
  #onSlotChange(event) {
    const slot = event.target;
    this.toggleAttribute(SLOT_STATE_ATTRIBUTES[slot.name], slot.assignedNodes().length > 0);
  }
}

defineCustomElement(HeaderLayout);

export { HeaderLayout };
