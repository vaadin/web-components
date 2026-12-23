/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-side-nav-button host default"] = 
`<vaadin-side-nav-button
  has-prefix=""
  has-suffix=""
  role="listitem"
>
  <span slot="prefix">
    P
  </span>
  Button
  <span slot="suffix">
    2
  </span>
</vaadin-side-nav-button>
`;
/* end snapshot vaadin-side-nav-button host default */

snapshots["vaadin-side-nav-button host disabled"] = 
`<vaadin-side-nav-button
  aria-disabled="true"
  disabled=""
  has-prefix=""
  has-suffix=""
  role="listitem"
>
  <span slot="prefix">
    P
  </span>
  Button
  <span slot="suffix">
    2
  </span>
</vaadin-side-nav-button>
`;
/* end snapshot vaadin-side-nav-button host disabled */

snapshots["vaadin-side-nav-button shadow default"] = 
`<div
  id="content"
  part="content"
>
  <button
    id="button"
    part="button"
    tabindex="0"
    type="button"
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
  </button>
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-button shadow default */

snapshots["vaadin-side-nav-button shadow disabled"] = 
`<div
  id="content"
  part="content"
>
  <button
    disabled=""
    id="button"
    part="button"
    tabindex="0"
    type="button"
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
  </button>
</div>
<slot name="tooltip">
</slot>
`;
/* end snapshot vaadin-side-nav-button shadow disabled */

