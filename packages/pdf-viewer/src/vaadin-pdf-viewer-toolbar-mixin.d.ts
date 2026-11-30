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
import type { Constructor } from '@open-wc/dedupe-mixin';
import type { TemplateResult } from 'lit';

/**
 * A mixin that adds the header and the toolbar with the sidebar button, the
 * page navigation, the zoom and the download button.
 */
export declare function PdfViewerToolbarMixin<T extends Constructor<HTMLElement>>(
  base: T,
): Constructor<PdfViewerToolbarMixinClass> & T;

export declare class PdfViewerToolbarMixinClass {
  /**
   * Whether the header above the toolbar is hidden. The header shows
   * `headerTitle`, or else the name of the document. With
   * `toolbarCollapsible`, it also hides and shows the toolbar when clicked.
   *
   * @attr {boolean} header-hidden
   */
  headerHidden: boolean;

  /**
   * The title shown in the header, see `headerHidden`. When not set,
   * the header shows `fileName`, else the PDF file name from the
   * `Content-Disposition` header of the response, else the PDF file name
   * at the end of the path of `src`, else the `document` text of `i18n`.
   *
   * @attr {string} header-title
   */
  headerTitle: string | null | undefined;

  /**
   * Whether the toolbar is hidden. By default, only the application shows
   * and hides the toolbar, and the viewer does not offer the controls to
   * the user while it is hidden: they are not rendered, and the content of
   * the `toolbar-actions` slot is hidden. To let the user show and hide the
   * toolbar, set `toolbarCollapsible`.
   *
   * The `download()` method, the `zoom` and `sidebarOpened` properties
   * and the keyboard shortcuts work also while the toolbar is hidden.
   *
   * @attr {boolean} toolbar-hidden
   */
  toolbarHidden: boolean;

  /**
   * Whether the user can hide and show the toolbar by clicking the header,
   * which changes `toolbarHidden`. By default, the header only shows the
   * title.
   *
   * @attr {boolean} toolbar-collapsible
   */
  toolbarCollapsible: boolean;

  /**
   * Whether the button that downloads the document is hidden from the
   * toolbar. The `download()` method works also while it is hidden.
   *
   * @attr {boolean} download-button-hidden
   */
  downloadButtonHidden: boolean;

  /**
   * Returns the template of the header and the toolbar.
   */
  protected _renderToolbar(): TemplateResult;

  /**
   * Returns the template of the previous page button in the `toolbar-previous-page` slot.
   */
  protected _renderPreviousPageButton(): TemplateResult;

  /**
   * Returns the template of the next page button in the `toolbar-next-page` slot.
   */
  protected _renderNextPageButton(): TemplateResult;

  /**
   * Returns the template of the page field in the `toolbar-page` slot.
   */
  protected _renderPageField(): TemplateResult;

  /**
   * Returns the template of the zoom out button in the `toolbar-zoom-out` slot.
   */
  protected _renderZoomOutButton(): TemplateResult;

  /**
   * Returns the template of the zoom select in the `toolbar-zoom` slot.
   */
  protected _renderZoomSelect(): TemplateResult;

  /**
   * Returns the template of the zoom in button in the `toolbar-zoom-in` slot.
   */
  protected _renderZoomInButton(): TemplateResult;

  /**
   * Returns the template of the download button in the `toolbar-download` slot.
   */
  protected _renderDownloadButton(): TemplateResult;
}
