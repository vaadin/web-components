/**
 * @license
 * Copyright (c) 2021 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { LitElement } from 'lit';
import { ButtonMixin } from '@vaadin/button/src/vaadin-button-mixin.js';
import { DirMixin } from '@vaadin/component-base/src/dir-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';

/**
 * An element used internally by `<vaadin-message-input>`. Not intended to be used separately.
 */
declare class MessageInputButton extends ButtonMixin(DirMixin(ThemableMixin(LitElement))) {}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-message-input-button': MessageInputButton;
  }
}

export { MessageInputButton };
