/* =========================================================
   feedback.js — the feedback page.
   Loaded only on feedback.html and feedback-hi.html.

   It writes an email to Raushan Kumar with the page, the kind
   of problem and the message in it, and it never fails silently:
   after the button is pressed the page always shows the address
   in plain text, the whole message, and a link that opens the
   email again, so the message can still be sent by hand.

   Nothing is sent from this page and nothing is stored on it.
   ========================================================= */
(function (global) {
"use strict";

  var form = document.getElementById('feedbackForm');
  if (!form) { return; }

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';
  function hi() { return LANG === 'hi'; }

  var TO = (document.body.getAttribute('data-contact-email') || 'raushankumar400@outlook.com').trim();

  var T = hi() ? {
    needMessage: 'पहले नीचे संदेश लिखिए, फिर भेजिए।',
    needKind: 'पहले चुनिए कि बात किस बारे में है।',
    tooLong: 'संदेश बहुत लंबा है। कृपया 1500 अक्षरों में लिखिए।',
    opening: 'आपका ईमेल ऐप खुल रहा है। अगर वह नहीं खुला, तो नीचे लिखा पता और संदेश दिख रहा है, उसे कॉपी करके भेज दीजिए।',
    ready: 'आपका ईमेल तैयार है',
    readyNote: 'आपका ईमेल ऐप खुल गया होगा, और उसमें संदेश पहले से लिखा है। आपको सिर्फ़ भेजना है। अगर ईमेल ऐप नहीं खुला, तो नीचे के पते पर यही संदेश भेज दीजिए।',
    openLink: 'ईमेल फिर से खोलिए',
    addressLabel: 'पता',
    copyLabel: 'संदेश कॉपी कीजिए',
    copied: 'संदेश कॉपी हो गया। अब उसे ईमेल में चिपकाइए।',
    copyFailed: 'कॉपी नहीं हो सका। संदेश नीचे लिखा है, उसे चुनकर कॉपी कीजिए।',
    textLabel: 'आपका संदेश, सादे पाठ में',
    pageLabel: 'पेज',
    kindLabel: 'बात',
    messageLabel: 'संदेश',
    nameLabel: 'नाम',
    emailLabel: 'ईमेल',
    fromLine: 'यह संदेश वेबसाइट के प्रतिक्रिया वाले पेज से भेजा गया है।',
    subjectPrefix: 'वेबसाइट पर सुझाव'
  } : {
    needMessage: 'Write your message first, then press the button.',
    needKind: 'Choose what your message is about first.',
    tooLong: 'That message is too long. Please keep it to 1500 characters.',
    opening: 'Opening your email app. If it did not open, the address and the message are shown below, ready to copy.',
    ready: 'Your email is ready to send',
    readyNote: 'Your email app should have opened with the message already written. You only have to press Send. If it did not open, send the same message to the address below.',
    openLink: 'Open the email again',
    addressLabel: 'Address',
    copyLabel: 'Copy the message',
    copied: 'The message has been copied. Paste it into an email.',
    copyFailed: 'The copy did not work. The message is written below; select it and copy it.',
    textLabel: 'Your message, as plain text',
    pageLabel: 'Page',
    kindLabel: 'About',
    messageLabel: 'Message',
    nameLabel: 'Name',
    emailLabel: 'Email',
    fromLine: 'This message was sent from the feedback page of the website.',
    subjectPrefix: 'Website feedback'
  };

  var pageEl = document.getElementById('fbPage');
  var pageOther = document.getElementById('fbPageOther');
  var messageEl = document.getElementById('fbMessage');
  var nameEl = document.getElementById('fbName');
  var emailEl = document.getElementById('fbEmail');
  var statusEl = document.getElementById('fbStatus');
  var handoff = document.getElementById('fbHandoff');
  var handoffLink = document.getElementById('fbMailto');
  var handoffText = document.getElementById('fbText');
  var addressEl = document.getElementById('fbAddress');
  var copyBtn = document.getElementById('fbCopy');
  var heading = document.getElementById('fbHandoffTitle');

  /* One live region on this page: the status line under the button.
     It is announced once, and it stays there for anyone reading the page. */
  function say(text) {
    if (statusEl) { statusEl.textContent = text; }
  }

  function kind() {
    var picked = form.querySelector('input[name="kind"]:checked');
    return picked ? picked.value : '';
  }

  function pageName() {
    var value = pageEl ? pageEl.value : '';
    if (value === 'other' && pageOther && pageOther.value.trim()) {
      return pageOther.value.trim();
    }
    return value || (hi() ? 'पता नहीं' : 'not said');
  }

  function compose() {
    var lines = [];
    lines.push(T.pageLabel + ': ' + pageName());
    lines.push(T.kindLabel + ': ' + kind());
    lines.push('');
    lines.push(T.messageLabel + ':');
    lines.push(messageEl ? messageEl.value.trim() : '');
    if (nameEl && nameEl.value.trim()) { lines.push(''); lines.push(T.nameLabel + ': ' + nameEl.value.trim()); }
    if (emailEl && emailEl.value.trim()) { lines.push(T.emailLabel + ': ' + emailEl.value.trim()); }
    lines.push('');
    lines.push(T.fromLine);
    return lines.join('\n');
  }

  function mailto(subject, body) {
    return 'mailto:' + TO + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  }

  function showHandoff(subject, body) {
    if (addressEl) { addressEl.textContent = TO; }
    if (handoffLink) {
      handoffLink.href = mailto(subject, body);
      handoffLink.textContent = T.openLink + ': ' + TO;
    }
    if (handoffText) { handoffText.value = body; }
    if (handoff) { handoff.hidden = false; }
    if (heading) { heading.focus(); }
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (!kind()) {
      say(T.needKind);
      var firstKind = form.querySelector('input[name="kind"]');
      if (firstKind) { firstKind.focus(); }
      return;
    }
    if (!messageEl || !messageEl.value.trim()) {
      say(T.needMessage);
      if (messageEl) { messageEl.focus(); }
      return;
    }
    if (messageEl.value.length > 1500) {
      say(T.tooLong);
      messageEl.focus();
      return;
    }

    var subject = T.subjectPrefix + ': ' + kind() + ' \u2014 ' + pageName();
    var body = compose();
    say(T.opening);
    global.location.href = mailto(subject, body);
    showHandoff(subject, body);
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = handoffText ? handoffText.value : '';
      function done() { say(T.copied); }
      function failed() { say(T.copyFailed); if (handoffText) { handoffText.focus(); handoffText.select(); } }
      if (global.navigator && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(failed);
        return;
      }
      try {
        handoffText.focus();
        handoffText.select();
        var ok = document.execCommand('copy');
        if (ok) { done(); } else { failed(); }
      } catch (e) { failed(); }
    });
  }

  /* The "other page" box is only useful once "Something else" is chosen,
     so it is shown then and hidden the rest of the time. */
  var pageOtherField = document.getElementById('fbPageOtherField');
  if (pageEl && pageOther) {
    var syncOther = function () {
      var show = pageEl.value === 'other';
      if (pageOtherField) { pageOtherField.hidden = !show; }
      pageOther.hidden = false;
      if (!show) { pageOther.value = ''; }
    };
    pageEl.addEventListener('change', syncOther);
    syncOther();
  }
})(typeof window !== 'undefined' ? window : this);
