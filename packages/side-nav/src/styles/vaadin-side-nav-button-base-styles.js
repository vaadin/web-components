/**
 * @license
 * Copyright (c) 2026 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { screenReaderOnly } from '@vaadin/a11y-base/src/styles/sr-only-styles.js';
import { sideNavItemContentStyles } from './vaadin-side-nav-item-content-base-styles.js';
import { sharedStyles } from './vaadin-side-nav-shared-base-styles.js';

export const sideNavButtonStyles = [sharedStyles, screenReaderOnly, sideNavItemContentStyles];
