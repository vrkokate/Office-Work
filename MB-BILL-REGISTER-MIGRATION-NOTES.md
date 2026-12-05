# MB Bill Register — Migration 1

- Moved the existing page-level inline CSS into `mb-bill-reg-components.css`.
- Linked the page stylesheet after shared stylesheets to preserve cascade order.
- Replaced repeated palette literals with central tokens in `design-tokens.css`.
- Preserved compact wizard inputs, sticky first/action columns, inner table scrolling, and the no-page-scroll flex layout.
- No JavaScript, IDs, event handlers, storage keys, calculations, deductions, save/update/delete, or print/report logic was changed.
- Browser visual/functional testing remains outstanding.
