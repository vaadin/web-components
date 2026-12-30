/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 *
 * This program is available under Vaadin Commercial License and Service Terms.
 *
 *
 * See https://vaadin.com/commercial-license-and-service-terms for the full
 * license.
 */
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { type RichTextEditorCustomEventMap, RichTextEditorMixin } from './vaadin-rich-text-editor-mixin.js';
export * from './vaadin-rich-text-editor-mixin.js';

/**
 * Fired when the user commits a value change.
 */
export type RichTextEditorChangeEvent = Event & {
  target: RichTextEditor;
};

export interface RichTextEditorEventMap extends HTMLElementEventMap, RichTextEditorCustomEventMap {
  change: RichTextEditorChangeEvent;
}

/**
 * `<vaadin-rich-text-editor>` is a Web Component for rich text editing.
 * It provides a set of toolbar controls to apply formatting on the content,
 * which is stored and can be accessed as HTML5 or JSON string.
 *
 * ```html
 * <vaadin-rich-text-editor></vaadin-rich-text-editor>
 * ```
 *
 * Vaadin Rich Text Editor focuses on the structure, not the styling of content.
 * Therefore, the semantic HTML5 tags such as `<h1>`, `<strong>` and `<ul>` are used,
 * and CSS usage is limited to most common cases, like horizontal text alignment.
 *
 * ### Styling
 *
 * The following state attributes are available for styling:
 *
 * Attribute    | Description
 * -------------|------------------------------
 * `disabled`   | Set to a disabled text editor
 * `readonly`   | Set to a readonly text editor
 *
 * The following custom CSS properties are available for styling:
 *
 * Custom CSS property                                                |
 * :------------------------------------------------------------------|
 * | `--vaadin-rich-text-editor-background`                           |
 * | `--vaadin-rich-text-editor-content-color`                        |
 * | `--vaadin-rich-text-editor-content-font-size`                    |
 * | `--vaadin-rich-text-editor-content-line-height`                  |
 * | `--vaadin-rich-text-editor-content-padding`                      |
 * | `--vaadin-rich-text-editor-overlay-color-option-border-color`    |
 * | `--vaadin-rich-text-editor-overlay-color-option-border-radius`   |
 * | `--vaadin-rich-text-editor-overlay-color-option-border-width`    |
 * | `--vaadin-rich-text-editor-overlay-color-option-height`          |
 * | `--vaadin-rich-text-editor-overlay-color-option-width`           |
 * | `--vaadin-rich-text-editor-overlay-gap`                          |
 * | `--vaadin-rich-text-editor-overlay-padding`                      |
 * | `--vaadin-rich-text-editor-toolbar-background`                   |
 * | `--vaadin-rich-text-editor-toolbar-button-background`            |
 * | `--vaadin-rich-text-editor-toolbar-button-border-color`          |
 * | `--vaadin-rich-text-editor-toolbar-button-border-radius`         |
 * | `--vaadin-rich-text-editor-toolbar-button-border-width`          |
 * | `--vaadin-rich-text-editor-toolbar-button-padding`               |
 * | `--vaadin-rich-text-editor-toolbar-button-text-color`            |
 * | `--vaadin-rich-text-editor-toolbar-gap`                          |
 * | `--vaadin-rich-text-editor-toolbar-padding`                      |
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @csspart content - The element that holds the editable content.
 * @csspart toolbar - The element that wraps the toolbar groups.
 * @csspart toolbar-group - The group of toolbar controls. It is set on all groups.
 * @csspart toolbar-group-history - The group for history controls.
 * @csspart toolbar-group-emphasis - The group for emphasis controls.
 * @csspart toolbar-group-heading - The group for heading controls.
 * @csspart toolbar-group-style - The group for style controls.
 * @csspart toolbar-group-glyph-transformation - The group for glyph transformation controls.
 * @csspart toolbar-group-list - The group for list controls.
 * @csspart toolbar-group-indent - The group for indentation controls.
 * @csspart toolbar-group-alignment - The group for alignment controls.
 * @csspart toolbar-group-rich-text - The group for rich text controls.
 * @csspart toolbar-group-block - The group for preformatted block controls.
 * @csspart toolbar-group-format - The group for format controls.
 * @csspart toolbar-button - The toolbar button. It is set on all buttons.
 * @csspart toolbar-button-pressed - Set on a toolbar button in the pressed state.
 * @csspart toolbar-button-undo - The "undo" button.
 * @csspart toolbar-button-redo - The "redo" button.
 * @csspart toolbar-button-bold - The "bold" button.
 * @csspart toolbar-button-italic - The "italic" button.
 * @csspart toolbar-button-underline - The "underline" button.
 * @csspart toolbar-button-strike - The "strike-through" button.
 * @csspart toolbar-button-color - The "color" button.
 * @csspart toolbar-button-background - The "background" button.
 * @csspart toolbar-button-h1 - The "heading 1" button.
 * @csspart toolbar-button-h2 - The "heading 2" button.
 * @csspart toolbar-button-h3 - The "heading 3" button.
 * @csspart toolbar-button-subscript - The "subscript" button.
 * @csspart toolbar-button-superscript - The "superscript" button.
 * @csspart toolbar-button-list-ordered - The "ordered list" button.
 * @csspart toolbar-button-list-bullet - The "bullet list" button.
 * @csspart toolbar-button-outdent - The "decrease indentation" button.
 * @csspart toolbar-button-indent - The "increase indentation" button.
 * @csspart toolbar-button-align-left - The "left align" button.
 * @csspart toolbar-button-align-center - The "center align" button.
 * @csspart toolbar-button-align-right - The "right align" button.
 * @csspart toolbar-button-image - The "image" button.
 * @csspart toolbar-button-link - The "link" button.
 * @csspart toolbar-button-blockquote - The "blockquote" button.
 * @csspart toolbar-button-code-block - The "code block" button.
 * @csspart toolbar-button-clean - The "clean formatting" button.
 *
 * @fires {Event} change - Fired when the user commits a value change.
 * @fires {CustomEvent} html-value-changed - Fired when the `htmlValue` property changes.
 * @fires {CustomEvent} value-changed - Fired when the `value` property changes.
 */
declare class RichTextEditor extends RichTextEditorMixin(ElementMixin(ThemableMixin(HTMLElement))) {
  addEventListener<K extends keyof RichTextEditorEventMap>(
    type: K,
    listener: (this: RichTextEditor, ev: RichTextEditorEventMap[K]) => void,
    options?: AddEventListenerOptions | boolean,
  ): void;

  removeEventListener<K extends keyof RichTextEditorEventMap>(
    type: K,
    listener: (this: RichTextEditor, ev: RichTextEditorEventMap[K]) => void,
    options?: EventListenerOptions | boolean,
  ): void;
}

declare global {
  interface HTMLElementTagNameMap {
    'vaadin-rich-text-editor': RichTextEditor;
  }
}

export { RichTextEditor };
