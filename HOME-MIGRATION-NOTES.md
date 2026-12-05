# Home Page Migration — Stage 1

- Based on the latest Notifications Token Migration ZIP.
- Extracted the Home Dashboard's remaining inline CSS into `home-components.css`.
- Kept the existing Home palette, header geometry, slightly oval header photo, equal-width navigation tabs, 52px tab height, shloka, rotating profile photo, and compact responsive behavior.
- Existing Home tokens in `design-tokens.css` are reused; no new conflicting Home measurements were introduced.
- `notifications-components.css` remains separately linked for the Admin Notifications Modal.
- No dashboard JavaScript, LocalStorage keys/data, navigation targets, authentication, online heartbeat, notification approval/rejection, photo viewer, or logout behavior was intentionally changed.
- Static checks: HTML stylesheet reference check and ZIP integrity check. No real browser/mobile visual or functional test is claimed.
