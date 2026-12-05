# Office Work — Master Design System v1.1

## उद्देश
नवीन पेज आणि पुढील UI बदलांसाठी रंग, टायपोग्राफी, मापे व reusable components यांचा एकच संदर्भ ठेवणे. विद्यमान पेजचे कार्य/डेटा/गणना बदलणे हा या टप्प्याचा भाग नाही.

## केंद्रीकृत फाईल्स
- `design-tokens.css`: रंग, Font, spacing, आकार यांचा एकमेव token स्रोत.
- `common-components.css`: `ow-*` नावाचे opt-in reusable component classes.
- `common-nav.css`: मंजूर internal header नियम.
- `common-page.js`: navigation helper; पेजमध्ये आवश्यक attributes असतील तेव्हाच लागू.
- `PAGE-TEMPLATE.html`: नवीन पेजचा starter template.

## मंजूर UI मापे
| घटक | माप |
|---|---:|
| Internal Header | 56px |
| Back/Home hit area | 48×48px |
| Header Icon | 28px |
| Page max width | 1000px |
| Page gutter | 14px; ≤380px स्क्रीनवर 10px |
| Card padding / radius | 14px / 12px |
| Input height / radius | 46px / 10px |
| Main button height / radius | 46px / 9px |
| Internal tab / Home tab | 46px / 52px |
| Table font / cell padding | 13px / 8px |
| Bottom navigation | 60px; icon 18px; label 11px |
| Standard / large modal max width | 360px / 650px |

## वापरण्याचे नियम
1. नवीन पेजने `design-tokens.css`, `common-components.css`, `common-nav.css` लोड करावेत.
2. नवीन reusable घटकांसाठी `ow-*` classes वापरावेत; पेजनिहाय नवीन मापे बनवू नयेत.
3. माप बदलायचे असल्यास प्रथम `design-tokens.css` मधील संबंधित token बदला; component CSS मध्ये duplicate hard-coded values टाळा.
4. जुन्या पेजमधील legacy CSS/inline styles या टप्प्यात जबरदस्तीने migrate केलेले नाहीत. प्रत्येक पेज migrate करण्यापूर्वी screenshot/functional review व मंजुरी आवश्यक.
5. Home Page header, Dark Theme pages, Bill Wizard, Pay Fixation reports/print, MB reports/print यांचे विशेष वर्तन जतन करावे.
6. MB Register व Pay Fixation calculations, Firebase/backend, localStorage keys, data flow किंवा existing business logic बदलू नये.
7. Responsive तपासणी: 360px, 390px, 412px; horizontal overflow, clipped controls, scroll access तपासणे.

## या टप्प्यात केलेले
- 15 HTML पेजेसमध्ये नवीन tokens व opt-in component stylesheet चे links जोडले.
- `design-tokens.css`, `common-components.css`, `PAGE-TEMPLATE.html` जोडले.
- जुने selectors overwrite न करता नवीन classes `ow-*` prefix ने स्वतंत्र ठेवल्या.

## मर्यादा / पुढील काम
ही पायाभरणी आहे; 15 पेजेसमधील जुने CSS नियम अजून पूर्णपणे एका component system मध्ये migrate केलेले नाहीत. त्यासाठी प्रत्येक पेजची दृश्य/कार्यात्मक तुलना करून टप्प्याटप्प्याने migration करणे आवश्यक आहे. ZIP integrity आणि stylesheet references तपासणे म्हणजे प्रत्यक्ष browser visual testing नव्हे.
