# MB Add Entry — Shared Component Migration (Stage 2)

- Added shared `ow-*` component classes to the existing Header, page container, card, fields, buttons, table wrapper/table, row actions and delete-confirmation modal.
- Added reusable button variants (`success`, `danger`, `compact`), action group, compact modal and alignment helpers to `common-components.css`.
- Kept page-specific MB Add Entry CSS for the date input's Android/WebView alignment, smart validation message colors, compact table scroll region and hidden/conditional form groups.
- Removed the inline Cancel button background so its color is controlled by the shared cancel token; retained its small negative top margin as a page-specific spacing exception.
- Did not modify JavaScript, event handlers, localStorage keys/data, save/update/edit/delete flow, duplicate checks, JE selection, MB issue/receive flow or print/report generation.

Validation performed: HTML file parsed with Python HTMLParser; inline JavaScript syntax checked with Node; ZIP integrity checked. No live browser/mobile visual or end-to-end workflow test was performed.
