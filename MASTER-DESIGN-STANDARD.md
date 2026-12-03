
# OFFICE WORK
# MASTER DESIGN STANDARD

Version: 1.0
Status: Design Standard

## 1. मुख्य नियम

1. सर्व पेजचे डिझाइन एकसारखे असावे.
2. सर्व पेजसाठी common-page.css वापरावे.
3. मंजूर Home Page हे मुख्य डिझाइन संदर्भ पेज असेल.
4. कोणतेही मोजमाप बदलण्यापूर्वी मंजुरी घ्यावी.
5. MB Register आणि Pay Fixation मधील अंतर्गत कोड, गणना व कार्यपद्धती परवानगीशिवाय बदलू नये.
6. Backend/Firebase सध्या लागू करू नये.

## 2. मुख्य रंग

| घटक | रंग |
|---|---|
| Page Background | #F0F2F5 |
| Primary Blue | #0D47A1 |
| Dark Blue | #083578 |
| White Card | #FFFFFF |
| Main Text | #212121 |
| Muted Text | #6C757D |
| Border | #D9DEE5 |
| Reset Button | #607D8B |
| Logout Button | #FF4D4D |

## 3. निश्चित मोजमाप

| घटक | मोजमाप |
|---|---|
| Header Height | 56px |
| Back Button Area | 48 x 48px |
| Home Button Area | 48 x 48px |
| Navigation Icon | 28 x 28px |
| Navigation Bar Color | #0D47A1 |
| Navigation Icon Color | #FFFFFF |
| Page Maximum Width | 1000px |
| Page Side Padding | 14px |
| Card Padding | 14px |
| Card Border Radius | 12px |
| Input Height | 46px |
| Input Border Radius | 10px |
| Button Height | 46px |
| Button Border Radius | 9px |
| Tab Height | 60px |
| Tab Gap | 8px |
| Tab Border Radius | 11px |

## 4. Header नियम

1. प्रत्येक अंतर्गत पेजवर Header असावा.
2. Back Button डावीकडे असावे.
3. Page Title मध्यभागी असावे.
4. Home Button उजवीकडे असावे.
5. Back आणि Home बटनांचे मोजमाप समान असावे.
6. Home Page वर अनावश्यक Back/Home Header नसावा.
7. Header ची उंची 56px निश्चित ठेवावी.

## 5. Tab नियम

1. सर्व टॅबची उंची समान असावी.
2. पाच टॅब एका ओळीत बसवण्याचा प्रयत्न करावा.
3. टॅबचे नाव मध्यभागी असावे.
4. टॅबमध्ये अनावश्यक Icons वापरू नयेत.
5. सुरुवातीला कोणताही टॅब Active नसावा.
6. Active Tab चा रंग वेगळा असू शकतो.
7. टॅबचे मोजमाप common-page.css मधून घ्यावे.

## 6. Card / White Box नियम

1. माहितीचा प्रत्येक मुख्य विभाग White Card मध्ये असावा.
2. सर्व Card चे Border Radius समान असावे.
3. सर्व Card मध्ये समान Padding असावे.
4. Card मध्ये अनावश्यक मोठी रिकामी जागा ठेवू नये.
5. एका पेजवरील Card चे डिझाइन दुसऱ्या पेजशी सुसंगत असावे.

## 7. Label आणि Input नियम

1. Label Input च्या वर असावे.
2. Label चा Font Size समान असावा.
3. Input ची उंची 46px असावी.
4. Input ची Border आणि Radius समान असावी.
5. Placeholder स्पष्ट व वाचनीय असावा.
6. आवश्यक माहितीच दाखवावी.

## 8. Button नियम

1. Search आणि Save सारखी मुख्य बटणे निळ्या रंगाची असावीत.
2. Reset बटणाचा रंग #607D8B असावा.
3. Logout बटणाचा रंग #FF4D4D असावा.
4. समान प्रकारच्या बटणांची उंची समान असावी.
5. एका ओळीत दोन बटणे असल्यास उपलब्ध जागा समान वाटून द्यावी.

## 9. Scrolling नियम

1. अनावश्यक Horizontal Scrolling टाळावे.
2. पेजची रुंदी मोबाईल स्क्रीनच्या बाहेर जाऊ नये.
3. आवश्यक तेथेच स्वतंत्र Table Scroll द्यावा.
4. Header शक्यतो वर स्थिर ठेवावा.
5. एका पेजमध्ये अनावश्यक Nested Scrolling ठेवू नये.
6. पेजची उंची सामग्रीनुसार असावी; जबरदस्तीने सर्व पेज एकाच उंचीचे करू नये.

## 10. Navigation नियम

1. Back Button ने मागील योग्य पेज उघडावे.
2. Home Button ने Dashboard/Home उघडावे.
3. प्रत्येक पेजवरील Navigation Link तपासावी.
4. चुकीचे किंवा तुटलेले Link ठेवू नयेत.

## 11. Mobile Responsive नियम

1. 360px, 390px आणि 412px स्क्रीनवर तपासणी करावी.
2. मजकूर कापला जाणार नाही याची काळजी घ्यावी.
3. बटणे स्पर्श करण्यास सोयीची असावीत.
4. आवश्यकतेनुसार Font Size समायोजित करावा.
5. मोबाईलवर अनावश्यक आडवे स्क्रोलिंग नसावे.

## 12. नवीन पेज तयार करण्याची पद्धत

1. प्रथम मंजूर Home Page चे डिझाइन पाहावे.
2. common-page.css जोडावे.
3. Header, Card, Tabs, Labels आणि Buttons यांचे सामायिक वर्ग वापरावेत.
4. त्या पेजची मूळ कार्यक्षमता जतन करावी.
5. मोबाईलवर तपासणी करावी.
6. वापरकर्त्याची मंजुरी घ्यावी.
7. मंजुरीशिवाय इतर पेजवर लागू करू नये.

## 13. अंतिम तपासणी

[ ] रंग समान आहेत.
[ ] Header मोजमाप समान आहे.
[ ] Back/Home बटणे समान आहेत.
[ ] Tabs समान आहेत.
[ ] White Cards समान आहेत.
[ ] Labels आणि Inputs समान आहेत.
[ ] Buttons समान आहेत.
[ ] मोबाईल Layout योग्य आहे.
[ ] Navigation योग्य आहे.
[ ] मूळ कार्यक्षमता सुरक्षित आहे.

## 14. सर्वोच्च नियम

या नियमावलीत बदल करण्यापूर्वी वापरकर्त्याची स्पष्ट मंजुरी घेणे आवश्यक आहे.

प्रत्येक नवीन पेज आणि भविष्यातील अपडेटसाठी हीच Master Design Standard वापरावी.


## रंग, Font, Icon आणि Modal – मंजूर प्रमाण (2026-12-02)
- मुख्य निळा: #0D47A1; गडद निळा: #083578.
- Success: #2E7D32; Danger: #D32F2F; Cancel: #607D8B; Bottom Navigation active: #F57C00.
- सामान्य मराठी Font stack: Noto Sans Devanagari, Nirmala UI, Segoe UI, Arial, sans-serif.
- Header icons 28px; सामान्य navigation icons 18px (विद्यमान भूमिका कायम).
- सामान्य custom alert/modal कमाल रुंदी 360px; मोठ्या form modal साठी 650px पर्यंत.
- User Management आणि Profile यांचा स्वतंत्र Dark Theme कायम.
- Browser native alert()/confirm()/prompt() बदललेले नाहीत.
- Bill Register चे स्वतंत्र modal/toast आणि पेज-विशिष्ट theme कार्यपद्धती जतन.
