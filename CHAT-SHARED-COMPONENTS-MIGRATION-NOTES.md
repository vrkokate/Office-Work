# Office Chat — UI and Local Attachment Update (Stage 3)

## Updated in this stage
- Removed the duplicated page title/description because the shared navigation header already displays Office Chat.
- Reduced the Common Chat / Personal Chat tabs and compacted the user selector.
- Kept the existing dark navy / blue Office Chat theme and shared navigation header.
- Reworked the message area so message history scrolls independently and the composer stays at the bottom.
- Added emoji selection, image selection, PDF selection and a camera capture input.
- Added attachment preview before sending, with limits of 10 files per message, 10 MB per image, 25 MB per PDF and 50 MB total per message.
- Added local IndexedDB storage for image/PDF binary data, image preview, PDF open/download and image download.
- Added date/time display without seconds, day separators, swipe-to-reply, reply preview and message emoji reactions.
- Removed the visible local-test footer to clear the bottom of the chat page.

## Preserved behavior and limits
- Existing `ow_chat_messages` records with text-only messages remain readable. Existing user records and login/role checks remain unchanged.
- Chat message text and message metadata continue to use localStorage; attachment binary data uses IndexedDB on the same browser/device.
- This remains a local-only frontend. It does not deliver messages/files to other devices, provide genuine group delivery/read receipts, or enforce server-side Admin permissions.
- Server-backed message moderation, personal/group synchronization, read-by names/times, cross-device file delivery and durable cloud storage require a separately approved backend implementation.

## Validation
- ZIP integrity checked after packaging.
- Inline JavaScript syntax checked with Node.js.
- HTML element references and key interaction handlers statically checked.
- Automated visual/browser test could not run in this environment because the browser navigation was blocked by the execution environment. Manual testing on the Android WebView is still required.
