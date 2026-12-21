/**
 * @license
 * Copyright (c) 2000 - 2026 Vaadin Ltd.
 * This program is available under Apache License Version 2.0, available at https://vaadin.com/license/
 */
import { css, html, LitElement } from 'lit';
import { defineCustomElement } from '@vaadin/component-base/src/define.js';
import { ElementMixin } from '@vaadin/component-base/src/element-mixin.js';
import { PolylitMixin } from '@vaadin/component-base/src/polylit-mixin.js';
import { SlotStylesMixin } from '@vaadin/component-base/src/slot-styles-mixin.js';
import { ThemableMixin } from '@vaadin/vaadin-themable-mixin/vaadin-themable-mixin.js';
import { renderMarkdownToElement } from './markdown-helpers.js';
import { markdownSlotStyles } from './styles/vaadin-markdown-base-styles.js';

/**
 * `<vaadin-markdown>` is a web component for rendering Markdown content.
 * It takes Markdown source as input and renders the corresponding HTML.
 *
 * HTML in the Markdown source is filtered with the default DOMPurify
 * configuration. Custom elements, including Vaadin components, are not
 * rendered, only their text content is kept.
 *
 * ### Styling
 *
 * The component does not have specific shadow DOM parts for styling the rendered Markdown content itself,
 * as the content is rendered directly into the component's light DOM via a slot.
 * You can style the rendered HTML elements using standard CSS selectors targeting the `vaadin-markdown` element.
 *
 * See [Styling Components](https://vaadin.com/docs/latest/styling/styling-components) documentation.
 *
 * @attr {string} theme - The theme variants to apply to the component.
 * @customElement vaadin-markdown
 * @extends HTMLElement
 */
class Markdown extends SlotStylesMixin(ElementMixin(ThemableMixin(PolylitMixin(LitElement)))) {
  static get is() {
    return 'vaadin-markdown';
  }

  static get styles() {
    return css`
      :host {
        display: block;
      }

      :host([hidden]) {
        display: none !important;
      }
    `;
  }

  /** @protected */
  get slotStyles() {
    return [markdownSlotStyles];
  }

  static get properties() {
    return {
      /**
       * The Markdown content.
       */
      content: {
        type: String,
        sync: true,
      },

      /**
       * When set to `true`, single line breaks ("soft breaks") within a
       * paragraph are converted into `<br>` elements, the same way chat and
       * message-style Markdown behaves.
       *
       * By default, following the original Markdown specification, single line
       * breaks are ignored (collapsed into a space) and a blank line is
       * required to start a new paragraph.
       *
       * @attr {boolean} line-breaks
       */
      lineBreaks: {
        type: Boolean,
        value: false,
        sync: true,
      },
    };
  }

  /** @protected */
  render() {
    return html`<slot></slot>`;
  }

  /**
   * @protected
   * @override
   */
  updated(props) {
    super.updated(props);

    if (props.has('content') || props.has('lineBreaks')) {
      renderMarkdownToElement(this, this.content, { lineBreaks: this.lineBreaks });
    }
  }
}

defineCustomElement(Markdown);

export { Markdown };
