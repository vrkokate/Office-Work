# Dashboard Notifications Migration — Stage 1

- Migrated the Admin pending-user notification modal presentation to `notifications-components.css`.
- Added `--ow-notif-*` tokens in `design-tokens.css`, referencing existing Home tokens where possible.
- Renamed notification-only CSS classes to the `ow-notif-*` namespace to avoid collisions with generic modal styles.
- Kept the notification modal markup structure and existing JavaScript event flow intact.
- Preserved `ow_users` and `ow_online` LocalStorage reads, pending-user count, approve/reject status updates, photo viewing, and Admin-only visibility.
- No backend, data schema, or notification business logic changes.

Validation: ZIP integrity and static HTML/CSS reference checks only. No real browser/mobile visual or interaction test was performed.
