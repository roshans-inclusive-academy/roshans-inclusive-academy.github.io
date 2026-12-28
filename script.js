/* =========================================================
   Raushan Kumar — portfolio script
   One script for the English pages and the Hindi pages.
   It reads the page language from <html lang>.
   No eval, no libraries. Everything degrades to something
   useful if JavaScript is off.
   ========================================================= */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'en').toLowerCase().indexOf('hi') === 0 ? 'hi' : 'en';

  var T = {
    en: {
      darkOn: 'Dark theme on.',
      lightOn: 'Light theme on.',
      darkLabel: 'Dark theme',
      lightLabel: 'Light theme',
      contrastOn: 'High contrast on.',
      contrastOff: 'Normal colours on.',
      contrastLabel: 'High contrast',
      contrastLabelOn: 'Normal colours',
      textLargest: 'Text is already at its largest.',
      textSmallest: 'Text is already at its smallest.',
      textSize: 'Text size %d percent.',
      speechOn: 'Spoken feedback on.',
      speechOff: 'Spoken feedback off.',
      speechCant: 'This browser cannot speak text aloud. Your screen reader will still read everything.',
      printMsg: 'Opening the print dialog. Choose Save as PDF to get a one-page CV.',
      calcTypeFirst: 'Type a sum first, for example 12 times 4.',
      calcResult: 'Result %s.',
      calcCleared: 'Cleared.',
      calcAllowed: 'Only numbers, plus, minus, multiply, divide, percent and brackets can be used.',
      calcNothing: 'Nothing to calculate yet.',
      calcBracket: 'A bracket is not closed.',
      calcStops: 'The expression stops before a number.',
      calcBadNumber: '"%s" is not a valid number.',
      calcUnexpected: 'There is an unexpected character at position %d.',
      calcDivZero: 'Cannot divide by zero.',
      calcTooLarge: 'That result is too large to show.',
      calcFailed: 'That expression could not be calculated.',
      dictTypeWord: 'Type a word first.',
      dictOneWord: 'Please type a single English word using letters only.',
      dictSearching: 'Searching for %s.',
      dictFoundOnline: 'Definition of %s found online.',
      dictFoundOffline: 'Definition of %s found in the offline list.',
      dictNoOffline: 'No offline entry for %s.',
      dictMeaning: 'Meaning',
      dictExample: ' Example: ',
      dictSourceOnline: 'Source: online dictionary, powered by Wiktionary (CC BY-SA 3.0), through the Free Dictionary API.',
      dictAboutApi: 'About the Free Dictionary API',
      dictSourceOffline: 'Source: the built-in offline list on this page, which holds %d words.',
      dictNotFound: 'There is no entry for "%s" in the offline list, and the online dictionary could not be reached. The offline list holds %d common English words. Check the spelling, or try again when you are connected to the internet.',
      dictPronounce: 'Pronunciation recording of %s',
      dictSearchingText: 'Searching…',
      errPrefix: 'Error: ',
      errName: 'Please enter your full name.',
      errAgeEmpty: 'Please enter your age.',
      errAgeRange: 'Please enter an age between 5 and 120.',
      errEmailEmpty: 'Please enter your email address.',
      errEmailBad: 'That email address does not look complete. It should look like name@example.com.',
      errPhoneEmpty: 'Please enter your phone number.',
      errPhoneDigits: 'Please enter a phone number with 7 to 15 digits.',
      errLevel: 'Please choose a level.',
      errMode: 'Please choose online or in person.',
      formOne: 'One field needs attention. ',
      formMany: '%d fields need attention. ',
      formReady: 'Your message is ready. Opening your email app now. If nothing opens, a link and the message text are below the form.',
      formReadyShort: 'Your message is ready. Opening your email app now.',
      copyOne: 'Email address copied: %s.',
      copyBoth: 'Both email addresses copied.',
      copyFail: 'Could not copy. The address is %s.',
      copyFailBoth: 'Could not copy. The addresses are %s.',
      copied: 'Copied',
      emailSubject: 'English class admission - ',
      emailHello: 'Hello Raushan,',
      emailIntro: 'I would like to join an English class.',
      emailName: 'Name: ',
      emailAge: 'Age: ',
      emailEmail: 'Email: ',
      emailPhone: 'Phone: ',
      emailLevel: 'Level: ',
      emailMode: 'Preferred mode: ',
      emailExp: 'Previous experience with English:',
      emailGoals: 'What I want to learn:',
      emailThanks: 'Thank you.'
    },
    hi: {
      darkOn: 'गहरा रंग चालू।',
      lightOn: 'हल्का रंग चालू।',
      darkLabel: 'गहरा रंग',
      lightLabel: 'हल्का रंग',
      contrastOn: 'अधिक कंट्रास्ट चालू।',
      contrastOff: 'सामान्य रंग चालू।',
      contrastLabel: 'अधिक कंट्रास्ट',
      contrastLabelOn: 'सामान्य रंग',
      textLargest: 'अक्षर अब सबसे बड़े हैं।',
      textSmallest: 'अक्षर अब सबसे छोटे हैं।',
      textSize: 'अक्षरों का आकार %d प्रतिशत।',
      speechOn: 'आवाज़ में सुनाना चालू।',
      speechOff: 'आवाज़ में सुनाना बंद।',
      speechCant: 'यह ब्राउज़र आवाज़ में नहीं पढ़ सकता। आपका स्क्रीन रीडर सब पढ़ता रहेगा।',
      printMsg: 'प्रिंट विंडो खुल रही है। एक पेज का CV चाहिए तो Save as PDF चुनिए।',
      calcTypeFirst: 'पहले गणित लिखिए, जैसे 12 गुणा 4।',
      calcResult: 'नतीजा %s।',
      calcCleared: 'साफ़ कर दिया।',
      calcAllowed: 'सिर्फ़ अंक, जोड़, घटाना, गुणा, भाग, प्रतिशत और कोष्ठक चलेंगे।',
      calcNothing: 'अभी कुछ लिखा नहीं है।',
      calcBracket: 'एक कोष्ठक बंद नहीं हुआ।',
      calcStops: 'गणित किसी अंक से पहले ही रुक गया।',
      calcBadNumber: '"%s" सही अंक नहीं है।',
      calcUnexpected: 'स्थान %d पर कोई अनचाहा अक्षर है।',
      calcDivZero: 'शून्य से भाग नहीं दे सकते।',
      calcTooLarge: 'यह नतीजा दिखाने के लिए बहुत बड़ा है।',
      calcFailed: 'यह गणित हल नहीं हो सका।',
      dictTypeWord: 'पहले कोई शब्द लिखिए।',
      dictOneWord: 'सिर्फ़ अंग्रेज़ी अक्षरों में एक शब्द लिखिए।',
      dictSearching: '%s खोजा जा रहा है।',
      dictFoundOnline: '%s का अर्थ ऑनलाइन मिल गया।',
      dictFoundOffline: '%s का अर्थ ऑफ़लाइन सूची में मिल गया।',
      dictNoOffline: '%s ऑफ़लाइन सूची में नहीं है।',
      dictMeaning: 'अर्थ',
      dictExample: ' उदाहरण: ',
      dictSourceOnline: 'स्रोत: ऑनलाइन शब्दकोश, Wiktionary (CC BY-SA 3.0) के डेटा से, Free Dictionary API के ज़रिए।',
      dictAboutApi: 'Free Dictionary API के बारे में',
      dictSourceOffline: 'स्रोत: इस पेज में बनी ऑफ़लाइन सूची, जिसमें %d शब्द हैं।',
      dictNotFound: '"%s" ऑफ़लाइन सूची में नहीं है, और ऑनलाइन शब्दकोश तक नहीं पहुँच सके। ऑफ़लाइन सूची में %d आम अंग्रेज़ी शब्द हैं। वर्तनी देखिए, या इंटरनेट से जुड़कर फिर कोशिश कीजिए।',
      dictPronounce: '%s के उच्चारण की रिकॉर्डिंग',
      dictSearchingText: 'खोज रहे हैं…',
      errPrefix: 'ग़लती: ',
      errName: 'अपना पूरा नाम लिखिए।',
      errAgeEmpty: 'अपनी उम्र लिखिए।',
      errAgeRange: '5 से 120 के बीच उम्र लिखिए।',
      errEmailEmpty: 'अपना ईमेल पता लिखिए।',
      errEmailBad: 'यह ईमेल पता पूरा नहीं लगता। यह ऐसा होना चाहिए: name@example.com।',
      errPhoneEmpty: 'अपना फ़ोन नंबर लिखिए।',
      errPhoneDigits: 'फ़ोन नंबर में 7 से 15 अंक होने चाहिए।',
      errLevel: 'स्तर चुनिए।',
      errMode: 'ऑनलाइन या दिल्ली में, इनमें से एक चुनिए।',
      formOne: 'एक खाना ठीक करना है। ',
      formMany: '%d खाने ठीक करने हैं। ',
      formReady: 'आपका संदेश तैयार है। ईमेल ऐप खुल रहा है। अगर न खुले, तो फ़ॉर्म के नीचे लिंक और संदेश का पाठ है।',
      formReadyShort: 'आपका संदेश तैयार है। ईमेल ऐप खुल रहा है।',
      copyOne: 'ईमेल पता कॉपी हो गया: %s।',
      copyBoth: 'दोनों ईमेल पते कॉपी हो गए।',
      copyFail: 'कॉपी नहीं हो सका। पता है %s।',
      copyFailBoth: 'कॉपी नहीं हो सका। पते हैं %s।',
      copied: 'कॉपी हुआ',
      emailSubject: 'अंग्रेज़ी क्लास में दाख़िला - ',
      emailHello: 'नमस्ते रौशन जी,',
      emailIntro: 'मैं अंग्रेज़ी क्लास में दाख़िला लेना चाहता/चाहती हूँ।',
      emailName: 'नाम (Name): ',
      emailAge: 'उम्र (Age): ',
      emailEmail: 'ईमेल (Email): ',
      emailPhone: 'फ़ोन (Phone): ',
      emailLevel: 'स्तर (Level): ',
      emailMode: 'क्लास का तरीका (Mode): ',
      emailExp: 'पहले अंग्रेज़ी का अनुभव (Previous experience):',
      emailGoals: 'मैं क्या सीखना चाहता/चाहती हूँ (What I want to learn):',
      emailThanks: 'धन्यवाद।'
    }
  }[LANG];

  function format(text) {
    var args = Array.prototype.slice.call(arguments, 1);
    var i = 0;
    return String(text).replace(/%[sd]/g, function () {
      var value = args[i];
      i += 1;
      return String(value);
    });
  }

  /* ---------- Storage that never throws (private mode, file://) ---------- */
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- One polite live region for UI feedback ---------- */
  var statusEl = document.getElementById('status');
  var speechOn = false;

  function announce(message) {
    if (!statusEl) return;
    if (statusEl.textContent === message) {
      statusEl.textContent = '';
      window.setTimeout(function () { statusEl.textContent = message; }, 60);
    } else {
      statusEl.textContent = message;
    }
    if (speechOn) speak(message);
  }

  /* Other scripts on the site (the resume builder, the student links page)
     can ask for spoken feedback without writing to the live region twice. */
  window.rkSpeak = function (message) {
    if (speechOn) { speak(message); }
  };

  /* The games pages use the same polite live region and the same spoken
     feedback switch, so nothing ever talks over itself. */
  window.rkAnnounce = announce;

  function speak(text) {
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = LANG === 'hi' ? 'hi-IN' : 'en-IN';
      u.rate = 1;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  /* =========================================================
     Theme and text size — both are remembered between visits
     ========================================================= */
  var root = document.documentElement;
  var themeBtn = document.getElementById('toggleTheme');
  var incBtn = document.getElementById('incFont');
  var decBtn = document.getElementById('decFont');
  var speechBtn = document.getElementById('toggleSpeech');
  var printBtn = document.getElementById('printBtn');

  function currentTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function paintThemeButton() {
    if (!themeBtn) return;
    var dark = currentTheme() === 'dark';
    themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    themeBtn.textContent = dark ? T.lightLabel : T.darkLabel;
  }

  if (themeBtn) {
    paintThemeButton();
    themeBtn.addEventListener('click', function () {
      var next = currentTheme() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      store.set('rk-theme', next);
      paintThemeButton();
      announce(next === 'dark' ? T.darkOn : T.lightOn);
    });
  }

  /* High contrast: a third display choice, remembered like the others. */
  var contrastBtn = document.getElementById('toggleContrast');

  function currentContrast() {
    return root.getAttribute('data-contrast') === 'high' ? 'high' : 'normal';
  }

  function paintContrastButton() {
    if (!contrastBtn) return;
    var high = currentContrast() === 'high';
    contrastBtn.setAttribute('aria-pressed', high ? 'true' : 'false');
    contrastBtn.textContent = high ? T.contrastLabelOn : T.contrastLabel;
  }

  if (contrastBtn) {
    paintContrastButton();
    contrastBtn.addEventListener('click', function () {
      var next = currentContrast() === 'high' ? 'normal' : 'high';
      if (next === 'high') { root.setAttribute('data-contrast', 'high'); }
      else { root.removeAttribute('data-contrast'); }
      store.set('rk-contrast', next);
      paintContrastButton();
      announce(next === 'high' ? T.contrastOn : T.contrastOff);
    });
  }

  /* Text size: 100% to 150% of the visitor's own browser default. */
  var STEPS = [100, 110, 120, 130, 140, 150];
  var stepIndex = 0;

  function readStoredStep() {
    var saved = parseInt(store.get('rk-font'), 10);
    if (isNaN(saved)) return 0;
    var idx = STEPS.indexOf(saved);
    return idx === -1 ? 0 : idx;
  }

  function applyStep(idx) {
    stepIndex = Math.max(0, Math.min(STEPS.length - 1, idx));
    root.style.fontSize = STEPS[stepIndex] + '%';
    store.set('rk-font', String(STEPS[stepIndex]));
  }

  stepIndex = readStoredStep();
  if (incBtn && decBtn) {
    incBtn.addEventListener('click', function () {
      if (stepIndex === STEPS.length - 1) { announce(T.textLargest); return; }
      applyStep(stepIndex + 1);
      announce(format(T.textSize, STEPS[stepIndex]));
    });
    decBtn.addEventListener('click', function () {
      if (stepIndex === 0) { announce(T.textSmallest); return; }
      applyStep(stepIndex - 1);
      announce(format(T.textSize, STEPS[stepIndex]));
    });
  }

  /* ---------- Spoken feedback: off unless the visitor turns it on ---------- */
  if (speechBtn) {
    speechBtn.setAttribute('aria-pressed', 'false');
    speechBtn.addEventListener('click', function () {
      if (!('speechSynthesis' in window)) {
        announce(T.speechCant);
        return;
      }
      speechOn = !speechOn;
      speechBtn.setAttribute('aria-pressed', speechOn ? 'true' : 'false');
      if (!speechOn) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      announce(speechOn ? T.speechOn : T.speechOff);
    });
  }

  /* ---------- Print ---------- */
  if (printBtn) {
    printBtn.addEventListener('click', function () {
      announce(T.printMsg);
      window.print();
    });
  }

  /* =========================================================
     Calculator — a small parser, never eval
     ========================================================= */
  var calcInput = document.getElementById('calcExpression');
  var calcOutput = document.getElementById('calcResult');

  function CalcError(message) { this.message = message; }

  function evaluateExpression(raw) {
    var src = String(raw)
      .replace(/\s+/g, '')
      .replace(/\u00d7/g, '*')   // ×
      .replace(/\u00f7/g, '/')   // ÷
      .replace(/\u2212/g, '-');  // −

    if (!src) throw new CalcError(T.calcNothing);
    if (!/^[0-9+\-*/%().]+$/.test(src)) {
      throw new CalcError(T.calcAllowed);
    }

    var i = 0;
    function peek() { return src.charAt(i); }

    function parseExpression() {
      var value = parseTerm();
      while (peek() === '+' || peek() === '-') {
        var op = src.charAt(i++);
        var right = parseTerm();
        value = op === '+' ? value + right : value - right;
      }
      return value;
    }

    function parseTerm() {
      var value = parseUnary();
      while (peek() === '*' || peek() === '/' || peek() === '%') {
        var op = src.charAt(i++);
        var right = parseUnary();
        if (op === '*') {
          value = value * right;
        } else {
          if (right === 0) throw new CalcError(T.calcDivZero);
          value = op === '/' ? value / right : value % right;
        }
      }
      return value;
    }

    function parseUnary() {
      if (peek() === '-') { i++; return -parseUnary(); }
      if (peek() === '+') { i++; return parseUnary(); }
      return parsePrimary();
    }

    function parsePrimary() {
      if (peek() === '(') {
        i++;
        var inner = parseExpression();
        if (peek() !== ')') throw new CalcError(T.calcBracket);
        i++;
        return inner;
      }
      var start = i;
      while (i < src.length && /[0-9.]/.test(src.charAt(i))) i++;
      if (start === i) throw new CalcError(T.calcStops);
      var numberText = src.slice(start, i);
      if (!/^[0-9]*\.?[0-9]*$/.test(numberText) || numberText === '.') {
        throw new CalcError(format(T.calcBadNumber, numberText));
      }
      return parseFloat(numberText);
    }

    var result = parseExpression();
    if (i < src.length) {
      throw new CalcError(format(T.calcUnexpected, i + 1));
    }
    if (!isFinite(result)) throw new CalcError(T.calcTooLarge);
    return result;
  }

  function tidy(number) {
    if (Number.isInteger(number) && Math.abs(number) < 1e15) return String(number);
    var rounded = Number(number.toPrecision(12));
    return String(rounded);
  }

  function setResult(text) {
    if (calcOutput) calcOutput.textContent = text;
  }

  function calculate() {
    if (!calcInput) return;
    var raw = calcInput.value;
    if (!raw.trim()) { setResult('—'); announce(T.calcTypeFirst); return; }
    try {
      var value = evaluateExpression(raw);
      setResult(tidy(value));
      announce(format(T.calcResult, tidy(value)));
    } catch (err) {
      if (err instanceof CalcError) {
        setResult('Error');
        announce(err.message);
      } else {
        setResult('Error');
        announce(T.calcFailed);
      }
    }
  }

  if (calcInput) {
    calcInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') { event.preventDefault(); calculate(); }
      if (event.key === 'Escape') {
        event.preventDefault();
        calcInput.value = '';
        setResult('—');
        announce(T.calcCleared);
      }
    });
  }

  /* Buttons type into the expression at the caret. */
  Array.prototype.forEach.call(document.querySelectorAll('.calc-btn'), function (btn) {
    btn.addEventListener('click', function () {
      if (!calcInput) return;
      var action = btn.getAttribute('data-action');

      if (action === 'backspace') {
        var s = calcInput.selectionStart;
        var e = calcInput.selectionEnd;
        if (s !== e) {
          calcInput.value = calcInput.value.slice(0, s) + calcInput.value.slice(e);
          calcInput.setSelectionRange(s, s);
        } else if (s > 0) {
          calcInput.value = calcInput.value.slice(0, s - 1) + calcInput.value.slice(s);
          calcInput.setSelectionRange(s - 1, s - 1);
        }
        return;
      }

      var value = btn.getAttribute('data-value');
      if (value === 'C') {
        calcInput.value = '';
        setResult('—');
        announce(T.calcCleared);
        return;
      }
      if (value === '=') { calculate(); return; }

      var start = calcInput.selectionStart;
      var end = calcInput.selectionEnd;
      calcInput.value = calcInput.value.slice(0, start) + value + calcInput.value.slice(end);
      var caret = start + value.length;
      calcInput.setSelectionRange(caret, caret);
    });
  });

  /* =========================================================
     Dictionary — online when it can, built-in list when it cannot
     ========================================================= */
  var OFFLINE_WORDS = {
    "about": "preposition. On the subject of; also, approximately.",
    "above": "preposition. In a higher position than something else.",
    "accept": "verb. To agree to receive something that is offered.",
    "achieve": "verb. To succeed in doing something after effort.",
    "across": "preposition. From one side of something to the other.",
    "admit": "verb. To agree that something is true; to allow someone to enter.",
    "advantage": "noun. Something that helps you or puts you in a better position.",
    "advice": "noun. An opinion about what someone should do.",
    "afford": "verb. To have enough money or time for something.",
    "afraid": "adjective. Feeling fear.",
    "agree": "verb. To have the same opinion as someone else.",
    "allow": "verb. To let someone do something.",
    "almost": "adverb. Nearly, but not completely.",
    "alone": "adjective. Without other people.",
    "already": "adverb. Before now, or sooner than expected.",
    "although": "conjunction. Even though; despite the fact that.",
    "always": "adverb. Every time; at all times.",
    "amount": "noun. How much there is of something.",
    "answer": "noun. A reply to a question. Verb. To reply.",
    "appear": "verb. To come into sight; to seem.",
    "apply": "verb. To ask formally for a job or a place; to put something on a surface.",
    "argue": "verb. To disagree with someone in words.",
    "arrive": "verb. To reach a place.",
    "attend": "verb. To be present at an event or a class.",
    "avoid": "verb. To keep away from something.",
    "aware": "adjective. Knowing that something exists or is happening.",
    "balance": "noun. An equal amount on both sides; steadiness.",
    "believe": "verb. To think that something is true.",
    "belong": "verb. To be the property of someone; to be part of a group.",
    "benefit": "noun. Something that helps you. Verb. To gain from something.",
    "borrow": "verb. To take something for a time and give it back later.",
    "brave": "adjective. Not afraid of danger.",
    "break": "verb. To separate into pieces; to stop working.",
    "bring": "verb. To carry something to a place.",
    "build": "verb. To make something by putting parts together.",
    "buy": "verb. To get something by paying money.",
    "calm": "adjective. Peaceful and not worried.",
    "careful": "adjective. Giving attention so as not to make a mistake.",
    "carry": "verb. To hold something and move it.",
    "cause": "noun. The reason something happens. Verb. To make something happen.",
    "certain": "adjective. Completely sure.",
    "change": "verb. To become different, or to make something different.",
    "cheap": "adjective. Costing little money.",
    "choose": "verb. To pick one thing from several.",
    "claim": "verb. To say that something is true without proof; to ask for something as a right.",
    "clear": "adjective. Easy to see, hear or understand.",
    "collect": "verb. To bring things together.",
    "common": "adjective. Happening often; shared by many people.",
    "compare": "verb. To look at two things to see how they differ.",
    "complete": "adjective. Whole, with nothing missing. Verb. To finish.",
    "confident": "adjective. Sure of yourself and of your ability.",
    "connect": "verb. To join two things together.",
    "consider": "verb. To think about something carefully.",
    "continue": "verb. To keep going without stopping.",
    "control": "verb. To make something do what you want.",
    "correct": "adjective. Right, with no mistakes.",
    "cost": "noun. The amount of money you must pay for something.",
    "courage": "noun. The ability to do something difficult or frightening.",
    "create": "verb. To make something new.",
    "curious": "adjective. Wanting to know or learn about something.",
    "damage": "noun. Harm done to something. Verb. To harm.",
    "decide": "verb. To choose after thinking.",
    "deliver": "verb. To take something to the person or place it is meant for.",
    "depend": "verb. To need someone or something for support.",
    "describe": "verb. To say what someone or something is like.",
    "develop": "verb. To grow, or to become bigger, better or stronger.",
    "difficult": "adjective. Not easy.",
    "discover": "verb. To find something for the first time.",
    "discuss": "verb. To talk about something with other people.",
    "doubt": "noun. A feeling of not being sure.",
    "early": "adjective. Before the usual or expected time.",
    "earn": "verb. To get money by working.",
    "easy": "adjective. Not difficult.",
    "educate": "verb. To teach someone over a period of time.",
    "effort": "noun. The hard work you do to achieve something.",
    "empty": "adjective. With nothing inside.",
    "encourage": "verb. To give someone confidence to do something.",
    "enough": "determiner. As much as is needed.",
    "enter": "verb. To go into a place.",
    "equal": "adjective. The same in size, amount or value.",
    "escape": "verb. To get away from a place or a bad situation.",
    "example": "noun. One thing that shows what a whole group is like.",
    "expect": "verb. To think that something will happen.",
    "expensive": "adjective. Costing a lot of money.",
    "experience": "noun. Knowledge you get from doing something.",
    "explain": "verb. To make something clear so that someone understands it.",
    "fail": "verb. To not succeed.",
    "fair": "adjective. Treating people equally and honestly.",
    "familiar": "adjective. Well known to you.",
    "fault": "noun. Responsibility for a mistake.",
    "fear": "noun. The feeling you have when you are afraid.",
    "finish": "verb. To come to the end of something.",
    "follow": "verb. To go after someone; to do as you are told.",
    "forget": "verb. To be unable to remember.",
    "forgive": "verb. To stop being angry with someone for something they did.",
    "freedom": "noun. The right to do or say what you want.",
    "future": "noun. The time that has not come yet.",
    "gather": "verb. To come together in a group; to collect things.",
    "gentle": "adjective. Kind and careful, not rough.",
    "goal": "noun. Something you want to achieve.",
    "grow": "verb. To become bigger.",
    "habit": "noun. Something you do often, almost without thinking.",
    "handle": "verb. To deal with a situation or a person.",
    "happen": "verb. To take place.",
    "harm": "noun. Damage or injury. Verb. To hurt.",
    "health": "noun. The condition of your body and mind.",
    "honest": "adjective. Telling the truth and not cheating.",
    "hope": "verb. To want something to happen and to think that it may.",
    "improve": "verb. To become better, or to make something better.",
    "include": "verb. To have something as one of its parts.",
    "increase": "verb. To become larger in number or amount.",
    "inform": "verb. To tell someone about something.",
    "invite": "verb. To ask someone to come to an event.",
    "involve": "verb. To include something as a necessary part.",
    "journey": "noun. A trip from one place to another.",
    "judge": "verb. To form an opinion about something.",
    "knowledge": "noun. The facts and understanding you have learned.",
    "language": "noun. The words and rules people use to speak and write.",
    "learn": "verb. To get knowledge or skill by study or practice.",
    "lend": "verb. To give something to someone for a short time.",
    "level": "noun. A height or a standard.",
    "listen": "verb. To give your attention to sound.",
    "lonely": "adjective. Sad because you are alone.",
    "lose": "verb. To no longer have something; to not win.",
    "manage": "verb. To succeed in doing something difficult; to be in charge.",
    "matter": "verb. To be important. Noun. A subject or situation.",
    "measure": "verb. To find the size or amount of something.",
    "memory": "noun. The ability to remember; something you remember.",
    "mention": "verb. To speak or write about something briefly.",
    "mistake": "noun. Something done wrongly.",
    "moment": "noun. A very short period of time.",
    "money": "noun. Coins and notes used to buy things.",
    "month": "noun. One of the twelve parts of a year.",
    "necessary": "adjective. Needed; that must be done.",
    "notice": "verb. To see or become aware of something.",
    "obey": "verb. To do what a rule or a person tells you.",
    "observe": "verb. To watch something carefully.",
    "offer": "verb. To say that you are willing to give or do something.",
    "opinion": "noun. What you think about something.",
    "opportunity": "noun. A chance to do something good.",
    "patient": "adjective. Able to wait calmly without getting angry.",
    "pay": "verb. To give money for something.",
    "peace": "noun. A time without war or trouble; calmness.",
    "permit": "verb. To allow something.",
    "polite": "adjective. Behaving in a kind and correct way towards others.",
    "poor": "adjective. Having very little money.",
    "practice": "noun. Doing something often so as to get better at it.",
    "prefer": "verb. To like one thing more than another.",
    "prepare": "verb. To get ready for something.",
    "prevent": "verb. To stop something from happening.",
    "price": "noun. The amount of money something is sold for.",
    "promise": "verb. To say that you will certainly do something.",
    "protect": "verb. To keep someone or something safe.",
    "proud": "adjective. Pleased about something good that you or others did.",
    "provide": "verb. To give what is needed.",
    "purpose": "noun. The reason for doing something.",
    "question": "noun. A sentence that asks for information.",
    "quiet": "adjective. Making little or no noise.",
    "reach": "verb. To arrive at a place; to stretch out to touch something.",
    "reason": "noun. The cause of something; a fact that explains a belief.",
    "receive": "verb. To get something that is given or sent to you.",
    "recognize": "verb. To know someone or something because you have seen it before.",
    "reduce": "verb. To make smaller in size or amount.",
    "refuse": "verb. To say that you will not do or accept something.",
    "remember": "verb. To keep something in your mind or bring it back to mind.",
    "remind": "verb. To help someone remember something.",
    "respect": "noun. A good opinion of someone; polite treatment of others.",
    "result": "noun. What happens because of something else.",
    "return": "verb. To go back to a place; to give something back.",
    "rich": "adjective. Having a lot of money.",
    "risk": "noun. The chance that something bad will happen.",
    "safe": "adjective. Not in danger.",
    "save": "verb. To keep someone from harm; to keep money for later.",
    "search": "verb. To look carefully for something.",
    "seem": "verb. To appear to be a certain way.",
    "select": "verb. To choose.",
    "sell": "verb. To give something to someone for money.",
    "sense": "noun. The ability to see, hear, smell, taste or touch; good judgement.",
    "separate": "adjective. Not joined together. Verb. To divide.",
    "serious": "adjective. Important and not for joking; very bad.",
    "share": "verb. To give part of something to others; to use together.",
    "short": "adjective. Not long in length or time.",
    "simple": "adjective. Easy to understand or do.",
    "skill": "noun. The ability to do something well, learned by practice.",
    "solve": "verb. To find the answer to a problem.",
    "sorry": "adjective. Feeling sad about something you did or that happened.",
    "speak": "verb. To say words; to talk.",
    "special": "adjective. Different from what is usual, in a good way.",
    "spend": "verb. To use money or time.",
    "stand": "verb. To be on your feet.",
    "strange": "adjective. Unusual or surprising.",
    "strong": "adjective. Having a lot of power or force.",
    "succeed": "verb. To do what you tried to do.",
    "suggest": "verb. To say what you think someone should do.",
    "support": "verb. To help someone; to hold something up.",
    "surprise": "noun. Something you did not expect.",
    "survive": "verb. To stay alive after danger or difficulty.",
    "teach": "verb. To help someone learn.",
    "tend": "verb. To usually do something; to take care of.",
    "thank": "verb. To say that you are grateful.",
    "think": "verb. To use your mind to form ideas or opinions.",
    "time": "noun. The passing of minutes, hours, days and years.",
    "today": "noun. This day.",
    "tomorrow": "noun. The day after today.",
    "trust": "verb. To believe that someone is honest and will not harm you.",
    "truth": "noun. The real facts about something.",
    "understand": "verb. To know the meaning of something.",
    "useful": "adjective. Helping you do or get what you want.",
    "value": "noun. How much something is worth; something important to you.",
    "voice": "noun. The sound you make when you speak.",
    "wait": "verb. To stay until something happens.",
    "warn": "verb. To tell someone about danger or a problem.",
    "waste": "verb. To use something badly or for no purpose.",
    "weak": "adjective. Not strong.",
    "week": "noun. A period of seven days.",
    "welcome": "verb. To greet someone in a friendly way when they arrive.",
    "whole": "adjective. Complete; all of something.",
    "wise": "adjective. Able to make good decisions from experience.",
    "wonder": "verb. To want to know something.",
    "worry": "verb. To feel unhappy because you think something bad may happen.",
    "worth": "adjective. Good enough to be worth the money or the effort.",
    "write": "verb. To make letters or words on paper or a screen.",
    "wrong": "adjective. Not correct.",
    "year": "noun. A period of twelve months.",
    "yesterday": "noun. The day before today.",
    "young": "adjective. Not old."
  };

  var OFFLINE_COUNT = Object.keys(OFFLINE_WORDS).length;
  var DICT_API = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

  var dictInput = document.getElementById('dictWord');
  var dictBtn = document.getElementById('dictSearchBtn');
  var dictResults = document.getElementById('dictResults');
  var offlineCountEl = document.getElementById('offlineCount');

  if (offlineCountEl) offlineCountEl.textContent = String(OFFLINE_COUNT);

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function sourceNote(container, text, linkHref, linkText) {
    var p = el('p', 'source', text + ' ');
    if (linkHref) {
      var a = el('a', null, linkText);
      a.href = linkHref;
      a.rel = 'noopener noreferrer';
      a.target = '_blank';
      p.appendChild(a);
      p.appendChild(document.createTextNode('.'));
    }
    container.appendChild(p);
  }

  function renderOnline(word, entries) {
    dictResults.textContent = '';

    dictResults.appendChild(el('h3', null, word));

    var phonetic = '';
    for (var p = 0; p < entries.length && !phonetic; p++) {
      var ph = entries[p].phonetics || [];
      for (var q = 0; q < ph.length; q++) {
        if (ph[q].text) { phonetic = ph[q].text; break; }
      }
      if (!phonetic && entries[p].phonetic) phonetic = entries[p].phonetic;
    }
    if (phonetic) dictResults.appendChild(el('p', 'phonetic', phonetic));

    var audioUrl = '';
    for (var e = 0; e < entries.length && !audioUrl; e++) {
      var list = entries[e].phonetics || [];
      for (var a = 0; a < list.length; a++) {
        if (list[a].audio) { audioUrl = list[a].audio; break; }
      }
    }
    if (audioUrl) {
      var audio = document.createElement('audio');
      audio.controls = true;
      audio.preload = 'none';
      audio.src = audioUrl;
      audio.setAttribute('aria-label', format(T.dictPronounce, word));
      dictResults.appendChild(audio);
    }

    var meanings = entries[0].meanings || [];
    var list2 = el('dl');
    var shown = 0;

    for (var m = 0; m < meanings.length && shown < 4; m++) {
      var meaning = meanings[m];
      list2.appendChild(el('dt', null, meaning.partOfSpeech || T.dictMeaning));
      var dd = el('dd');
      var defs = el('ul');
      var defsShown = 0;
      var definitions = meaning.definitions || [];
      for (var d = 0; d < definitions.length && defsShown < 3; d++) {
        var item = el('li', null, definitions[d].definition);
        if (definitions[d].example) {
          item.appendChild(el('span', 'example', T.dictExample + definitions[d].example));
        }
        defs.appendChild(item);
        defsShown++;
      }
      dd.appendChild(defs);
      list2.appendChild(dd);
      shown++;
    }
    dictResults.appendChild(list2);

    sourceNote(dictResults, T.dictSourceOnline, 'https://dictionaryapi.dev/', T.dictAboutApi);

    dictResults.focus();
    announce(format(T.dictFoundOnline, word));
  }

  function renderOffline(word) {
    var key = word.toLowerCase();
    var definition = OFFLINE_WORDS[key];

    dictResults.textContent = '';
    dictResults.appendChild(el('h3', null, word));

    if (definition) {
      var dl = el('dl');
      dl.appendChild(el('dt', null, T.dictMeaning));
      dl.appendChild(el('dd', null, definition));
      dictResults.appendChild(dl);
      sourceNote(dictResults, format(T.dictSourceOffline, OFFLINE_COUNT));
      dictResults.focus();
      announce(format(T.dictFoundOffline, word));
    } else {
      dictResults.appendChild(el('p', null, format(T.dictNotFound, word, OFFLINE_COUNT)));
      sourceNote(dictResults, format(T.dictSourceOffline, OFFLINE_COUNT));
      dictResults.focus();
      announce(format(T.dictNoOffline, word));
    }
  }

  function lookupOnline(word) {
    var controller = ('AbortController' in window) ? new AbortController() : null;
    var timer = window.setTimeout(function () {
      if (controller) controller.abort();
    }, 6000);

    return fetch(DICT_API + encodeURIComponent(word), {
      signal: controller ? controller.signal : undefined,
      headers: { 'Accept': 'application/json' }
    }).then(function (response) {
      window.clearTimeout(timer);
      if (response.status === 404) return { notFound: true };
      if (!response.ok) throw new Error('Server returned ' + response.status);
      return response.json().then(function (data) {
        if (!Array.isArray(data) || !data.length) return { notFound: true };
        return { entries: data };
      });
    }).catch(function (error) {
      window.clearTimeout(timer);
      throw error;
    });
  }

  function searchWord() {
    if (!dictInput || !dictResults) return;
    var word = dictInput.value.trim();
    if (!word) {
      announce(T.dictTypeWord);
      dictInput.focus();
      return;
    }
    if (!/^[A-Za-z][A-Za-z' -]{0,40}$/.test(word)) {
      announce(T.dictOneWord);
      dictInput.focus();
      return;
    }

    if (dictBtn) dictBtn.disabled = true;
    announce(format(T.dictSearching, word));
    dictResults.textContent = T.dictSearchingText;

    var online = (typeof navigator.onLine === 'boolean' && navigator.onLine === false)
      ? Promise.reject(new Error('offline'))
      : lookupOnline(word);

    online.then(function (result) {
      if (result.notFound) {
        renderOffline(word);
      } else {
        renderOnline(word, result.entries);
      }
    }).catch(function () {
      renderOffline(word);
    }).then(function () {
      if (dictBtn) dictBtn.disabled = false;
    });
  }

  if (dictBtn) dictBtn.addEventListener('click', searchWord);
  if (dictInput) {
    dictInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') { event.preventDefault(); searchWord(); }
    });
  }

  /* =========================================================
     Admission form — hands the enquiry to the visitor's email app
     ========================================================= */
  var form = document.getElementById('admissionForm');
  var formStatus = document.getElementById('admissionStatus');
  var handoff = document.getElementById('admissionHandoff');
  var mailtoLink = document.getElementById('mailtoLink');
  var handoffText = document.getElementById('handoffText');
  // Both addresses, comma separated and without spaces, which is what a mailto
  // To field expects when a message goes to more than one person.
  var contactEmail = (document.body.getAttribute('data-contact-email') || '')
    .split(',')
    .map(function (a) { return a.trim(); })
    .filter(function (a) { return a; })
    .join(',');

  var FIELDS = [
    { id: 'fullName', errorId: 'fullNameErr' },
    { id: 'age', errorId: 'ageErr' },
    { id: 'email', errorId: 'emailErr' },
    { id: 'phone', errorId: 'phoneErr' },
    { id: 'level', errorId: 'levelErr' }
  ];

  function fieldValue(id) {
    var node = document.getElementById(id);
    return node ? node.value.trim() : '';
  }

  function clearErrors() {
    FIELDS.forEach(function (field) {
      var node = document.getElementById(field.id);
      var errorNode = document.getElementById(field.errorId);
      if (node) node.removeAttribute('aria-invalid');
      if (errorNode) errorNode.textContent = '';
    });
    var modeError = document.getElementById('modeErr');
    if (modeError) modeError.textContent = '';
    if (formStatus) formStatus.textContent = '';
  }

  function validateForm() {
    var problems = [];
    clearErrors();

    if (!fieldValue('fullName')) {
      problems.push({ id: 'fullName', errorId: 'fullNameErr', message: T.errName });
    }

    var ageText = fieldValue('age');
    var age = Number(ageText);
    if (!ageText) {
      problems.push({ id: 'age', errorId: 'ageErr', message: T.errAgeEmpty });
    } else if (!isFinite(age) || age < 5 || age > 120) {
      problems.push({ id: 'age', errorId: 'ageErr', message: T.errAgeRange });
    }

    var email = fieldValue('email');
    if (!email) {
      problems.push({ id: 'email', errorId: 'emailErr', message: T.errEmailEmpty });
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      problems.push({ id: 'email', errorId: 'emailErr', message: T.errEmailBad });
    }

    var phone = fieldValue('phone');
    var digits = phone.replace(/[^0-9]/g, '');
    if (!phone) {
      problems.push({ id: 'phone', errorId: 'phoneErr', message: T.errPhoneEmpty });
    } else if (digits.length < 7 || digits.length > 15) {
      problems.push({ id: 'phone', errorId: 'phoneErr', message: T.errPhoneDigits });
    }

    if (!fieldValue('level')) {
      problems.push({ id: 'level', errorId: 'levelErr', message: T.errLevel });
    }

    var mode = document.querySelector('input[name="mode"]:checked');
    if (!mode) {
      problems.push({ id: 'modeOnline', errorId: 'modeErr', message: T.errMode });
    }

    return problems;
  }

  function buildMessage() {
    var modeNode = document.querySelector('input[name="mode"]:checked');

    var lines = [
      T.emailHello,
      '',
      T.emailIntro,
      '',
      T.emailName + fieldValue('fullName'),
      T.emailAge + fieldValue('age'),
      T.emailEmail + fieldValue('email'),
      T.emailPhone + fieldValue('phone'),
      T.emailLevel + fieldValue('level'),
      T.emailMode + (modeNode ? modeNode.value : '')
    ];
    var experience = fieldValue('experience');
    var goals = fieldValue('goals');
    if (experience) lines.push('', T.emailExp, experience);
    if (goals) lines.push('', T.emailGoals, goals);
    lines.push('', T.emailThanks);

    return {
      subject: T.emailSubject + fieldValue('fullName'),
      body: lines.join('\r\n')
    };
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      var problems = validateForm();

      if (problems.length) {
        problems.forEach(function (problem) {
          var node = document.getElementById(problem.id);
          var errorNode = document.getElementById(problem.errorId);
          if (node) node.setAttribute('aria-invalid', 'true');
          if (errorNode) errorNode.textContent = T.errPrefix + problem.message;
        });

        var count = problems.length;
        var summary = (count === 1 ? T.formOne : format(T.formMany, count)) + problems[0].message;
        if (formStatus) formStatus.textContent = summary;
        announce(summary);

        var first = document.getElementById(problems[0].id);
        if (first) first.focus();
        return;
      }

      var message = buildMessage();
      var mailto = 'mailto:' + contactEmail
        + '?subject=' + encodeURIComponent(message.subject)
        + '&body=' + encodeURIComponent(message.body);

      if (mailtoLink) mailtoLink.href = mailto;
      if (handoffText) handoffText.value = message.body;
      if (handoff) handoff.hidden = false;

      if (formStatus) formStatus.textContent = T.formReadyShort;
      announce(T.formReady);

      try {
        window.location.href = mailto;
      } catch (e) {}

      if (handoff) {
        var h = handoff.querySelector('h3');
        if (h) h.focus();
      }
    });
  }

  /* ---------- Copy an email address ---------- */
  function copyText(text, onDone, onFailed) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(onFailed);
      return;
    }
    try {
      var temp = document.createElement('textarea');
      temp.value = text;
      temp.setAttribute('readonly', '');
      temp.style.position = 'absolute';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(temp);
      if (ok) onDone(); else onFailed();
    } catch (e) { onFailed(); }
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-copy]'), function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var label = btn.textContent;
      var both = text.indexOf(',') > -1;

      function done() {
        announce(both ? T.copyBoth : format(T.copyOne, text));
        btn.textContent = T.copied;
        window.setTimeout(function () { btn.textContent = label; }, 3000);
      }
      function failed() {
        announce(both ? format(T.copyFailBoth, text) : format(T.copyFail, text));
      }

      copyText(text, done, failed);
    });
  });

  /* ---------- Footer year, always current ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
