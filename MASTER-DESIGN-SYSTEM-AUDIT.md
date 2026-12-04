# Master Design System – एकत्रित Static Audit

तारीख: 02 डिसेंबर 2026  
आधार ZIP: `Office-Work-main-MB-JE-Shared-Components.zip`

## 1. Audit चा व्याप्ती

या तपासणीत ZIP मधील root-level HTML, CSS आणि JavaScript फाईल्सची static तपासणी केली. कोणतेही Calculation, JavaScript logic, LocalStorage data, backend किंवा user workflow बदललेले नाहीत. हा audit प्रत्यक्ष browser/device visual test किंवा functional regression test नाही.

- HTML: 16 फाईल्स (यात `PAGE-TEMPLATE.html` समाविष्ट)
- CSS: 21 फाईल्स
- JavaScript: 4 फाईल्स
- सर्व root-level JavaScript फाईल्सवर `node --check` यशस्वी.
- सर्व root-level CSS फाईल्समध्ये साधी `{}` brace-balance तपासणी यशस्वी.
- ZIP integrity तपासणी यशस्वी.

## 2. महत्त्वाचे निष्कर्ष

### 2.1 Inline CSS अजून बाकी

| HTML पेज | Inline `style=` attributes | `<style>` blocks |
|---|---:|---:|
| `pay-fixation.html` | 34 | 0 |
| `mb-dashboard.html` | 70 | 4 |
| `mb-bill-reg.html` | 28 | 1 |
| `index.html` | 9 | 0 |
| `mb-register.html` | 6 | 1 |
| `mb-je.html` | 5 | 1 |
| `mb-work-list.html` | 5 | 2 |
| `mb-add-entry.html` | 2 | 1 |
| `chat.html` | 2 | 0 |
| `gr-module.html` | 1 | 0 |
| `user-management.html` | 1 | 0 |
| उर्वरित HTML पेज | 0 | 0 |

Pay Fixation मधील 22 स्थिर HTML `style` attributes या टप्प्यात बाह्य CSS मध्ये हलवले आहेत. उर्वरित 34 style attributes JavaScript template strings / dynamically generated markup मध्ये आहेत; JavaScript byte-for-byte अपरिवर्तित ठेवण्याच्या अटीमुळे ते जसेच्या तसे ठेवले आहेत. आधीच्या raw `style=` scan मध्ये `var style=` हा JavaScript variable declaration देखील मोजला गेला होता; तो HTML attribute नाही. MB Dashboard आणि इतर पेजवरील नोंदी या audit snapshot नुसार आहेत. पुढील टप्प्यांत dynamic values/JS-rendered styles वेगळे तपासूनच स्थलांतर करावेत.

### 2.2 CSS custom properties

सर्व root CSS फाईल्स एकत्र तपासल्यावर 447 custom-property definitions आणि 376 वेगवेगळे `var()` references आढळले. चार references साठी या CSS संचात definition सापडली नाही:

- `--ow-chat-item-border` (`chat-components.css`)
- `--ow-chat-label` (`chat-components.css`)
- `--ow-mb-alert-padding` (`common-components.css`)
- `--ow-mb-alert-radius` (`common-components.css`)

या चार properties साठी fallback आहे का, किंवा runtime/theme stylesheet मध्ये definition अपेक्षित आहे का, हे browser computed-style तपासणीत निश्चित करणे आवश्यक आहे. या audit मध्ये अंदाजाने values घातलेल्या नाहीत.

### 2.3 Duplicate stylesheet reference

`mb-dashboard.html` मध्ये `design-tokens.css` दोनदा link केलेले आहे. हे duplicate reference पुढील सुरक्षित cleanup मध्ये एकदाच ठेवता येईल; मात्र cascade/order वर परिणाम होत नाही याची visual regression तपासणी आवश्यक आहे.

### 2.4 Duplicate ID निरीक्षण

`pay-fixation.html` मध्ये `${String(item.id)}` हा ID template string source स्वरूपात आढळतो. हा JavaScript template rendering मधील dynamic ID असू शकतो. प्रत्यक्ष DOM तयार झाल्यानंतर duplicate IDs होतात का हे runtime तपासावे; static source वरून निष्कर्ष काढलेला नाही.

## 3. पुढील सुधारणा – प्राधान्यक्रम

1. **P1 – Pay Fixation:** 22 स्थिर HTML inline styles CSS मध्ये हलवले आहेत; 34 JavaScript-generated markup styles शिल्लक. ते बदलायचे असल्यास वेतन गणना व JavaScript behavior सुरक्षित ठेवून स्वतंत्र मंजुरीनंतर करावे.
2. **P1 – MB Dashboard:** 70 inline style attributes आणि 4 style blocks चे वर्गीकरण; Home/Dashboard design व admin workflows सुरक्षित ठेवणे.
3. **P2 – MB Bill Register:** 28 inline styles आणि 1 style block स्वतंत्र CSS मध्ये हलवण्याची योजना.
4. **P2 – Shared tokens:** वर नमूद 4 unresolved custom properties चे intended values/fallbacks तपासणे.
5. **P3 – उर्वरित पेज:** `index`, `mb-register`, `mb-je`, `mb-work-list`, `mb-add-entry`, `chat`, `gr-module`, `user-management` मधील उरलेले inline styles टप्प्याटप्प्याने काढणे.
6. **P3 – Cleanup:** `mb-dashboard.html` मधील duplicate `design-tokens.css` link सुरक्षितपणे काढणे.
7. **Final QA:** 360px, 390px, 412px viewport वर visual test; horizontal overflow; modal scrolling; keyboard focus; print/PDF; आणि प्रत्येक महत्त्वाच्या पेजचे functional regression tests.

## 4. सुरक्षिततेची नोंद

या audit मध्ये source HTML/CSS/JS functionality मध्ये बदल केलेला नाही. `MASTER-DESIGN-SYSTEM-AUDIT.md` हा audit report जोडला आहे. Audit static checks पुरताच मर्यादित आहे; वास्तविक मोबाइल ब्राउझर चाचणी पूर्ण झाल्याचा दावा नाही.
