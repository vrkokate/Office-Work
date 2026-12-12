
/*
 * Office Work — Global One-Line Notification System (v68)
 * Green / red / orange / blue banner; one line on mobile; 3-second auto-dismiss.
 * No screen blur, no dim layer, no notification card behind the text.
 * The original page remains visible and usable beneath the banner.
 */
(function (window, document) {
  'use strict';

  if (window.owNotify && window.owNotify.__owGlobalNotificationV68) return;

  var activeBanner = null;
  var activeTimer = null;
  var DEFAULT_DURATION = 3000;
  var STYLE_ID = 'ow-global-notification-style-v68';

  function inferType(message) {
    var value = String(message == null ? '' : message).trim();

    if (/(यशस्वीरित्या|यशस्वी|जतन झाली|जतन झाले|सेव्ह झाले|सेव्ह झाला|हस्तांतरित|मंजूर झाली|मंजूर झाले|अपडेट झाले|अपडेट झाली|हटवली|हटवले|जोडला आहे|पूर्ण झाले|पूर्ण झाली|नोंद झाली|रेकॉर्ड झाला|अपलोड पूर्ण|प्रिंट तयार)/i.test(value)) {
      return 'success';
    }
    if (/(चुकी|त्रुटी|अडचण|सापडला नाही|सापडली नाही|उपलब्ध नाही|करता आला नाही|करता आली नाही|जुळत नाही|नाकारली|नाकारला|दुबार|आधीच नोंद|failed|error|अपयशी|अयशस्वी)/i.test(value)) {
      return 'error';
    }
    if (/(कृपया|आवश्यक|निवडा|टाका|भरा|तपासा|पुन्हा प्रयत्न|किमान|योग्य|प्रलंबित|खात्री|बाकी आहे|बाकी आहेत)/i.test(value)) {
      return 'warning';
    }
    return 'info';
  }

  function ensureStyles() {
    if (document.getElementById(STYLE_ID)) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      '#ow-global-notification-v68{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:2147483001;display:flex;align-items:center;gap:9px;box-sizing:border-box;width:calc(100vw - 24px);max-width:620px;min-height:50px;padding:8px 10px;margin:0;border:0;border-radius:9px;color:#fff;box-shadow:0 5px 16px rgba(0,0,0,.22);font-family:inherit;opacity:0;animation:owNotificationEnterV68 .14s ease-out forwards;pointer-events:auto;-webkit-font-smoothing:antialiased;}',
      '#ow-global-notification-v68.ow-notification-success{background:#218838;}',
      '#ow-global-notification-v68.ow-notification-error{background:#d62828;}',
      '#ow-global-notification-v68.ow-notification-warning{background:#ed7d00;}',
      '#ow-global-notification-v68.ow-notification-info{background:#1455a5;}',
      '#ow-global-notification-v68 .ow-notification-icon{display:flex;flex:0 0 28px;align-items:center;justify-content:center;width:28px;height:28px;box-sizing:border-box;border-radius:50%;background:#fff;font-family:Arial,sans-serif;font-size:19px;font-weight:900;line-height:1;}',
      '#ow-global-notification-v68.ow-notification-success .ow-notification-icon{color:#218838;}',
      '#ow-global-notification-v68.ow-notification-error .ow-notification-icon{color:#d62828;}',
      '#ow-global-notification-v68.ow-notification-warning .ow-notification-icon{color:#ed7d00;}',
      '#ow-global-notification-v68.ow-notification-info .ow-notification-icon{color:#1455a5;}',
      '#ow-global-notification-v68 .ow-notification-message{display:block;flex:1 1 auto;min-width:0;width:100%;margin:0;padding:0;color:#fff;font-family:inherit;font-size:15px;font-weight:800;line-height:1.15;text-align:center;white-space:nowrap!important;word-break:keep-all;overflow:hidden;text-overflow:ellipsis;}',
      '#ow-global-notification-v68 .ow-notification-close{display:flex;flex:0 0 25px;align-items:center;justify-content:center;width:25px;height:30px;min-width:25px;min-height:30px;margin:0;padding:0;border:0;border-radius:4px;background:transparent;color:#fff;font-family:Arial,sans-serif;font-size:26px;font-weight:400;line-height:1;cursor:pointer;-webkit-tap-highlight-color:transparent;}',
      '#ow-global-notification-v68 .ow-notification-close:focus-visible{outline:2px solid #fff;outline-offset:2px;}',
      '@keyframes owNotificationEnterV68{to{opacity:1;}}',
      '@media(max-width:380px){#ow-global-notification-v68{gap:6px;padding:7px 8px;min-height:46px;}#ow-global-notification-v68 .ow-notification-icon{flex-basis:25px;width:25px;height:25px;font-size:17px;}#ow-global-notification-v68 .ow-notification-close{flex-basis:22px;width:22px;min-width:22px;font-size:24px;}}',
      '@media(prefers-reduced-motion:reduce){#ow-global-notification-v68{animation:none;opacity:1;}}'
    ].join('\n');

    (document.head || document.documentElement).appendChild(style);
  }

  function removeActive() {
    if (activeTimer) {
      window.clearTimeout(activeTimer);
      activeTimer = null;
    }
    if (activeBanner && activeBanner.parentNode) {
      activeBanner.parentNode.removeChild(activeBanner);
    }
    activeBanner = null;
  }

  function fitMessageToOneLine(messageNode) {
    if (!messageNode) return;

    var initial = Math.min(15, Math.max(11, Math.round((window.innerWidth || 360) * 0.041)));
    var minimum = 9.5;
    var size = initial;
    messageNode.style.fontSize = size + 'px';

    // Reduce text size only as much as needed to keep the entire message on one line.
    // Ellipsis remains a final safeguard for unusually long dynamic error messages.
    var attempts = 0;
    while (messageNode.scrollWidth > messageNode.clientWidth + 1 && size > minimum && attempts < 16) {
      size = Math.max(minimum, size - 0.5);
      messageNode.style.fontSize = size + 'px';
      attempts += 1;
    }
    messageNode.style.textOverflow = messageNode.scrollWidth > messageNode.clientWidth + 1 ? 'ellipsis' : 'clip';
  }

  function owNotify(message, type) {
    var text = String(message == null ? '' : message).replace(/[\r\n\t]+/g, ' ').replace(/\s{2,}/g, ' ').trim();
    if (!text) return;

    ensureStyles();
    removeActive();

    var status = /^(success|error|warning|info)$/.test(String(type || '').toLowerCase())
      ? String(type).toLowerCase()
      : inferType(text);

    var symbols = { success: '✓', error: '×', warning: '!', info: 'i' };
    var banner = document.createElement('div');
    banner.id = 'ow-global-notification-v68';
    banner.className = 'ow-notification-' + status;
    banner.setAttribute('data-ow-notification', status);
    banner.setAttribute('role', status === 'error' ? 'alert' : 'status');
    banner.setAttribute('aria-live', status === 'error' ? 'assertive' : 'polite');

    var icon = document.createElement('span');
    icon.className = 'ow-notification-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = symbols[status];

    var messageNode = document.createElement('span');
    messageNode.className = 'ow-notification-message';
    messageNode.textContent = text;
    messageNode.title = text;

    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'ow-notification-close';
    close.setAttribute('aria-label', 'सूचना बंद करा');
    close.setAttribute('title', 'बंद करा');
    close.textContent = '×';
    close.addEventListener('click', removeActive);

    banner.appendChild(icon);
    banner.appendChild(messageNode);
    banner.appendChild(close);
    (document.body || document.documentElement).appendChild(banner);
    activeBanner = banner;

    // Wait for layout before measuring; keep the message on exactly one line on mobile.
    window.requestAnimationFrame(function () {
      if (activeBanner === banner) fitMessageToOneLine(messageNode);
    });

    activeTimer = window.setTimeout(removeActive, DEFAULT_DURATION);
  }

  owNotify.__owGlobalNotificationV68 = true;
  owNotify.inferType = inferType;
  owNotify.success = function (message) { owNotify(message, 'success'); };
  owNotify.error = function (message) { owNotify(message, 'error'); };
  owNotify.warning = function (message) { owNotify(message, 'warning'); };
  owNotify.info = function (message) { owNotify(message, 'info'); };
  window.owNotify = owNotify;

  // Route legacy browser alerts to the shared banner. confirm()/prompt() are untouched.
  window.alert = function (message) {
    owNotify(message == null ? '' : String(message));
  };
})(window, document);
