Dashboard Notifications Migration — Stage 1
Migrated the Admin pending-user notification modal presentation to notifications-components.css.
Added --ow-notif-* tokens in design-tokens.css, referencing existing Home tokens where possible.
Renamed notification-only CSS classes to the ow-notif-* namespace to avoid collisions with generic modal styles.
Kept the notification modal markup structure and existing JavaScript event flow intact.
Preserved ow_users and ow_online LocalStorage reads, pending-user count, approve/reject status updates, photo viewing, and Admin-only visibility.
No backend, data schema, or notification business logic changes.
Validation: ZIP integrity and static HTML/CSS reference checks only. No real browser/mobile visual or interaction test was performed.
Stage 2 — Global one-line notification banner (v68)
Replaced the older centered text-only / blurred notification with a shared colored banner: green success, red error, orange warning, and blue information.
Banner uses one line only, a left status icon, white message text, and a right-side close control; font size is reduced on narrow mobile screens, with ellipsis as a final safeguard for unusually long messages.
Banner is fixed and does not change page layout. It does not blur or dim the page and auto-dismisses after 3 seconds.
Loaded common-notification.js in the head of all app pages and the starter template; the notification script is not injected into generated print templates.
Routed legacy window.alert() messages, Bill Register's local toast, GR success toast, and Pay Fixation appAlert() through the shared banner. Confirmation (confirm / appConfirm) and prompt flows remain intact.
Preserved the Admin approval inbox modal; it is a separate workflow, not a transient toast.
Validation for v68: ZIP integrity, JavaScript syntax, page script references, and notification call-site checks. Real Android visual testing remains required.
