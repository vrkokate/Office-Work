# User Management — Migration Stage 1

- Extracted the page's inline stylesheet into `user-management-components.css`.
- Added `--ow-user-*` design tokens to `design-tokens.css` for its existing dark admin palette, panels, controls, table, and modal borders.
- Namespaced page layout classes with `ow-user-*` to reduce selector collisions with other pages.
- Moved reset-request row and photo-history viewer presentation from inline HTML styles into page CSS.
- Preserved the existing Admin-only gate, `ow_users` and `ow_password_reset_requests` localStorage keys, user search/filter, create/edit/save, photo upload/history/swipe viewer, password reset, status toggle, and navigation behavior.
- No backend, Firebase, data schema, or business logic changes intended.

## Validation
- ZIP integrity check and HTML/CSS reference checks are performed for this delivery.
- No real browser/mobile visual or functional test is claimed.
