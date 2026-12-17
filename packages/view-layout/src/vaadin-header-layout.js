/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { SlotStylesMixin } from '@vaadin/component-base/src/slot-styles-mixin.js';
import { LumoInjectionMixin } from '@vaadin/vaadin-themable-mixin/lumo-injection-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { headerLayoutStyles } from './styles/vaadin-header-layout-base-styles.js';

const SLOT_STATE_ATTRIBUTES = {
  '': 'has-content',
  overline: 'has-overline',
  prefix: 'has-prefix',
  suffix: 'has-suffix',
};

/**
 * `<vaadin-header-layout>` lays out the header of a view or a section: a title and a
 * subtitle, with elements before and after them, and other content above and below them.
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
 * The title and the subtitle get the text styles of the layout. The overline, such as
 * breadcrumbs, spans the full width above them. The other content, such as details of
 * the item, spans the full width below them:
 *
 * ```html
 * <vaadin-header-layout>
 *   <vaadin-breadcrumbs slot="overline">
 *     <vaadin-breadcrumbs-item path="/bookings">Bookings</vaadin-breadcrumbs-item>
 *   </vaadin-breadcrumbs>
 *   <h1 slot="title">Booking 204</h1>
 *   <dl>…</dl>
 * </vaadin-header-layout>
 * ```
 *
 * The heading level of the title doesn't affect its size. Set the `xsmall` theme variant
 * on the title for subsection headers, the `small` variant for section headers, and the
 * `large` variant for prominent page headers:
 *
 * ```html
 * <vaadin-header-layout>
 *   <h2 slot="title" theme="small">Upcoming stays</h2>
 *   <vaadin-button slot="suffix">Add booking</vaadin-button>
 * </vaadin-header-layout>
 * ```
 *
 * The suffix moves below the title and the subtitle when the layout doesn't have room for
 * the prefix, the suffix and the minimum width of the title.
 *
 * A prefix that has only drawer toggles with `theme="overlay-only"` is hidden while they
 * are, so that it leaves no gap before the title.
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
 * Attribute      | Description
 * ---------------|-------------
 * `has-content`  | Set when the default slot has content
 * `has-overline` | Set when the `overline` slot has content
 * `has-prefix`   | Set when the `prefix` slot has content
 * `has-suffix`   | Set when the `suffix` slot has content
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                            | Description
 * :----------------------------------------------|:-------------
 * `--vaadin-header-layout-gap`                   | The space between the prefix, the title and the suffix, and above the other content
 * `--vaadin-header-layout-subtitle-color`        | The text color of the subtitle
 * `--vaadin-header-layout-subtitle-font-size`    | The font size of the subtitle
 * `--vaadin-header-layout-subtitle-font-weight`  | The font weight of the subtitle
 * `--vaadin-header-layout-subtitle-line-height`  | The line height of the subtitle
 * `--vaadin-header-layout-title-color`           | The text color of the title
 * `--vaadin-header-layout-title-font-size`       | The font size of the title
 * `--vaadin-header-layout-title-font-weight`     | The font weight of the title
 * `--vaadin-header-layout-title-line-height`     | The line height of the title
 * `--vaadin-header-layout-title-min-width`       | The minimum width of the title and the subtitle before the suffix moves below them
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @slot - Other content, below the title, the subtitle, the prefix and the suffix
 * @slot overline - Content above the title, the prefix and the suffix, such as breadcrumbs
 * @slot prefix - Elements before the title, such as an avatar or an icon
 * @slot title - The title, such as a heading
 * @slot subtitle - The subtitle, below the title
 * @slot suffix - Elements after the title, such as actions
 *
 * @customElement vaadin-header-layout
 * @extends HTMLElement
 * @mixes ElementMixin
 * @mixes ThemableMixin
 */
class HeaderLayout extends SlotStylesMixin(ElementMixin(ThemableMixin(PolylitMixin(LumoInjectionMixin(LitElement))))) {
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
  get slotStyles() {
    const tag = this.localName;
    const hiddenToggle = "vaadin-drawer-toggle[theme~='overlay-only']";

    // A prefix with only overlay-only drawer toggles is hidden when they are, so that
    // it leaves no gap before the title.
    return [
      ...super.slotStyles,
      `
        @container not style(--vaadin-app-layout-drawer-overlay: true) {
          ${tag}:not(:has(> [slot='prefix']:not(${hiddenToggle}))) {
            --_vaadin-header-layout-prefix-display: none;
          }
        }
      `,
    ];
  }

  /** @protected */
  render() {
    return html`
      <slot name="overline" @slotchange="${this.#onSlotChange}"></slot>
      <div class="row">
        <slot name="prefix" @slotchange="${this.#onSlotChange}"></slot>
        <div class="text">
          <slot name="title"></slot>
          <slot name="subtitle"></slot>
        </div>
        <slot name="suffix" @slotchange="${this.#onSlotChange}"></slot>
      </div>
      <slot @slotchange="${this.#onSlotChange}"></slot>
    `;
  }

  /**
   * Reflect whether a slot has content. Whitespace text doesn't count.
   * @param {Event} event
   */
  #onSlotChange(event) {
    const slot = event.target;
    const hasContent = slot
      .assignedNodes()
      .some((node) => node.nodeType === Node.ELEMENT_NODE || node.textContent.trim() !== '');
    this.toggleAttribute(SLOT_STATE_ATTRIBUTES[slot.name], hasContent);
  }
}

defineCustomElement(HeaderLayout);

export { HeaderLayout };
