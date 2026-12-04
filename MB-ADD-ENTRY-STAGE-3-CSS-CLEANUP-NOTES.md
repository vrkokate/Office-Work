# MB Add Entry — Static CSS Cleanup (Stage 3)

- Moved the two remaining static HTML inline style attributes into `mb-add-entry-components.css`.
- Added `.mb-entry-number-select` to preserve the select element's initial `display: none`; existing JavaScript continues to control its later visibility through `element.style.display`.
- Added `.mb-entry-cancel` to preserve the Cancel button's original `margin-top: -5px`.
- No JavaScript, event handlers, localStorage keys, data structures, MB issue/receive flow, duplicate checks, JE selection, edit/save/delete logic, or report/print behavior was changed.

Validation: static HTML inline style attribute count is zero; inline JavaScript blocks are byte-for-byte unchanged; HTML parsed; CSS brace balance checked; ZIP integrity checked. No live browser/mobile visual or end-to-end test was performed.
