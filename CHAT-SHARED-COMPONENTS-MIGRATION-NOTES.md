# Office Chat — Shared Components Migration (Stage 2)

## Scope
- Connected Common Chat / Admin ↔ User tabs to shared Chat component classes.
- Connected the message composer input and Send button to shared component styles.
- Connected received/sent message bubbles and the scrollable message list to shared component styles.
- Added centralized Chat geometry tokens in `design-tokens.css`; shared implementations live in `common-components.css`.
- Removed duplicate page-local CSS declarations for tabs, bubbles and message-list geometry from `chat-components.css`.

## Preserved behavior
- No JavaScript logic or storage schema was changed.
- `ow_chat_messages`, `ow_users`, login checks, role restrictions, Common Chat, Admin ↔ User routing, timestamps, storage event refresh and auto-scroll remain as in the input ZIP.
- Dark theme colors and the local-only notice remain.

## Validation
- ZIP integrity checked.
- Inline JavaScript syntax checked with Node.js.
- HTML references and required Chat IDs checked.
- Visual/browser and multi-device behavior still require manual testing.
