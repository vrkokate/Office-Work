# MB Bill Register – Static CSS Cleanup

## Scope
- Moved the six inline style attributes in the static HTML markup into `mb-bill-reg-components.css`.
- Added page-scoped classes for the static header positioning, initially hidden work selector, delete alert icon/actions, and cancel/delete button colors.
- Preserved the existing Bill Register visual values.

## Protected behavior
- No JavaScript was edited. Both script blocks were compared before and after and are byte-for-byte identical.
- Bill calculations, deduction rates, totals, edit/delete flows, localStorage keys/data, report generation, and print behavior were not changed.
- Inline styles inside JavaScript-generated markup and the print-report HTML remain unchanged to honor the no-JavaScript-change requirement.

## Validation
- Static HTML style attributes moved: 6.
- JavaScript script blocks: unchanged.
- Browser/mobile visual and bill-calculation regression tests: not performed in this static cleanup.
