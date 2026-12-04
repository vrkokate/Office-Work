# MB Register — Static CSS Cleanup

- Removed four static inline style attributes from `mb-register.html`.
- Moved the hidden MB number selector, table wrapper top margin, and centered table headings into `mb-register-components.css`.
- Kept inline styles inside JavaScript-generated table markup unchanged to avoid modifying application JavaScript.
- No calculation, record schema, LocalStorage key, event handler, or workflow changes were made.
