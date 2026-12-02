/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-side-nav-item item default"] = 
`<vaadin-side-nav-item
  has-children=""
  has-prefix=""
  has-suffix=""
  role="listitem"
>
  <vaadin-icon
    icon="vaadin:chart"
    slot="prefix"
  >
  </vaadin-icon>
  Item
  <span slot="suffix">
    2
  </span>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 2
  </vaadin-side-nav-item>
</vaadin-side-nav-item>
`;
/* end snapshot vaadin-side-nav-item item default */

snapshots["vaadin-side-nav-item item expanded"] = 
`<vaadin-side-nav-item
  expanded=""
  has-children=""
  has-prefix=""
  has-suffix=""
  role="listitem"
>
  <vaadin-icon
    icon="vaadin:chart"
    slot="prefix"
  >
  </vaadin-icon>
  Item
  <span slot="suffix">
    2
  </span>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 2
  </vaadin-side-nav-item>
</vaadin-side-nav-item>
`;
/* end snapshot vaadin-side-nav-item item expanded */

snapshots["vaadin-side-nav-item item disabled"] = 
`<vaadin-side-nav-item
  aria-disabled="true"
  disabled=""
  has-children=""
  has-prefix=""
  has-suffix=""
  role="listitem"
>
  <vaadin-icon
    icon="vaadin:chart"
    slot="prefix"
  >
  </vaadin-icon>
  Item
  <span slot="suffix">
    2
  </span>
  <vaadin-side-nav-item
    aria-disabled="true"
    disabled=""
    role="listitem"
    slot="children"
  >
    Child item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item
    aria-disabled="true"
    disabled=""
    role="listitem"
    slot="children"
  >
    Child item 2
  </vaadin-side-nav-item>
</vaadin-side-nav-item>
`;
/* end snapshot vaadin-side-nav-item item disabled */

snapshots["vaadin-side-nav-item item current"] = 
`<vaadin-side-nav-item
  current=""
  expanded=""
  has-children=""
  has-prefix=""
  has-suffix=""
  role="listitem"
>
  <vaadin-icon
    icon="vaadin:chart"
    slot="prefix"
  >
  </vaadin-icon>
  Item
  <span slot="suffix">
    2
  </span>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 2
  </vaadin-side-nav-item>
</vaadin-side-nav-item>
`;
/* end snapshot vaadin-side-nav-item item current */

snapshots["vaadin-side-nav-item item path"] = 
`<vaadin-side-nav-item
  has-children=""
  has-prefix=""
  has-suffix=""
  role="listitem"
>
  <vaadin-icon
    icon="vaadin:chart"
    slot="prefix"
  >
  </vaadin-icon>
  Item
  <span slot="suffix">
    2
  </span>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 1
  </vaadin-side-nav-item>
  <vaadin-side-nav-item
    role="listitem"
    slot="children"
  >
    Child item 2
  </vaadin-side-nav-item>
</vaadin-side-nav-item>
`;
/* end snapshot vaadin-side-nav-item item path */

snapshots["vaadin-side-nav-item shadow default"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="false"
    id="link"
    part="link"
    tabindex="-1"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<ul
  aria-hidden="true"
  hidden=""
  id="children"
  part="children"
  role="list"
>
  <slot name="children">
  </slot>
</ul>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow default */

snapshots["vaadin-side-nav-item shadow expanded"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="false"
    id="link"
    part="link"
    tabindex="-1"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="true"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<ul
  aria-hidden="false"
  id="children"
  part="children"
  role="list"
>
  <slot name="children">
  </slot>
</ul>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow expanded */

snapshots["vaadin-side-nav-item shadow compact"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="false"
    id="link"
    part="link"
    tabindex="-1"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="vaadin-popover-24"
    aria-expanded="false"
    aria-haspopup="dialog"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<vaadin-popover
  aria-labelledby="link"
  exportparts="overlay, content: overlay-content"
  id="vaadin-popover-24"
  modeless=""
  position="end-top"
  role="dialog"
  tabindex="0"
>
  <div part="popover-label">
    Item
  </div>
  <ul
    id="children"
    part="children"
    role="list"
  >
    <slot name="children">
    </slot>
  </ul>
</vaadin-popover>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow compact */

snapshots["vaadin-side-nav-item shadow compact path"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="false"
    id="link"
    part="link"
    tabindex="-1"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="vaadin-popover-29"
    aria-expanded="false"
    aria-haspopup="dialog"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<vaadin-popover
  aria-labelledby="link"
  exportparts="overlay, content: overlay-content"
  id="vaadin-popover-29"
  modeless=""
  position="end-top"
  role="dialog"
  tabindex="0"
>
  <a
    aria-current="false"
    href="path"
    part="popover-link"
  >
    Item
  </a>
  <ul
    id="children"
    part="children"
    role="list"
  >
    <slot name="children">
    </slot>
  </ul>
</vaadin-popover>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow compact path */

snapshots["vaadin-side-nav-item shadow current"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="page"
    href=""
    id="link"
    part="link"
    tabindex="0"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="true"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<ul
  aria-hidden="false"
  id="children"
  part="children"
  role="list"
>
  <slot name="children">
  </slot>
</ul>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow current */

snapshots["vaadin-side-nav-item shadow path"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="false"
    href="path"
    id="link"
    part="link"
    tabindex="0"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<ul
  aria-hidden="true"
  hidden=""
  id="children"
  part="children"
  role="list"
>
  <slot name="children">
  </slot>
</ul>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow path */

snapshots["vaadin-side-nav-item shadow null path"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="false"
    id="link"
    part="link"
    tabindex="-1"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<ul
  aria-hidden="true"
  hidden=""
  id="children"
  part="children"
  role="list"
>
  <slot name="children">
  </slot>
</ul>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow null path */

snapshots["vaadin-side-nav-item shadow i18n"] = 
`<div
  id="content"
  part="content"
>
  <a
    aria-current="false"
    id="link"
    part="link"
    tabindex="-1"
  >
    <slot name="prefix">
    </slot>
    <slot>
    </slot>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    part="toggle-button"
  >
  </button>
</div>
<ul
  aria-hidden="true"
  hidden=""
  id="children"
  part="children"
  role="list"
>
  <slot name="children">
  </slot>
</ul>
<div
  hidden=""
  id="i18n"
>
  Toggle children
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow i18n */

