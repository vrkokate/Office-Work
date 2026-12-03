# Login & Registration Migration — Stage 1

- Extracted the page-level inline stylesheet from `index.html` into `login-components.css`.
- Kept existing selectors and declarations intact to minimize visual and functional risk.
- Added `--ow-login-*` theme and geometry tokens to `design-tokens.css` as the foundation for later controlled token adoption.
- Added the page stylesheet link; retained Font Awesome and Cropper.js dependencies.
- No JavaScript, authentication, registration, validation, password reset, photo upload/cropping, LocalStorage keys, or data structures were intentionally changed.

Validation: ZIP integrity and stylesheet-reference checks are performed for this package. A real browser/mobile visual and functional test has not been performed.
