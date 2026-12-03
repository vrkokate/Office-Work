# Advanced Tools — Migration Notes

## टप्पा 1
- Advanced Tools पेजमधील Inline `<style>` काढून स्वतंत्र `advanced-tools-components.css` तयार केले.
- पेजची Dark Navy रंगसंगती, Heading, Responsive Grid, Tool Cards आणि PDF Viewer ची मूळ मांडणी कायम ठेवली.
- रंग, कार्ड आकार, Grid gap आणि पेज रुंदी यांसाठी `design-tokens.css` मध्ये `--ow-tools-*` tokens जोडले.
- Tool Card, Heading, Meta text, Badge, Empty state आणि Viewer साठी reusable `ow-tools-*` classes `common-components.css` मध्ये जोडले.
- `app-shell.js`, JavaScript, links, GR workflow, AI/backend दावे किंवा डेटा संरचना बदललेली नाही.

## तपासणी
- HTML मधील CSS references व class replacement तपासले.
- ZIP integrity तपासणे आवश्यक; प्रत्यक्ष browser/mobile visual आणि navigation चाचणी या टप्प्यात झालेली नाही.
