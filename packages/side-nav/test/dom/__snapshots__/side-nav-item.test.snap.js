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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    id="toggle"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="true"
    aria-labelledby="link i18n"
    id="toggle"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="true"
    aria-labelledby="link i18n"
    id="toggle"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    id="toggle"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    id="toggle"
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

snapshots["vaadin-side-nav-item shadow icon-only"] = 
`<vaadin-popover
  aria-labelledby="link"
  exportparts="overlay, content: overlay-content"
  for="toggle"
  id="vaadin-popover-0"
  modeless=""
  position="end-top"
  role="dialog"
  tabindex="0"
>
  <a
    aria-current="false"
    part="popover-label"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="vaadin-popover-0"
    aria-expanded="false"
    aria-haspopup="dialog"
    aria-labelledby="link"
    id="toggle"
    part="toggle-button"
  >
  </button>
</div>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow icon-only */

snapshots["vaadin-side-nav-item shadow icon-only path"] = 
`<vaadin-popover
  aria-labelledby="link"
  exportparts="overlay, content: overlay-content"
  for="toggle"
  id="vaadin-popover-0"
  modeless=""
  position="end-top"
  role="dialog"
  tabindex="0"
>
  <a
    aria-current="false"
    href="path"
    part="popover-label"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="vaadin-popover-0"
    aria-expanded="false"
    aria-haspopup="dialog"
    aria-labelledby="link"
    id="toggle"
    part="toggle-button"
  >
  </button>
</div>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow icon-only path */

snapshots["vaadin-side-nav-item shadow icon-only current"] = 
`<vaadin-popover
  aria-labelledby="link"
  exportparts="overlay, content: overlay-content"
  for="toggle"
  id="vaadin-popover-0"
  modeless=""
  position="end-top"
  role="dialog"
  tabindex="0"
>
  <a
    aria-current="page"
    href=""
    part="popover-label"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="vaadin-popover-0"
    aria-current="true"
    aria-expanded="false"
    aria-haspopup="dialog"
    aria-labelledby="link"
    id="toggle"
    part="toggle-button"
  >
  </button>
</div>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow icon-only current */

snapshots["vaadin-side-nav-item shadow icon-only has-current-child"] = 
`<vaadin-popover
  aria-labelledby="link"
  exportparts="overlay, content: overlay-content"
  for="toggle"
  id="vaadin-popover-0"
  modeless=""
  position="end-top"
  role="dialog"
  tabindex="0"
>
  <a
    aria-current="false"
    part="popover-label"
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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="vaadin-popover-0"
    aria-current="true"
    aria-expanded="false"
    aria-haspopup="dialog"
    aria-labelledby="link"
    id="toggle"
    part="toggle-button"
  >
  </button>
</div>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow icon-only has-current-child */

snapshots["vaadin-side-nav-item shadow icon-only router-ignore"] = 
`<vaadin-popover
  aria-labelledby="link"
  exportparts="overlay, content: overlay-content"
  for="toggle"
  id="vaadin-popover-0"
  modeless=""
  position="end-top"
  role="dialog"
  tabindex="0"
>
  <a
    aria-current="false"
    href="path"
    part="popover-label"
    router-ignore=""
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
  id="content"
  part="content"
>
  <a
    aria-current="false"
    id="link"
    part="link"
    router-ignore=""
    tabindex="-1"
  >
    <slot name="prefix">
    </slot>
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="vaadin-popover-0"
    aria-expanded="false"
    aria-haspopup="dialog"
    aria-labelledby="link"
    id="toggle"
    part="toggle-button"
  >
  </button>
</div>
<div
  hidden=""
  id="i18n"
>
  Toggle child items
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-item shadow icon-only router-ignore */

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
    <span part="label">
      <slot>
      </slot>
    </span>
    <div class="sr-only">
    </div>
    <slot name="suffix">
    </slot>
  </a>
  <button
    aria-controls="children"
    aria-expanded="false"
    aria-labelledby="link i18n"
    id="toggle"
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

