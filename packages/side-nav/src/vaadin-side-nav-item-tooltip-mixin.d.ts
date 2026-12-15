/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import type { Constructor } from '@open-wc/dedupe-mixin';

/**
 * A mixin that shows the item label in a tooltip when `icon-only` mode hides it.
 */
export declare function SideNavItemTooltipMixin<T extends Constructor<HTMLElement>>(
  base: T,
): Constructor<SideNavItemTooltipMixinClass> & T;

export declare class SideNavItemTooltipMixinClass {
  /**
   * Returns whether the tooltip can show.
   */
  protected _shouldShowTooltip(): boolean;
}
