/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-app-sidebar host default"] = 
`<vaadin-app-sidebar rail-mode="icon-only">
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host default */

snapshots["vaadin-app-sidebar host logo"] = 
`<vaadin-app-sidebar
  has-logo=""
  rail-mode="icon-only"
>
  <img slot="logo">
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host logo */

snapshots["vaadin-app-sidebar host header title"] = 
`<vaadin-app-sidebar
  has-title=""
  rail-mode="icon-only"
>
  <span slot="title">
    My App
  </span>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host header title */

snapshots["vaadin-app-sidebar host header content"] = 
`<vaadin-app-sidebar
  has-header=""
  rail-mode="icon-only"
>
  <div slot="header-content">
    Header
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host header content */

snapshots["vaadin-app-sidebar host footer"] = 
`<vaadin-app-sidebar
  has-footer=""
  rail-mode="icon-only"
>
  <div slot="footer">
    Footer
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host footer */

snapshots["vaadin-app-sidebar host rail icon-only"] = 
`<vaadin-app-sidebar
  has-footer=""
  rail=""
  rail-mode="icon-only"
>
  <vaadin-side-nav
    data-app-sidebar-rail="icon-only"
    has-children=""
    mode="icon-only"
    role="navigation"
  >
    <vaadin-side-nav-item
      mode="icon-only"
      role="listitem"
    >
      Item
      <vaadin-tooltip
        aria-hidden="true"
        data-slot-ignore=""
        modeless=""
        position="end"
        slot="tooltip"
      >
        <div
          id="vaadin-tooltip-1"
          role="tooltip"
          slot="overlay"
        >
          Item
        </div>
      </vaadin-tooltip>
    </vaadin-side-nav-item>
    <vaadin-side-nav-button
      mode="icon-only"
      role="listitem"
    >
      Button
      <vaadin-tooltip
        aria-hidden="true"
        data-slot-ignore=""
        modeless=""
        position="end"
        slot="tooltip"
      >
        <div
          id="vaadin-tooltip-2"
          role="tooltip"
          slot="overlay"
        >
          Button
        </div>
      </vaadin-tooltip>
    </vaadin-side-nav-button>
  </vaadin-side-nav>
  <div
    data-app-sidebar-rail="icon-only"
    slot="footer"
  >
    Footer
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host rail icon-only */

snapshots["vaadin-app-sidebar host rail icon-on-top"] = 
`<vaadin-app-sidebar
  has-footer=""
  rail=""
  rail-mode="icon-on-top"
>
  <vaadin-side-nav
    data-app-sidebar-rail="icon-on-top"
    has-children=""
    mode="icon-on-top"
    role="navigation"
  >
    <vaadin-side-nav-item
      mode="icon-on-top"
      role="listitem"
    >
      Item
    </vaadin-side-nav-item>
    <vaadin-side-nav-button
      mode="icon-on-top"
      role="listitem"
    >
      Button
    </vaadin-side-nav-button>
  </vaadin-side-nav>
  <div
    data-app-sidebar-rail="icon-on-top"
    slot="footer"
  >
    Footer
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host rail icon-on-top */

snapshots["vaadin-app-sidebar host rail disabled"] = 
`<vaadin-app-sidebar
  has-footer=""
  rail-mode="icon-only"
>
  <vaadin-side-nav
    has-children=""
    role="navigation"
  >
    <vaadin-side-nav-item role="listitem">
      Item
    </vaadin-side-nav-item>
    <vaadin-side-nav-button role="listitem">
      Button
    </vaadin-side-nav-button>
  </vaadin-side-nav>
  <div slot="footer">
    Footer
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host rail disabled */

snapshots["vaadin-app-sidebar shadow default"] = 
`<div part="header">
  <div part="brand">
    <slot name="logo">
    </slot>
    <slot name="title">
    </slot>
  </div>
  <slot name="header-content">
  </slot>
</div>
<div
  id="content"
  part="content"
>
  <slot>
  </slot>
</div>
<div part="footer">
  <slot name="footer">
  </slot>
</div>
`;
/* end snapshot vaadin-app-sidebar shadow default */

snapshots["vaadin-app-sidebar shadow rail icon-only"] = 
`<div part="header">
  <div part="brand">
    <slot name="logo">
    </slot>
    <slot
      class="sr-only"
      name="title"
    >
    </slot>
  </div>
  <slot name="header-content">
  </slot>
</div>
<div
  id="content"
  part="content"
>
  <slot>
  </slot>
</div>
<div part="footer">
  <slot name="footer">
  </slot>
</div>
`;
/* end snapshot vaadin-app-sidebar shadow rail icon-only */

snapshots["vaadin-app-sidebar shadow rail icon-on-top"] = 
`<div part="header">
  <div part="brand">
    <slot name="logo">
    </slot>
    <slot name="title">
    </slot>
  </div>
  <slot name="header-content">
  </slot>
</div>
<div
  id="content"
  part="content"
>
  <slot>
  </slot>
</div>
<div part="footer">
  <slot name="footer">
  </slot>
</div>
`;
/* end snapshot vaadin-app-sidebar shadow rail icon-on-top */

