/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-side-nav host default"] = 
`<vaadin-side-nav
  aria-labelledby="side-nav-label-0"
  has-children=""
  role="navigation"
>
  <span
    id="side-nav-label-0"
    slot="label"
  >
    Main menu
  </span>
  <vaadin-side-nav-item role="listitem">
    Item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item role="listitem">
    Item 2
  </vaadin-side-nav-item>
</vaadin-side-nav>
`;
/* end snapshot vaadin-side-nav host default */

snapshots["vaadin-side-nav host collapsible"] = 
`<vaadin-side-nav
  aria-labelledby="side-nav-label-0"
  collapsible=""
  has-children=""
  role="navigation"
>
  <span
    id="side-nav-label-0"
    slot="label"
  >
    Main menu
  </span>
  <vaadin-side-nav-item role="listitem">
    Item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item role="listitem">
    Item 2
  </vaadin-side-nav-item>
</vaadin-side-nav>
`;
/* end snapshot vaadin-side-nav host collapsible */

snapshots["vaadin-side-nav host collapsed"] = 
`<vaadin-side-nav
  aria-labelledby="side-nav-label-0"
  collapsed=""
  collapsible=""
  has-children=""
  role="navigation"
>
  <span
    id="side-nav-label-0"
    slot="label"
  >
    Main menu
  </span>
  <vaadin-side-nav-item role="listitem">
    Item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item role="listitem">
    Item 2
  </vaadin-side-nav-item>
</vaadin-side-nav>
`;
/* end snapshot vaadin-side-nav host collapsed */

snapshots["vaadin-side-nav host icon-only"] = 
`<vaadin-side-nav
  aria-labelledby="side-nav-label-0"
  collapsible=""
  has-children=""
  mode="icon-only"
  role="navigation"
>
  <span
    id="side-nav-label-0"
    slot="label"
  >
    Main menu
  </span>
  <vaadin-side-nav-item
    mode="icon-only"
    role="listitem"
  >
    Item 1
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
        Item 1
      </div>
    </vaadin-tooltip>
  </vaadin-side-nav-item>
  <vaadin-side-nav-item
    mode="icon-only"
    role="listitem"
  >
    Item 2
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
        Item 2
      </div>
    </vaadin-tooltip>
  </vaadin-side-nav-item>
</vaadin-side-nav>
`;
/* end snapshot vaadin-side-nav host icon-only */

snapshots["vaadin-side-nav host icon-on-top"] = 
`<vaadin-side-nav
  aria-labelledby="side-nav-label-0"
  collapsible=""
  has-children=""
  mode="icon-on-top"
  role="navigation"
>
  <span
    id="side-nav-label-0"
    slot="label"
  >
    Main menu
  </span>
  <vaadin-side-nav-item
    mode="icon-on-top"
    role="listitem"
  >
    Item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item
    mode="icon-on-top"
    role="listitem"
  >
    Item 2
  </vaadin-side-nav-item>
</vaadin-side-nav>
`;
/* end snapshot vaadin-side-nav host icon-on-top */

snapshots["vaadin-side-nav shadow default"] = 
`<div part="label">
  <slot name="label">
  </slot>
</div>
<ul
  aria-hidden="false"
  id="children"
  part="children"
  role="list"
>
  <slot>
  </slot>
</ul>
`;
/* end snapshot vaadin-side-nav shadow default */

snapshots["vaadin-side-nav shadow collapsible"] = 
`<button
  aria-controls="children"
  aria-expanded="true"
  part="label"
>
  <slot name="label">
  </slot>
  <span
    aria-hidden="true"
    part="toggle-button"
  >
  </span>
</button>
<ul
  aria-hidden="false"
  id="children"
  part="children"
  role="list"
>
  <slot>
  </slot>
</ul>
`;
/* end snapshot vaadin-side-nav shadow collapsible */

snapshots["vaadin-side-nav shadow collapsed"] = 
`<button
  aria-controls="children"
  aria-expanded="false"
  part="label"
>
  <slot name="label">
  </slot>
  <span
    aria-hidden="true"
    part="toggle-button"
  >
  </span>
</button>
<ul
  aria-hidden="true"
  hidden=""
  id="children"
  part="children"
  role="list"
>
  <slot>
  </slot>
</ul>
`;
/* end snapshot vaadin-side-nav shadow collapsed */

snapshots["vaadin-side-nav shadow icon-only"] = 
`<button
  aria-controls="children"
  aria-expanded="true"
  part="label"
>
  <slot
    class="sr-only"
    name="label"
  >
  </slot>
  <span
    aria-hidden="true"
    part="toggle-button"
  >
  </span>
</button>
<ul
  aria-hidden="false"
  id="children"
  part="children"
  role="list"
>
  <slot>
  </slot>
</ul>
`;
/* end snapshot vaadin-side-nav shadow icon-only */

snapshots["vaadin-side-nav shadow icon-on-top"] = 
`<button
  aria-controls="children"
  aria-expanded="true"
  part="label"
>
  <slot
    class="sr-only"
    name="label"
  >
  </slot>
  <span
    aria-hidden="true"
    part="toggle-button"
  >
  </span>
</button>
<ul
  aria-hidden="false"
  id="children"
  part="children"
  role="list"
>
  <slot>
  </slot>
</ul>
`;
/* end snapshot vaadin-side-nav shadow icon-on-top */

