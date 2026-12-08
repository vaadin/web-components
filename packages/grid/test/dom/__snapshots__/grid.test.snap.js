/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-grid basic host default"] = 
`<vaadin-grid style="">
  <vaadin-grid-column path="name.first">
  </vaadin-grid-column>
  <vaadin-grid-column path="name.last">
  </vaadin-grid-column>
  <vaadin-grid-cell-content slot="vaadin-grid-header-cell-content-0-0">
    First
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-header-cell-content-0-1">
    Last
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-footer-cell-content-0-0">
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-footer-cell-content-0-1">
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-sizer-cell-content-0">
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-sizer-cell-content-1">
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-body-cell-content-2-0">
    Laura
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-body-cell-content-2-1">
    Arnaud
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-body-cell-content-3-0">
    Fabien
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-body-cell-content-3-1">
    Le gall
  </vaadin-grid-cell-content>
</vaadin-grid>
`;
/* end snapshot vaadin-grid basic host default */

snapshots["vaadin-grid basic shadow default"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell"
          first-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
        <th
          class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-1">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell"
          first-column=""
          part="cell body-cell first-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-2-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell"
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-2-1">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell"
          first-column=""
          part="cell body-cell first-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell"
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell"
          first-column=""
          part="cell footer-cell first-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
        <td
          class="cell footer-cell last-column-cell"
          last-column=""
          part="cell footer-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-1">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid basic shadow default */

snapshots["vaadin-grid basic shadow selected"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell"
          first-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
        <th
          class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-1">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="true"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row selected-row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row selected-row"
        role="row"
        selected=""
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="true"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell selected-row-cell"
          first-column=""
          part="cell body-cell first-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell selected-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-2-0">
          </slot>
        </td>
        <td
          aria-selected="true"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell selected-row-cell"
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell selected-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-2-1">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell"
          first-column=""
          part="cell body-cell first-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell"
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell"
          first-column=""
          part="cell footer-cell first-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
        <td
          class="cell footer-cell last-column-cell"
          last-column=""
          part="cell footer-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-1">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid basic shadow selected */

snapshots["vaadin-grid basic shadow details opened"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell"
          first-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
        <th
          class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-1">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell"
          first-column=""
          part="cell body-cell first-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-2-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell"
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-2-1">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell"
          first-column=""
          part="cell body-cell first-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell"
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell"
          first-column=""
          part="cell footer-cell first-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
        <td
          class="cell footer-cell last-column-cell"
          last-column=""
          part="cell footer-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-1">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid basic shadow details opened */

snapshots["vaadin-grid basic shadow hidden column"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell first-column-cell"
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-0-1">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-2-1">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-column-cell last-row-cell odd-row-cell"
          first-column=""
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell last-column-cell first-column-cell"
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-1">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid basic shadow hidden column */

snapshots["vaadin-grid basic shadow hidden column selected"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell first-column-cell"
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-0-1">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="true"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row selected-row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row selected-row"
        role="row"
        selected=""
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="true"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell last-column-cell selected-row-cell"
          first-column=""
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell selected-row-cell first-column-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-2-1">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-column-cell last-row-cell odd-row-cell"
          first-column=""
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell last-column-cell first-column-cell"
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-1">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid basic shadow hidden column selected */

snapshots["vaadin-grid basic shadow with footer"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="4"
    has-footer=""
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell"
          first-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
        <th
          class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-1">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 72px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell"
          first-column=""
          part="cell body-cell first-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-2-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell"
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-2-1">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell"
          first-column=""
          part="cell body-cell first-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell"
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="4"
        class="first-footer-row footer-row last-footer-row row"
        part="row footer-row first-footer-row last-footer-row"
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell first-footer-row-cell footer-cell last-footer-row-cell"
          first-column=""
          part="cell footer-cell first-column-cell first-footer-row-cell last-footer-row-cell"
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
        <td
          class="cell first-footer-row-cell footer-cell last-column-cell last-footer-row-cell"
          last-column=""
          part="cell footer-cell last-column-cell first-footer-row-cell last-footer-row-cell"
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-1">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid basic shadow with footer */

snapshots["vaadin-grid column groups default"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="4"
    has-footer=""
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-2">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          aria-colspan="2"
          class="cell first-column-cell header-cell last-column-cell"
          colspan="2"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:calc(100px + 100px);flex-grow:2;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
      </tr>
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell"
          first-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-1-1">
          </slot>
        </th>
        <th
          class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-1-2">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 72px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell"
          first-column=""
          part="cell body-cell first-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell"
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-2">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell"
          first-column=""
          part="cell body-cell first-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-4-1">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell"
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-4-2">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="4"
        class="first-footer-row footer-row last-footer-row row"
        part="row footer-row first-footer-row last-footer-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell first-footer-row-cell footer-cell last-footer-row-cell"
          first-column=""
          part="cell footer-cell first-footer-row-cell last-footer-row-cell first-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-footer-cell-content-1-1">
          </slot>
        </td>
        <td
          class="cell first-footer-row-cell footer-cell last-column-cell last-footer-row-cell"
          last-column=""
          part="cell footer-cell first-footer-row-cell last-footer-row-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-1-2">
          </slot>
        </td>
      </tr>
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          aria-colspan="2"
          class="cell first-column-cell footer-cell last-column-cell"
          colspan="2"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:calc(100px + 100px);flex-grow:2;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid column groups default */

snapshots["vaadin-grid column groups with header"] = 
`<thead
  id="header"
  role="rowgroup"
  style="transform: translate(0px, 0px);"
>
  <tr
    aria-rowindex="1"
    class="first-header-row header-row row"
    part="row header-row first-header-row"
    role="row"
    tabindex="-1"
  >
    <th
      aria-colspan="2"
      class="cell first-column-cell first-header-row-cell header-cell last-column-cell"
      colspan="2"
      first-column=""
      last-column=""
      part="cell header-cell first-column-cell last-column-cell first-header-row-cell"
      role="columnheader"
      style="width:calc(100px + 100px);flex-grow:2;"
      tabindex="-1"
    >
      <slot name="vaadin-grid-header-cell-content-0-0">
      </slot>
    </th>
  </tr>
  <tr
    aria-rowindex="2"
    class="header-row last-header-row row"
    part="row header-row last-header-row"
    role="row"
    style="--_grid-horizontal-scroll-position: 0px;"
    tabindex="-1"
  >
    <th
      class="cell first-column-cell header-cell last-header-row-cell"
      first-column=""
      part="cell header-cell last-header-row-cell first-column-cell"
      role="columnheader"
      style="width:100px;flex-grow:1;"
      tabindex="0"
    >
      <slot name="vaadin-grid-header-cell-content-1-1">
      </slot>
    </th>
    <th
      class="cell header-cell last-column-cell last-header-row-cell"
      last-column=""
      part="cell header-cell last-header-row-cell last-column-cell"
      role="columnheader"
      style="width:100px;flex-grow:1;"
      tabindex="-1"
    >
      <slot name="vaadin-grid-header-cell-content-1-2">
      </slot>
    </th>
  </tr>
</thead>
`;
/* end snapshot vaadin-grid column groups with header */

snapshots["vaadin-grid column groups with footer"] = 
`<tfoot
  id="footer"
  role="rowgroup"
  style="transform: translate(0px, 0px);"
>
  <tr
    aria-rowindex="4"
    class="first-footer-row footer-row row"
    part="row footer-row first-footer-row"
    role="row"
    style="--_grid-horizontal-scroll-position: 0px;"
    tabindex="-1"
  >
    <td
      class="cell first-column-cell first-footer-row-cell footer-cell"
      first-column=""
      part="cell footer-cell first-footer-row-cell first-column-cell"
      role="gridcell"
      style="width:100px;flex-grow:1;"
      tabindex="0"
    >
      <slot name="vaadin-grid-footer-cell-content-1-1">
      </slot>
    </td>
    <td
      class="cell first-footer-row-cell footer-cell last-column-cell"
      last-column=""
      part="cell footer-cell first-footer-row-cell last-column-cell"
      role="gridcell"
      style="width:100px;flex-grow:1;"
      tabindex="-1"
    >
      <slot name="vaadin-grid-footer-cell-content-1-2">
      </slot>
    </td>
  </tr>
  <tr
    aria-rowindex="5"
    class="footer-row last-footer-row row"
    part="row footer-row last-footer-row"
    role="row"
    tabindex="-1"
  >
    <td
      aria-colspan="2"
      class="cell first-column-cell footer-cell last-column-cell last-footer-row-cell"
      colspan="2"
      first-column=""
      last-column=""
      part="cell footer-cell first-column-cell last-column-cell last-footer-row-cell"
      role="gridcell"
      style="width:calc(100px + 100px);flex-grow:2;"
      tabindex="-1"
    >
      <slot name="vaadin-grid-footer-cell-content-0-0">
      </slot>
    </td>
  </tr>
</tfoot>
`;
/* end snapshot vaadin-grid column groups with footer */

snapshots["vaadin-grid hidden column group with group header"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="2"
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell header-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
      </tr>
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell header-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-1-0">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="1"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-column-cell last-row-cell odd-row-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-4-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-1-0">
          </slot>
        </td>
      </tr>
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid hidden column group with group header */

snapshots["vaadin-grid hidden column group with group and column header"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell header-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
      </tr>
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row"
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell first-header-row-cell last-header-row-cell"
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-1-0">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-column-cell last-row-cell odd-row-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-4-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-1-0">
          </slot>
        </td>
      </tr>
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid hidden column group with group and column header */

snapshots["vaadin-grid hidden column group with group footer"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="2"
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell header-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
      </tr>
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell header-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-1-0">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="1"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-column-cell last-row-cell odd-row-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-4-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-1-0">
          </slot>
        </td>
      </tr>
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid hidden column group with group footer */

snapshots["vaadin-grid column reordering reordered"] = 
`<table
  aria-colcount="2"
  aria-multiselectable="true"
  aria-rowcount="3"
  has-header=""
  id="table"
  role="treegrid"
  tabindex="0"
>
  <caption
    id="sizer"
    part="row"
  >
    <td
      class="body-cell cell reorder--cell"
      part="cell body-cell reorder--cell"
      reorder-status=""
      role="gridcell"
      style="width: 100px; flex-grow: 1;"
    >
      <slot name="vaadin-grid-sizer-cell-content-1">
      </slot>
    </td>
    <td
      class="body-cell cell reorder--cell"
      part="cell body-cell reorder--cell"
      reorder-status=""
      role="gridcell"
      style="width: 100px; flex-grow: 1;"
    >
      <slot name="vaadin-grid-sizer-cell-content-0">
      </slot>
    </td>
  </caption>
  <thead
    id="header"
    role="rowgroup"
    style="transform: translate(0px, 0px);"
  >
    <tr
      aria-rowindex="1"
      class="first-header-row header-row last-header-row row"
      part="row header-row first-header-row last-header-row "
      role="row"
      style="--_grid-horizontal-scroll-position: 0px;"
      tabindex="-1"
    >
      <th
        class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell reorder--cell"
        first-column=""
        part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell reorder--cell"
        reorder-status=""
        role="columnheader"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-header-cell-content-0-1">
        </slot>
      </th>
      <th
        class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell reorder--cell"
        last-column=""
        part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell reorder--cell"
        reorder-status=""
        role="columnheader"
        style="width:100px;flex-grow:1;"
        tabindex="0"
      >
        <slot name="vaadin-grid-header-cell-content-0-0">
        </slot>
      </th>
    </tr>
  </thead>
  <tbody
    id="items"
    role="rowgroup"
    style="transform: translate(0px, 0px); height: 71px;"
  >
    <tr
      aria-rowindex="2"
      aria-selected="false"
      class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
      drag-disabled=""
      drop-disabled=""
      even=""
      first=""
      part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
      role="row"
      style="position: absolute; transform: translateY(0px);"
      tabindex="-1"
    >
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell reorder--cell"
        first-column=""
        part="cell body-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-2-1">
        </slot>
      </td>
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell reorder--cell"
        last-column=""
        part="cell body-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="0"
      >
        <slot name="vaadin-grid-body-cell-content-2-0">
        </slot>
      </td>
    </tr>
    <tr
      aria-rowindex="3"
      aria-selected="false"
      class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
      drag-disabled=""
      drop-disabled=""
      last=""
      odd=""
      part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
      role="row"
      style="position: absolute; transform: translateY(36px);"
      tabindex="-1"
    >
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell reorder--cell"
        first-column=""
        part="cell body-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-3-1">
        </slot>
      </td>
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell reorder--cell"
        last-column=""
        part="cell body-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-3-0">
        </slot>
      </td>
    </tr>
  </tbody>
  <tbody id="emptystatebody">
    <tr id="emptystaterow">
      <td
        class="empty-state"
        id="emptystatecell"
        part="empty-state"
        tabindex="0"
      >
        <slot
          id="emptystateslot"
          name="empty-state"
        >
        </slot>
      </td>
    </tr>
  </tbody>
  <tfoot
    id="footer"
    role="rowgroup"
    style="transform: translate(0px, 0px);"
  >
    <tr
      class="footer-row row"
      hidden=""
      part="row footer-row  "
      role="row"
      tabindex="-1"
    >
      <td
        class="cell first-column-cell footer-cell reorder--cell"
        first-column=""
        part="cell footer-cell first-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-footer-cell-content-0-1">
        </slot>
      </td>
      <td
        class="cell footer-cell last-column-cell reorder--cell"
        last-column=""
        part="cell footer-cell last-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-footer-cell-content-0-0">
        </slot>
      </td>
    </tr>
  </tfoot>
</table>
`;
/* end snapshot vaadin-grid column reordering reordered */

snapshots["vaadin-grid column reordering reordered details opened"] = 
`<table
  aria-colcount="2"
  aria-multiselectable="true"
  aria-rowcount="3"
  has-header=""
  id="table"
  role="treegrid"
  tabindex="0"
>
  <caption
    id="sizer"
    part="row"
  >
    <td
      class="body-cell cell reorder--cell"
      part="cell body-cell reorder--cell"
      reorder-status=""
      role="gridcell"
      style="width: 100px; flex-grow: 1;"
    >
      <slot name="vaadin-grid-sizer-cell-content-1">
      </slot>
    </td>
    <td
      class="body-cell cell reorder--cell"
      part="cell body-cell reorder--cell"
      reorder-status=""
      role="gridcell"
      style="width: 100px; flex-grow: 1;"
    >
      <slot name="vaadin-grid-sizer-cell-content-0">
      </slot>
    </td>
  </caption>
  <thead
    id="header"
    role="rowgroup"
    style="transform: translate(0px, 0px);"
  >
    <tr
      aria-rowindex="1"
      class="first-header-row header-row last-header-row row"
      part="row header-row first-header-row last-header-row "
      role="row"
      style="--_grid-horizontal-scroll-position: 0px;"
      tabindex="-1"
    >
      <th
        class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell reorder--cell"
        first-column=""
        part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell reorder--cell"
        reorder-status=""
        role="columnheader"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-header-cell-content-0-1">
        </slot>
      </th>
      <th
        class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell reorder--cell"
        last-column=""
        part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell reorder--cell"
        reorder-status=""
        role="columnheader"
        style="width:100px;flex-grow:1;"
        tabindex="0"
      >
        <slot name="vaadin-grid-header-cell-content-0-0">
        </slot>
      </th>
    </tr>
  </thead>
  <tbody
    id="items"
    role="rowgroup"
    style="transform: translate(0px, 0px); height: 107px;"
  >
    <tr
      aria-rowindex="2"
      aria-selected="false"
      class="body-row details-opened-row drag-disabled-row drop-disabled-row even-row first-row row"
      details-opened=""
      drag-disabled=""
      drop-disabled=""
      even=""
      first=""
      part="row body-row first-row even-row drag-disabled-row drop-disabled-row details-opened-row"
      role="row"
      style="position: absolute; transform: translateY(0px); padding-bottom: 36px;"
      tabindex="-1"
    >
      <td
        aria-controls="vaadin-grid-details-cell-2"
        aria-selected="false"
        class="body-cell cell details-opened-row-cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell reorder--cell"
        first-column=""
        part="cell body-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell details-opened-row-cell first-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-2-1">
        </slot>
      </td>
      <td
        aria-controls="vaadin-grid-details-cell-2"
        aria-selected="false"
        class="body-cell cell details-opened-row-cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell reorder--cell"
        last-column=""
        part="cell body-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell details-opened-row-cell last-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="0"
      >
        <slot name="vaadin-grid-body-cell-content-2-0">
        </slot>
      </td>
      <td
        aria-selected="false"
        class="cell details-cell"
        frozen=""
        id="vaadin-grid-details-cell-2"
        part="cell details-cell  "
        role="gridcell"
        style="transform: translate(0px, 0px);"
        tabindex="-1"
      >
        <slot name="vaadin-grid-details-cell-content-2">
        </slot>
      </td>
    </tr>
    <tr
      aria-rowindex="3"
      aria-selected="false"
      class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
      drag-disabled=""
      drop-disabled=""
      last=""
      odd=""
      part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
      role="row"
      style="position: absolute; transform: translateY(72px);"
      tabindex="-1"
    >
      <td
        aria-controls="vaadin-grid-details-cell-3"
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell reorder--cell"
        first-column=""
        part="cell body-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-3-1">
        </slot>
      </td>
      <td
        aria-controls="vaadin-grid-details-cell-3"
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell reorder--cell"
        last-column=""
        part="cell body-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-3-0">
        </slot>
      </td>
      <td
        aria-selected="false"
        class="cell details-cell"
        frozen=""
        hidden=""
        id="vaadin-grid-details-cell-3"
        part="cell details-cell  "
        role="gridcell"
        style="transform: translate(0px, 0px);"
        tabindex="-1"
      >
        <slot name="vaadin-grid-details-cell-content-3">
        </slot>
      </td>
    </tr>
  </tbody>
  <tbody id="emptystatebody">
    <tr id="emptystaterow">
      <td
        class="empty-state"
        id="emptystatecell"
        part="empty-state"
        tabindex="0"
      >
        <slot
          id="emptystateslot"
          name="empty-state"
        >
        </slot>
      </td>
    </tr>
  </tbody>
  <tfoot
    id="footer"
    role="rowgroup"
    style="transform: translate(0px, 0px);"
  >
    <tr
      class="footer-row row"
      hidden=""
      part="row footer-row  "
      role="row"
      tabindex="-1"
    >
      <td
        class="cell first-column-cell footer-cell reorder--cell"
        first-column=""
        part="cell footer-cell first-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-footer-cell-content-0-1">
        </slot>
      </td>
      <td
        class="cell footer-cell last-column-cell reorder--cell"
        last-column=""
        part="cell footer-cell last-column-cell reorder--cell"
        reorder-status=""
        role="gridcell"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-footer-cell-content-0-0">
        </slot>
      </td>
    </tr>
  </tfoot>
</table>
`;
/* end snapshot vaadin-grid column reordering reordered details opened */

snapshots["vaadin-grid column text align default"] = 
`<vaadin-grid style="">
  <vaadin-grid-column
    path="name.first"
    text-align="right"
  >
  </vaadin-grid-column>
  <vaadin-grid-column path="name.last">
  </vaadin-grid-column>
  <vaadin-grid-cell-content
    slot="vaadin-grid-header-cell-content-0-0"
    style="text-align: right;"
  >
    Header
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-header-cell-content-0-1">
    Header
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content
    slot="vaadin-grid-footer-cell-content-0-0"
    style="text-align: right;"
  >
    Footer
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-footer-cell-content-0-1">
    Footer
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-sizer-cell-content-0">
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-sizer-cell-content-1">
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content
    slot="vaadin-grid-body-cell-content-2-0"
    style="text-align: right;"
  >
    Laura
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-body-cell-content-2-1">
    Arnaud
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content
    slot="vaadin-grid-body-cell-content-3-0"
    style="text-align: right;"
  >
    Fabien
  </vaadin-grid-cell-content>
  <vaadin-grid-cell-content slot="vaadin-grid-body-cell-content-3-1">
    Le gall
  </vaadin-grid-cell-content>
</vaadin-grid>
`;
/* end snapshot vaadin-grid column text align default */

snapshots["vaadin-grid column custom part names default"] = 
`<table
  aria-colcount="2"
  aria-multiselectable="true"
  aria-rowcount="6"
  has-footer=""
  has-header=""
  id="table"
  role="treegrid"
  tabindex="0"
>
  <caption
    id="sizer"
    part="row"
  >
    <td
      class="body-cell cell"
      part="cell body-cell"
      role="gridcell"
      style="width: 100px; flex-grow: 1;"
    >
      <slot name="vaadin-grid-sizer-cell-content-1">
      </slot>
    </td>
    <td
      class="body-cell cell"
      part="cell body-cell"
      role="gridcell"
      style="width: 100px; flex-grow: 1;"
    >
      <slot name="vaadin-grid-sizer-cell-content-2">
      </slot>
    </td>
  </caption>
  <thead
    id="header"
    role="rowgroup"
    style="transform: translate(0px, 0px);"
  >
    <tr
      aria-rowindex="1"
      class="first-header-row header-row row"
      part="row header-row first-header-row "
      role="row"
      tabindex="-1"
    >
      <th
        aria-colspan="1"
        class="cell first-column-cell first-header-row-cell header-cell"
        colspan="1"
        first-column=""
        part="cell header-cell first-header-row-cell first-column-cell custom-group-header "
        role="columnheader"
        style="width:calc(100px);flex-grow:1;"
        tabindex="0"
      >
        <slot name="vaadin-grid-header-cell-content-0-0">
        </slot>
      </th>
      <th
        class="cell first-header-row-cell header-cell last-column-cell"
        last-column=""
        part="cell header-cell first-header-row-cell last-column-cell "
        role="columnheader"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-header-cell-content-0-2">
        </slot>
      </th>
    </tr>
    <tr
      aria-rowindex="2"
      class="header-row last-header-row row"
      part="row header-row last-header-row "
      role="row"
      style="--_grid-horizontal-scroll-position: 0px;"
      tabindex="-1"
    >
      <th
        class="cell first-column-cell header-cell last-header-row-cell"
        first-column=""
        part="cell header-cell last-header-row-cell first-column-cell custom-first-header "
        role="columnheader"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-header-cell-content-1-1">
        </slot>
      </th>
      <th
        class="cell header-cell last-column-cell last-header-row-cell"
        last-column=""
        part="cell header-cell last-header-row-cell last-column-cell custom-last-header "
        role="columnheader"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-header-cell-content-1-2">
        </slot>
      </th>
    </tr>
  </thead>
  <tbody
    id="items"
    role="rowgroup"
    style="transform: translate(0px, 0px); height: 72px;"
  >
    <tr
      aria-rowindex="3"
      aria-selected="false"
      class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
      drag-disabled=""
      drop-disabled=""
      even=""
      first=""
      part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
      role="row"
      style="position: absolute; transform: translateY(0px);"
      tabindex="-1"
    >
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell"
        first-column=""
        part="cell body-cell first-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="0"
      >
        <slot name="vaadin-grid-body-cell-content-3-1">
        </slot>
      </td>
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell"
        last-column=""
        part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-3-2">
        </slot>
      </td>
    </tr>
    <tr
      aria-rowindex="4"
      aria-selected="false"
      class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
      drag-disabled=""
      drop-disabled=""
      last=""
      odd=""
      part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
      role="row"
      style="position: absolute; transform: translateY(36px);"
      tabindex="-1"
    >
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell"
        first-column=""
        part="cell body-cell first-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-4-1">
        </slot>
      </td>
      <td
        aria-selected="false"
        class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell"
        last-column=""
        part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
        role="gridcell"
        style="width: 100px; flex-grow: 1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-body-cell-content-4-2">
        </slot>
      </td>
    </tr>
  </tbody>
  <tbody id="emptystatebody">
    <tr id="emptystaterow">
      <td
        class="empty-state"
        id="emptystatecell"
        part="empty-state"
        tabindex="0"
      >
        <slot
          id="emptystateslot"
          name="empty-state"
        >
        </slot>
      </td>
    </tr>
  </tbody>
  <tfoot
    id="footer"
    role="rowgroup"
    style="transform: translate(0px, 0px);"
  >
    <tr
      aria-rowindex="5"
      class="first-footer-row footer-row row"
      part="row footer-row first-footer-row "
      role="row"
      style="--_grid-horizontal-scroll-position: 0px;"
      tabindex="-1"
    >
      <td
        class="cell first-column-cell first-footer-row-cell footer-cell"
        first-column=""
        part="cell footer-cell first-footer-row-cell first-column-cell custom-first-footer "
        role="gridcell"
        style="width:100px;flex-grow:1;"
        tabindex="0"
      >
        <slot name="vaadin-grid-footer-cell-content-1-1">
        </slot>
      </td>
      <td
        class="cell first-footer-row-cell footer-cell last-column-cell"
        last-column=""
        part="cell footer-cell first-footer-row-cell last-column-cell custom-last-footer "
        role="gridcell"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-footer-cell-content-1-2">
        </slot>
      </td>
    </tr>
    <tr
      aria-rowindex="6"
      class="footer-row last-footer-row row"
      part="row footer-row last-footer-row "
      role="row"
      tabindex="-1"
    >
      <td
        aria-colspan="1"
        class="cell first-column-cell footer-cell last-footer-row-cell"
        colspan="1"
        first-column=""
        part="cell footer-cell last-footer-row-cell first-column-cell custom-group-footer "
        role="gridcell"
        style="width:calc(100px);flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-footer-cell-content-0-0">
        </slot>
      </td>
      <td
        class="cell footer-cell last-column-cell last-footer-row-cell"
        last-column=""
        part="cell footer-cell last-footer-row-cell last-column-cell "
        role="gridcell"
        style="width:100px;flex-grow:1;"
        tabindex="-1"
      >
        <slot name="vaadin-grid-footer-cell-content-0-2">
        </slot>
      </td>
    </tr>
  </tfoot>
</table>
`;
/* end snapshot vaadin-grid column custom part names default */

snapshots["vaadin-grid column groups with footer only on group"] = 
`<tfoot
  id="footer"
  role="rowgroup"
  style="transform: translate(0px, 0px);"
>
  <tr
    class="footer-row row"
    hidden=""
    part="row footer-row"
    role="row"
    style="--_grid-horizontal-scroll-position: 0px;"
    tabindex="-1"
  >
    <td
      class="cell first-column-cell footer-cell"
      first-column=""
      part="cell footer-cell first-column-cell"
      role="gridcell"
      style="width:100px;flex-grow:1;"
      tabindex="-1"
    >
      <slot name="vaadin-grid-footer-cell-content-1-1">
      </slot>
    </td>
    <td
      class="cell footer-cell last-column-cell"
      last-column=""
      part="cell footer-cell last-column-cell"
      role="gridcell"
      style="width:100px;flex-grow:1;"
      tabindex="-1"
    >
      <slot name="vaadin-grid-footer-cell-content-1-2">
      </slot>
    </td>
  </tr>
  <tr
    aria-rowindex="4"
    class="first-footer-row footer-row last-footer-row row"
    part="row footer-row first-footer-row last-footer-row"
    role="row"
    style="--_grid-horizontal-scroll-position: 0px;"
    tabindex="-1"
  >
    <td
      aria-colspan="2"
      class="cell first-column-cell first-footer-row-cell footer-cell last-column-cell last-footer-row-cell"
      colspan="2"
      first-column=""
      last-column=""
      part="cell footer-cell first-column-cell last-column-cell first-footer-row-cell last-footer-row-cell"
      role="gridcell"
      style="width:calc(100px + 100px);flex-grow:2;"
      tabindex="0"
    >
      <slot name="vaadin-grid-footer-cell-content-0-0">
      </slot>
    </td>
  </tr>
</tfoot>
`;
/* end snapshot vaadin-grid column groups with footer only on group */

snapshots["vaadin-grid hidden column group with group and column footer"] = 
`<div
  id="scroller"
  style=""
>
  <table
    aria-colcount="2"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-footer=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell header-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
      </tr>
      <tr
        class="header-row row"
        hidden=""
        part="row header-row  "
        role="row"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell header-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell header-cell first-column-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-1-0">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 71px;"
    >
      <tr
        aria-rowindex="1"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(36px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-column-cell last-row-cell odd-row-cell"
          first-column=""
          last-column=""
          part="cell body-cell first-column-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-4-0">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="3"
        class="first-footer-row footer-row last-footer-row row"
        part="row footer-row first-footer-row last-footer-row"
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell first-footer-row-cell footer-cell last-column-cell last-footer-row-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell first-footer-row-cell last-footer-row-cell"
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-footer-cell-content-1-0">
          </slot>
        </td>
      </tr>
      <tr
        class="footer-row row"
        hidden=""
        part="row footer-row  "
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell footer-cell last-column-cell"
          first-column=""
          last-column=""
          part="cell footer-cell first-column-cell last-column-cell "
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid hidden column group with group and column footer */

snapshots["vaadin-grid basic shadow with footer in empty state"] = 
`<div
  empty-state=""
  id="scroller"
  style=""
>
  <table
    aria-colcount="1"
    aria-multiselectable="true"
    aria-rowcount="3"
    has-footer=""
    has-header=""
    id="table"
    role="treegrid"
    tabindex="0"
  >
    <caption
      id="sizer"
      part="row"
    >
    </caption>
    <tbody>
      <tr>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-0">
          </slot>
        </td>
        <td
          class="body-cell cell"
          part="cell body-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
        >
          <slot name="vaadin-grid-sizer-cell-content-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <thead
      id="header"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="1"
        class="first-header-row header-row last-header-row row"
        part="row header-row first-header-row last-header-row "
        role="row"
        style="--_grid-horizontal-scroll-position: 0px;"
        tabindex="-1"
      >
        <th
          class="cell first-column-cell first-header-row-cell header-cell last-header-row-cell"
          first-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell first-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-header-cell-content-0-0">
          </slot>
        </th>
        <th
          class="cell first-header-row-cell header-cell last-column-cell last-header-row-cell"
          last-column=""
          part="cell header-cell first-header-row-cell last-header-row-cell last-column-cell "
          role="columnheader"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-header-cell-content-0-1">
          </slot>
        </th>
      </tr>
    </thead>
    <tbody
      id="items"
      role="rowgroup"
      style="transform: translate(0px, 0px); height: 0px;"
    >
      <tr
        aria-rowindex="2"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row even-row first-row row"
        drag-disabled=""
        drop-disabled=""
        even=""
        first=""
        hidden=""
        part="row body-row first-row even-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-column-cell first-row-cell"
          first-column=""
          part="cell body-cell first-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-body-cell-content-2-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell even-row-cell first-row-cell last-column-cell"
          last-column=""
          part="cell body-cell last-column-cell first-row-cell even-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-2-1">
          </slot>
        </td>
      </tr>
      <tr
        aria-rowindex="3"
        aria-selected="false"
        class="body-row drag-disabled-row drop-disabled-row last-row odd-row row"
        drag-disabled=""
        drop-disabled=""
        hidden=""
        last=""
        odd=""
        part="row body-row last-row odd-row drag-disabled-row drop-disabled-row"
        role="row"
        style="position: absolute; transform: translateY(0px);"
        tabindex="-1"
      >
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell first-column-cell last-row-cell odd-row-cell"
          first-column=""
          part="cell body-cell first-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-0">
          </slot>
        </td>
        <td
          aria-selected="false"
          class="body-cell cell drag-disabled-row-cell drop-disabled-row-cell last-column-cell last-row-cell odd-row-cell"
          last-column=""
          part="cell body-cell last-column-cell last-row-cell odd-row-cell drag-disabled-row-cell drop-disabled-row-cell"
          role="gridcell"
          style="width: 100px; flex-grow: 1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-body-cell-content-3-1">
          </slot>
        </td>
      </tr>
    </tbody>
    <tbody id="emptystatebody">
      <tr id="emptystaterow">
        <td
          class="empty-state"
          id="emptystatecell"
          part="empty-state"
          tabindex="0"
        >
          <slot
            id="emptystateslot"
            name="empty-state"
          >
          </slot>
        </td>
      </tr>
    </tbody>
    <tfoot
      id="footer"
      role="rowgroup"
      style="transform: translate(0px, 0px);"
    >
      <tr
        aria-rowindex="3"
        class="first-footer-row footer-row last-footer-row row"
        part="row footer-row first-footer-row last-footer-row"
        role="row"
        tabindex="-1"
      >
        <td
          class="cell first-column-cell first-footer-row-cell footer-cell last-footer-row-cell"
          first-column=""
          part="cell footer-cell first-column-cell first-footer-row-cell last-footer-row-cell"
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="0"
        >
          <slot name="vaadin-grid-footer-cell-content-0-0">
          </slot>
        </td>
        <td
          class="cell first-footer-row-cell footer-cell last-column-cell last-footer-row-cell"
          last-column=""
          part="cell footer-cell last-column-cell first-footer-row-cell last-footer-row-cell"
          role="gridcell"
          style="width:100px;flex-grow:1;"
          tabindex="-1"
        >
          <slot name="vaadin-grid-footer-cell-content-0-1">
          </slot>
        </td>
      </tr>
    </tfoot>
  </table>
  <div
    class="reorder-ghost"
    part="reorder-ghost"
  >
  </div>
</div>
<slot name="tooltip">
</slot>
<div
  id="focusexit"
  tabindex="0"
>
</div>
`;
/* end snapshot vaadin-grid basic shadow with footer in empty state */

