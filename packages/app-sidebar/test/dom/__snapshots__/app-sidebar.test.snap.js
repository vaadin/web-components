/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-app-sidebar host default"] = 
`<vaadin-app-sidebar>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host default */

snapshots["vaadin-app-sidebar host header title"] = 
`<vaadin-app-sidebar has-header="">
  <span slot="title">
    My App
  </span>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host header title */

snapshots["vaadin-app-sidebar host header"] = 
`<vaadin-app-sidebar has-header="">
  <div slot="header">
    Header
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host header */

snapshots["vaadin-app-sidebar host footer"] = 
`<vaadin-app-sidebar has-footer="">
  <div slot="footer">
    Footer
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host footer */

snapshots["vaadin-app-sidebar shadow default"] = 
`<div part="header">
  <slot name="header">
    <div part="brand">
      <slot name="logo">
      </slot>
      <slot name="title">
      </slot>
    </div>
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
  <slot name="header">
    <div part="brand">
      <slot name="logo">
      </slot>
      <slot
        class="sr-only"
        name="title"
      >
      </slot>
    </div>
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
  <slot name="header">
    <div part="brand">
      <slot name="logo">
      </slot>
      <slot name="title">
      </slot>
    </div>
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

