
/*
 * Office Work — Global Text-Only Notification System (v59)
 * सर्व पेजसाठी एकच सामायिक Notification सुविधा.
 * फक्त रंगीत मजकूर; कोणताही बॉक्स किंवा Background नाही.
 * मागील स्क्रीन Blur; 3 सेकंदांनी संदेश व Blur बंद.
 */
(function (window, document) {
  'use strict';

  if (window.owNotify && window.owNotify.__owGlobalNotificationV59) return;

  var activeTimer = null;
  var activeRoot = null;
  var DEFAULT_DURATION = 3000;

  function inferType(message) {
    var value = String(message == null ? '' : message);

    if (/(यशस्वीरित्या|यशस्वी|जतन झाली|जतन झाले|सेव्ह झाले|सेव्ह झाला|जोडला आहे|पूर्ण झाले|रेकॉर्ड झाला|नोंद झाली|Update झाली|Reset झाला|दिल्या|हस्तांतरित|तयार झाली|तयार झाला|अपलोड पूर्ण)/i.test(value))
      return 'success';

    if (/(आधीपासून|प्रलंबित|खात्री|तपासा|पुन्हा प्रयत्न|निवडा|टाका|भरा|असावा|असावी)/i.test(value))
      return 'warning';

    if (/(चुकी|त्रुटी|अडचण|सापडला नाही|उपलब्ध नाही|करता आला नाही|करता आली नाही|जुळत नाही|नाकारली|नाकारला|नाही|परवानगी|कमी असावी|आवश्यक|Reject)/i.test(value))
      return 'error';

    return 'info';
  }

  function ensureStyles() {
    if (document.getElementById('ow-global-notification-style-v59')) return;

    var style = document.createElement('style');
    style.id = 'ow-global-notification-style-v59';

    style.textContent = [
      '#ow-global-notification-blur-v59{position:fixed;inset:0;z-index:2147483000;background:transparent;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);pointer-events:none;}',
      '#ow-global-notification-text-v59{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483001;width:max-content;max-width:92vw;padding:0;margin:0;border:0;border-radius:0;background:transparent;box-shadow:none;text-align:center;font-family:inherit;font-size:clamp(20px,5.2vw,28px);font-weight:800;line-height:1.35;letter-spacing:.1px;overflow-wrap:anywhere;pointer-events:none;opacity:0;animation:owGlobalNotificationAppearV59 .16s ease-out forwards;}',
      '#ow-global-notification-text-v59.ow-notification-success{color:#16a34a;}',
      '#ow-global-notification-text-v59.ow-notification-error{color:#dc2626;}',
      '#ow-global-notification-text-v59.ow-notification-warning{color:#d97706;}',
      '#ow-global-notification-text-v59.ow-notification-info{color:#2563eb;}',
      '@keyframes owGlobalNotificationAppearV59{to{opacity:1;}}',
      '@media(prefers-reduced-motion:reduce){#ow-global-notification-text-v59{animation:none;opacity:1;}}'
    ].join('\n');

    (document.head || document.documentElement).appendChild(style);
  }

  function removeActive() {
    if (activeTimer) {
      window.clearTimeout(activeTimer);
      activeTimer = null;
    }

    if (activeRoot && activeRoot.parentNode) {
      activeRoot.parentNode.removeChild(activeRoot);
    }

    activeRoot = null;
  }

  function owNotify(message, type, duration) {
    var text = String(message == null ? '' : message).trim();
    if (!text) return;

    ensureStyles();
    removeActive();

    var status = /^(success|error|warning|info)$/.test(type)
      ? type
      : inferType(text);

    var wait = Number(duration);
    if (!Number.isFinite(wait) || wait <= 0) wait = DEFAULT_DURATION;

    // Master Rule: सामान्य संदेश नेहमी 3 सेकंद.
    wait = DEFAULT_DURATION;

    var root = document.createElement('div');
    root.id = 'ow-global-notification-root-v59';
    root.setAttribute('data-ow-notification', status);

    var blur = document.createElement('div');
    blur.id = 'ow-global-notification-blur-v59';
    blur.setAttribute('aria-hidden', 'true');

    var label = document.createElement('div');
    label.id = 'ow-global-notification-text-v59';
    label.className = 'ow-notification-' + status;
    label.setAttribute('role', status === 'error' ? 'alert' : 'status');
    label.setAttribute('aria-live', status === 'error' ? 'assertive' : 'polite');
    label.textContent = text;

    root.appendChild(blur);
    root.appendChild(label);

    (document.body || document.documentElement).appendChild(root);
    activeRoot = root;

    activeTimer = window.setTimeout(function () {
      removeActive();
    }, wait);
  }

  owNotify.__owGlobalNotificationV59 = true;
  window.owNotify = owNotify;

})(window, document);
