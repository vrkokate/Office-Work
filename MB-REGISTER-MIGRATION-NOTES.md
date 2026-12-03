# MB Register Migration — Stage 2

## Scope
- Centralized the on-screen MB Register table geometry and colors through `design-tokens.css` and `mb-register-components.css`.
- Centralized the on-screen Edit/Delete row-action button geometry.
- Centralized the page's custom Delete confirmation overlay, dialog, and buttons.

## Preserved
- `renderTable`, `editEntry`, `showDeleteAlert`, `closeDeleteAlert`, delete handler, `localStorage` keys/data, JE transfer/receive behavior, and print-report JavaScript are unchanged.
- The generated Report/Print HTML table is intentionally not styled by the screen component rules.
- Browser `alert()` calls are unchanged.

## Validation
- Checked that the HTML still loads `mb-register-components.css` after the shared stylesheets.
- Checked JavaScript script content is unchanged from Stage 1.
- ZIP integrity checked after packaging. Real-device/browser visual and functional testing remains outstanding.
