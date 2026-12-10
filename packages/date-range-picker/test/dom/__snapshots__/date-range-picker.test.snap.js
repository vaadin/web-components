/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-date-range-picker host default"] = 
`<vaadin-date-range-picker>
  <input
    autocomplete="off"
    slot="start-input"
    type="text"
  >
  <input
    autocomplete="off"
    slot="end-input"
    type="text"
  >
  <label
    id="label-vaadin-date-range-picker-0"
    slot="label"
  >
  </label>
  <div
    hidden=""
    id="error-message-vaadin-date-range-picker-2"
    slot="error-message"
  >
  </div>
</vaadin-date-range-picker>
`;
/* end snapshot vaadin-date-range-picker host default */

snapshots["vaadin-date-range-picker host label"] = 
`<vaadin-date-range-picker has-label="">
  <input
    autocomplete="off"
    slot="start-input"
    type="text"
  >
  <input
    autocomplete="off"
    slot="end-input"
    type="text"
  >
  <label
    id="label-vaadin-date-range-picker-0"
    slot="label"
  >
    Trip dates
  </label>
  <div
    hidden=""
    id="error-message-vaadin-date-range-picker-2"
    slot="error-message"
  >
  </div>
</vaadin-date-range-picker>
`;
/* end snapshot vaadin-date-range-picker host label */

snapshots["vaadin-date-range-picker host helper"] = 
`<vaadin-date-range-picker has-helper="">
  <input
    autocomplete="off"
    slot="start-input"
    type="text"
  >
  <input
    autocomplete="off"
    slot="end-input"
    type="text"
  >
  <label
    id="label-vaadin-date-range-picker-0"
    slot="label"
  >
  </label>
  <div
    hidden=""
    id="error-message-vaadin-date-range-picker-2"
    slot="error-message"
  >
  </div>
  <div
    id="helper-vaadin-date-range-picker-1"
    slot="helper"
  >
    Pick both dates
  </div>
</vaadin-date-range-picker>
`;
/* end snapshot vaadin-date-range-picker host helper */

snapshots["vaadin-date-range-picker host error"] = 
`<vaadin-date-range-picker
  has-error-message=""
  invalid=""
>
  <input
    autocomplete="off"
    slot="start-input"
    type="text"
  >
  <input
    autocomplete="off"
    slot="end-input"
    type="text"
  >
  <label
    id="label-vaadin-date-range-picker-0"
    slot="label"
  >
  </label>
  <div
    id="error-message-vaadin-date-range-picker-2"
    slot="error-message"
  >
    Pick both dates
  </div>
</vaadin-date-range-picker>
`;
/* end snapshot vaadin-date-range-picker host error */

snapshots["vaadin-date-range-picker host disabled"] = 
`<vaadin-date-range-picker
  aria-disabled="true"
  disabled=""
>
  <input
    autocomplete="off"
    disabled=""
    slot="start-input"
    type="text"
  >
  <input
    autocomplete="off"
    disabled=""
    slot="end-input"
    type="text"
  >
  <label
    id="label-vaadin-date-range-picker-0"
    slot="label"
  >
  </label>
  <div
    hidden=""
    id="error-message-vaadin-date-range-picker-2"
    slot="error-message"
  >
  </div>
</vaadin-date-range-picker>
`;
/* end snapshot vaadin-date-range-picker host disabled */

snapshots["vaadin-date-range-picker host readonly"] = 
`<vaadin-date-range-picker readonly="">
  <input
    autocomplete="off"
    readonly=""
    slot="start-input"
    type="text"
  >
  <input
    autocomplete="off"
    readonly=""
    slot="end-input"
    type="text"
  >
  <label
    id="label-vaadin-date-range-picker-0"
    slot="label"
  >
  </label>
  <div
    hidden=""
    id="error-message-vaadin-date-range-picker-2"
    slot="error-message"
  >
  </div>
</vaadin-date-range-picker>
`;
/* end snapshot vaadin-date-range-picker host readonly */

snapshots["vaadin-date-range-picker host placeholders"] = 
`<vaadin-date-range-picker>
  <input
    autocomplete="off"
    placeholder="Start date"
    slot="start-input"
    type="text"
  >
  <input
    autocomplete="off"
    placeholder="End date"
    slot="end-input"
    type="text"
  >
  <label
    id="label-vaadin-date-range-picker-0"
    slot="label"
  >
  </label>
  <div
    hidden=""
    id="error-message-vaadin-date-range-picker-2"
    slot="error-message"
  >
  </div>
</vaadin-date-range-picker>
`;
/* end snapshot vaadin-date-range-picker host placeholders */

