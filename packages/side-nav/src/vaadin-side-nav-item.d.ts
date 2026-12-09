/**
 * @license
 * Copyright (c) 2023 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { DisabledMixin } from '@vaadin/a11y-base/src/disabled-mixin.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { SideNavChildrenMixin } from './vaadin-side-nav-children-mixin.js';

/**
 * Fired when the `expanded` property changes.
 */
export type SideNavItemExpandedChangedEvent = CustomEvent<{ value: boolean }>;

export interface SideNavItemCustomEventMap {
  'expanded-changed': SideNavItemExpandedChangedEvent;
}

export type SideNavItemEventMap = HTMLElementEventMap & SideNavItemCustomEventMap;

export type SideNavMode = 'icon-only' | 'icon-on-top';

/**
 * A navigation item to be used within `<vaadin-side-nav>`. Represents a navigation target.
 * Not intended to be used separately.
 *
 * ```html
 * <vaadin-side-nav-item>
 *   Item 1
 *   <vaadin-side-nav-item path="/path1" slot="children">
 *     Child item 1
 *   </vaadin-side-nav-item>
 *   <vaadin-side-nav-item path="/path2" slot="children">
 *     Child item 2
 *   </vaadin-side-nav-item>
 * </vaadin-side-nav-item>
 * ```
 *
 * ### Customization
 *
 * You can configure the item by using `slot` names.
 *
 * Slot name | Description
 * ----------|-------------
 * `prefix`  | A slot for content before the label (e.g. an icon).
 * `suffix`  | A slot for content after the label (e.g. an icon).
 *
 * #### Example
 *
 * ```html
 * <vaadin-side-nav-item>
 *   <vaadin-icon icon="vaadin:chart" slot="prefix"></vaadin-icon>
 *   Item
 *   <vaadin-badge slot="suffix">Suffix</vaadin-badge>
 * </vaadin-side-nav-item>
 * ```
 *
 * ### Styling
 *
 * The following shadow DOM parts are available for styling:
 *
 * Part name         | Description
 * ------------------|----------------
 * `content`         | The element that wraps link and toggle button
 * `children`        | The element that wraps child items
 * `link`            | The clickable anchor used for navigation
 * `label`           | The element that wraps the item's text content
 * `toggle-button`   | The toggle button
 * `overlay`         | The popover panel with child items in icon modes
 * `overlay-content` | The popover content wrapper with child items in icon modes
 * `popover-link`    | The link to the item's path, shown above the child items in the popover
 * `popover-label`   | The item's label, shown above the child items in the popover when there is no path
 *
 * The following state attributes are available for styling:
 *
 * Attribute      | Description
 * ---------------|-------------
 * `disabled`     | Set when the element is disabled.
 * `expanded`     | Set when the element is expanded.
 * `has-children` | Set when the element has child items.
 * `has-prefix`   | Set when the element has content in the prefix slot.
 * `has-suffix`   | Set when the element has content in the suffix slot.
 * `has-tooltip`  | Set when the element has a slotted tooltip.
 * `mode`         | Reflects the `mode` property when it is set.
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                       |
 * :-----------------------------------------|
 * | `--vaadin-side-nav-item-background`     |
 * | `--vaadin-side-nav-item-border-color`   |
 * | `--vaadin-side-nav-item-border-radius`  |
 * | `--vaadin-side-nav-item-border-width`   |
 * | `--vaadin-side-nav-item-font-size`      |
 * | `--vaadin-side-nav-item-font-weight`    |
 * | `--vaadin-side-nav-item-gap`            |
 * | `--vaadin-side-nav-item-line-height`    |
 * | `--vaadin-side-nav-item-padding`        |
 * | `--vaadin-side-nav-item-text-color`     |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @fires {CustomEvent} expanded-changed - Fired when the `expanded` property changes.
 */
declare class SideNavItem extends SideNavChildrenMixin(DisabledMixin(ElementMixin(ThemableMixin(HTMLElement)))) {
  /**
   * The path to navigate to
   */
  path: string | null | undefined;

  /**
   * The list of alternative paths matching this item
   */
  pathAliases: string[];

  /**
   * Whether to show the child items or not
   */
  expanded: boolean;

  /**
   * The display mode of the item. When not set, the item shows the prefix,
   * the label and the suffix. Supported values:
   * - `icon-only`: the item only shows the prefix. The label and the suffix
   *   are visually hidden but stay in the accessibility tree. The label shows
   *   as a tooltip on hover and keyboard focus. A `vaadin-badge` in the suffix
   *   shows as a dot on the prefix.
   * - `icon-on-top`: the item shows the label under the prefix, in a smaller
   *   font. The suffix is visually hidden but stays in the accessibility tree.
   *   A `vaadin-badge` in the suffix shows as a dot next to the prefix.
   *
   * The `icon-only` and `icon-on-top` modes only apply when the item has
   * a prefix.
   *
   * In `icon-only` and `icon-on-top` modes, the child items are rendered
   * in a popover, which opens on hover or on a click anywhere on the item.
   * The popover shows the link to `path` above the child items.
   */
  mode: SideNavMode | null | undefined;

  /**
   * Whether to also match nested paths / routes. `false` by default.
   *
   * When enabled, an item with the path `/path` is considered current when
   * the browser URL is `/path`, `/path/child`, `/path/child/grandchild`,
   * etc.
   *
   * Note that this only affects matching of the URLs path, not the base
   * origin or query parameters.
   *
   * @attr {boolean} match-nested
   */
  matchNested: boolean;

  /**
   * Whether the item's path matches the current browser URL.
   *
   * A match occurs when both share the same base origin (like https://example.com),
   * the same path (like /path/to/page), and the browser URL contains at least
   * all the query parameters with the same values from the item's path.
   *
   * See [`matchNested`](#/elements/vaadin-side-nav-item#property-matchNested) for how to change the path matching behavior.
   *
   * The state is updated when the item is added to the DOM or when the browser
   * navigates to a new page.
   */
  readonly current: boolean;

  /**
   * The target of the link. Works only when `path` is set.
   */
  target: string | null | undefined;

  /**
   * Whether to exclude the item from client-side routing. When enabled,
   * this causes the item to behave like a regular anchor, causing a full
   * page reload. This only works with supported routers, such as the one
   * provided in Vaadin apps, or when using the side nav `onNavigate` hook.
   *
   * @attr {boolean} router-ignore
   */
  routerIgnore: boolean;

  addEventListener<K extends keyof SideNavItemEventMap>(
    type: K,
    listener: (this: SideNavItem, ev: SideNavItemEventMap[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;

  removeEventListener<K extends keyof SideNavItemEventMap>(
    type: K,
    listener: (this: SideNavItem, ev: SideNavItemEventMap[K]) => void,
    options?: EventListenerOptions | boolean,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-side-nav-item': SideNavItem;
  }
}

export { SideNavItem };
