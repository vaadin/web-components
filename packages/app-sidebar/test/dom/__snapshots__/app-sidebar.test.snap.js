/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-app-sidebar host default"] = 
`<vaadin-app-sidebar style="scroll-padding-block: 0px;">
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host default */

snapshots["vaadin-app-sidebar host header"] = 
`<vaadin-app-sidebar
  has-header=""
  style="scroll-padding-block: 0px;"
>
  <div slot="header">
    Header
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host header */

snapshots["vaadin-app-sidebar host footer"] = 
`<vaadin-app-sidebar
  has-footer=""
  style="scroll-padding-block: 0px;"
>
  <div slot="footer">
    Footer
  </div>
</vaadin-app-sidebar>
`;
/* end snapshot vaadin-app-sidebar host footer */

snapshots["vaadin-app-sidebar shadow default"] = 
`<div
  id="header"
  part="header"
>
  <slot name="header">
  </slot>
</div>
<div
  id="content"
  part="content"
>
  <slot>
  </slot>
</div>
<div
  id="footer"
  part="footer"
>
  <slot name="footer">
  </slot>
</div>
`;
/* end snapshot vaadin-app-sidebar shadow default */