snapshots["vaadin-date-range-picker shadow default"] = 
`<div class="vaadin-date-range-picker-container">
  <div part="label">
    <slot name="label">
    </slot>
    <span
      aria-hidden="true"
      part="required-indicator"
    >
    </span>
  </div>
  <vaadin-date-range-picker-input-container part="input-field">
    <slot
      name="prefix"
      slot="prefix"
    >
    </slot>
    <slot name="start-input">
    </slot>
    <span
      aria-hidden="true"
      part="separator"
    >
      –
    </span>
    <slot name="end-input">
    </slot>
    <div
      aria-hidden="true"
      part="field-button toggle-button"
      slot="suffix"
    >
    </div>
  </vaadin-date-range-picker-input-container>
  <div part="helper-text">
    <slot name="helper">
    </slot>
  </div>
  <div part="error-message">
    <slot name="error-message">
    </slot>
  </div>
  <slot name="tooltip">
  </slot>
</div>
`;
/* end snapshot vaadin-date-range-picker shadow default */

snapshots["vaadin-date-range-picker shadow disabled"] = 
`<div class="vaadin-date-range-picker-container">
  <div part="label">
    <slot name="label">
    </slot>
    <span
      aria-hidden="true"
      part="required-indicator"
    >
    </span>
  </div>
  <vaadin-date-range-picker-input-container
    disabled=""
    part="input-field"
  >
    <slot
      name="prefix"
      slot="prefix"
    >
    </slot>
    <slot name="start-input">
    </slot>
    <span
      aria-hidden="true"
      part="separator"
    >
      –
    </span>
    <slot name="end-input">
    </slot>
    <div
      aria-hidden="true"
      part="field-button toggle-button"
      slot="suffix"
    >
    </div>
  </vaadin-date-range-picker-input-container>
  <div part="helper-text">
    <slot name="helper">
    </slot>
  </div>
  <div part="error-message">
    <slot name="error-message">
    </slot>
  </div>
  <slot name="tooltip">
  </slot>
</div>
`;
/* end snapshot vaadin-date-range-picker shadow disabled */

snapshots["vaadin-date-range-picker shadow readonly"] = 
`<div class="vaadin-date-range-picker-container">
  <div part="label">
    <slot name="label">
    </slot>
    <span
      aria-hidden="true"
      part="required-indicator"
    >
    </span>
  </div>
  <vaadin-date-range-picker-input-container
    part="input-field"
    readonly=""
  >
    <slot
      name="prefix"
      slot="prefix"
    >
    </slot>
    <slot name="start-input">
    </slot>
    <span
      aria-hidden="true"
      part="separator"
    >
      –
    </span>
    <slot name="end-input">
    </slot>
    <div
      aria-hidden="true"
      part="field-button toggle-button"
      slot="suffix"
    >
    </div>
  </vaadin-date-range-picker-input-container>
  <div part="helper-text">
    <slot name="helper">
    </slot>
  </div>
  <div part="error-message">
    <slot name="error-message">
    </slot>
  </div>
  <slot name="tooltip">
  </slot>
</div>
`;
/* end snapshot vaadin-date-range-picker shadow readonly */

snapshots["vaadin-date-range-picker shadow invalid"] = 
`<div class="vaadin-date-range-picker-container">
  <div part="label">
    <slot name="label">
    </slot>
    <span
      aria-hidden="true"
      part="required-indicator"
    >
    </span>
  </div>
  <vaadin-date-range-picker-input-container
    invalid=""
    part="input-field"
  >
    <slot
      name="prefix"
      slot="prefix"
    >
    </slot>
    <slot name="start-input">
    </slot>
    <span
      aria-hidden="true"
      part="separator"
    >
      –
    </span>
    <slot name="end-input">
    </slot>
    <div
      aria-hidden="true"
      part="field-button toggle-button"
      slot="suffix"
    >
    </div>
  </vaadin-date-range-picker-input-container>
  <div part="helper-text">
    <slot name="helper">
    </slot>
  </div>
  <div part="error-message">
    <slot name="error-message">
    </slot>
  </div>
  <slot name="tooltip">
  </slot>
</div>
`;
/* end snapshot vaadin-date-range-picker shadow invalid */

