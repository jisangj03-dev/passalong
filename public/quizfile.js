// Builds the self-contained learner quiz file: one .html with its own CSS and
// JS, no network requests. Needs codec.js loaded first (PassAlongCodec).
function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
  });
}

var QUIZ_CSS = [
  ':root{--bg:#fbfaf6;--ink:#1d1d1b;--muted:#55534d;--line:#767268;--chip:#ebe8df;--accent:#1f5f4a;--ok:#1f5f4a;--bad:#9b2c1f;--focus:#b35c00}',
  '[hidden]{display:none!important}html{font-size:112.5%}html.big{font-size:137.5%}',
  'body{margin:0;background:var(--bg);color:var(--ink);font:1rem/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
  'html.hc{--bg:#000;--ink:#fff;--muted:#e6e6e6;--line:#fff;--accent:#ffd400;--ok:#7dffb0;--bad:#ff9a8a;--focus:#ffd400}',
  '.wrap{max-width:38rem;margin:0 auto;padding:1rem}',
  '.skip{position:absolute;left:-999px}.skip:focus{left:1rem;top:1rem;background:var(--bg);padding:.5rem;z-index:2}',
  'h1{font-size:1.5rem;line-height:1.25;margin:.5rem 0}p{margin:.5rem 0}',
  '.note{color:var(--muted)}',
  '.tools{display:flex;gap:.5rem;flex-wrap:wrap;margin:.75rem 0}',
  'button,.btn{font:inherit;min-height:2.75rem;padding:.4rem .9rem;border:2px solid var(--accent);border-radius:.4rem;background:var(--bg);color:var(--ink);cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}',
  'button.main{background:var(--accent);color:var(--bg);font-weight:600}',
  'button[aria-pressed=true]{background:var(--accent);color:var(--bg)}',
  ':focus-visible{outline:3px solid var(--focus);outline-offset:2px}',
  'input[type=text]{font:inherit;padding:.5rem;border:2px solid var(--line);border-radius:.4rem;width:100%;max-width:16rem;box-sizing:border-box;background:var(--bg);color:var(--ink)}',
  'fieldset{border:2px solid var(--line);border-radius:.5rem;margin:1.25rem 0;padding:.75rem 1rem 1rem}',
  'legend{font-weight:600;padding:0 .25rem}.num{display:block;font-weight:400;color:var(--muted);font-size:.9rem}',
  '.opts label{display:flex;gap:.6rem;align-items:center;min-height:2.75rem;padding:.35rem .5rem;margin:.35rem 0;border:1px solid var(--line);border-radius:.4rem;cursor:pointer}',
  '.opts input{width:1.3rem;height:1.3rem;flex:none;accent-color:var(--accent)}',
  '.say{margin:.25rem 0 .25rem;font-size:.9rem;min-height:2.5rem}',
  '.fb{font-weight:600;border-left:4px solid;padding:.25rem .75rem}.fb.ok{color:var(--ok)}.fb.bad{color:var(--bad)}.fb span{display:block;font-weight:400;color:var(--ink)}',
  '#err{color:var(--bad);font-weight:600}',
  '#result{border:2px solid var(--accent);border-radius:.5rem;padding:1rem;margin:1.5rem 0}',
  '.code{display:block;font:700 1.15rem/1.4 ui-monospace,Consolas,monospace;overflow-wrap:anywhere;background:var(--chip);color:#000;padding:.5rem;border-radius:.3rem;margin:.5rem 0}',
  'html.hc .code{background:#fff}html.big .code{font-size:min(1.15rem,5.2vw)}',
  'footer{color:var(--muted);font-size:.85rem;border-top:1px solid var(--line);margin-top:2rem;padding-top:.75rem}',
  '@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}'
].join('\n');

// Runs inside the learner file. Serialized with toString(): keep self-contained.
function learnerApp(Q, C) {
  var KEY = 'passalong-' + C.quizId(Q);
  var n = Q.questions.length;
  var st = { nick: '', current: [], first: null, misses: [], checked: false, big: false, hc: false };
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) for (var sk in saved) st[sk] = saved[sk]; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var $ = function (id) { return document.getElementById(id); };
  var root = document.documentElement;

  function applyView() {
    root.classList.toggle('big', st.big); root.classList.toggle('hc', st.hc);
    $('bigger').setAttribute('aria-pressed', String(st.big));
    $('contrast').setAttribute('aria-pressed', String(st.hc));
  }
  $('bigger').onclick = function () { st.big = !st.big; applyView(); save(); };
  $('contrast').onclick = function () { st.hc = !st.hc; applyView(); save(); };

  var nick = $('nick');
  nick.value = st.nick || '';
  nick.oninput = function () { st.nick = nick.value; save(); };

  function radios(i) { return document.querySelectorAll('input[name=q' + i + ']'); }
  function chosen(i) {
    var r = radios(i);
    for (var k = 0; k < r.length; k++) if (r[k].checked) return k;
    return null;
  }
  for (var i = 0; i < n; i++) (function (i) {
    var r = radios(i);
    for (var k = 0; k < r.length; k++) {
      if (st.current[i] === k) r[k].checked = true;
      r[k].onchange = function () { st.current[i] = chosen(i); save(); };
    }
  })(i);

  // Read aloud: uses the phone's own offline voices when it has them.
  var canSpeak = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
  var sayBtns = document.querySelectorAll('.say');
  for (var b = 0; b < sayBtns.length; b++) {
    if (!canSpeak) { sayBtns[b].hidden = true; continue; }
    sayBtns[b].onclick = function () {
      var q = Q.questions[+this.getAttribute('data-q')];
      var same = speaking === this; speechSynthesis.cancel(); speaking = null;
      if (same) return; // second press on the same button stops it
      speaking = this;
      var letters = 'ABCD';
      var text = q.text + '. ' + q.options.map(function (o, k) { return letters[k] + ': ' + o; }).join('. ');
      var fb = $('fb' + this.getAttribute('data-q'));
      if (!fb.hidden) text += '. ' + fb.textContent;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = Q.lang || 'en';
      u.rate = 0.9;
      u.onend = function () { speaking = null; };
      speechSynthesis.speak(u);
    };
  }
  var speaking = null;
  if (!canSpeak) $('saycode').hidden = true;
  $('saycode').onclick = function () {
    speechSynthesis.cancel(); speaking = null;
    // one character at a time so the learner can write it down or check it
    var spoken = $('code').textContent.split('').map(function (c) { return c === '-' ? 'dash' : c; }).join(', ');
    var u = new SpeechSynthesisUtterance('Your code is: ' + spoken);
    u.lang = 'en'; u.rate = 0.8;
    speechSynthesis.speak(u);
  };

  function showFeedback() {
    var right = 0, missed = [];
    for (var i = 0; i < n; i++) {
      var q = Q.questions[i], fb = $('fb' + i), ok = st.current[i] === q.answer;
      if (ok) right++;
      fb.hidden = false;
      fb.className = 'fb ' + (ok ? 'ok' : 'bad');
      fb.innerHTML = '';
      var reveal = ok || (st.misses[i] || 0) >= 2; // answer and explanation only after a second miss
      fb.appendChild(document.createTextNode(ok ? 'Correct.' : reveal ? 'Not yet. The answer is: ' + q.options[q.answer] + '.' : 'Not yet. Look again and try this one once more.'));
      if (q.explain && reveal) { var s = document.createElement('span'); s.textContent = ' ' + q.explain; fb.appendChild(s); }
      if (!ok) missed.push(i + 1);
      var r = radios(i);
      for (var k = 0; k < r.length; k++) r[k].disabled = ok;
    }
    var firstRight = st.first.filter(function (a, i) { return a === Q.questions[i].answer; }).length;
    $('score').textContent = 'First try: ' + firstRight + ' of ' + n + ' correct. Now: ' + right + ' of ' + n + '.' +
      (missed.length ? ' Try again: question' + (missed.length > 1 ? 's ' : ' ') + missed.join(', ') + '.' : '');
    $('retry').hidden = right === n;
    var code = C.encode(Q, st.nick, st.first);
    $('code').textContent = code;
    var sms = $('sms');
    sms.href = 'sms:' + (Q.phone || '') + '?body=' + encodeURIComponent(code);
    $('result').hidden = false;
  }

  $('f').onsubmit = function (e) {
    e.preventDefault();
    var missing = [];
    for (var i = 0; i < n; i++) if (st.current[i] == null) missing.push(i + 1);
    var err = $('err');
    if (missing.length) {
      err.textContent = 'Please answer question' + (missing.length > 1 ? 's ' : ' ') + missing.join(', ') + ' first.';
      document.querySelector('input[name=q' + (missing[0] - 1) + ']').focus();
      return;
    }
    err.textContent = '';
    if (!st.first) st.first = st.current.slice(); // the teacher sees first-try answers
    for (var m = 0; m < n; m++) if (st.current[m] !== Q.questions[m].answer) st.misses[m] = (st.misses[m] || 0) + 1;
    st.checked = true; save();
    showFeedback();
    $('result').focus();
  };

  $('retry').onclick = function () {
    for (var i = 0; i < n; i++) {
      if (st.current[i] !== Q.questions[i].answer) {
        st.current[i] = null;
        var r = radios(i);
        for (var k = 0; k < r.length; k++) { r[k].checked = false; r[k].disabled = false; }
        $('fb' + i).hidden = true;
      }
    }
    save();
    $('result').hidden = true;
    for (var j = 0; j < n; j++) if (st.current[j] == null) { radios(j)[0].focus(); break; }
  };

  $('copy').onclick = function () {
    var code = $('code').textContent, msg = $('copied');
    function done() { msg.textContent = 'Copied. Paste it into a message to your teacher.'; }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(code).then(done, function () { msg.textContent = 'Could not copy. Please write the code down.'; });
    } else {
      var t = document.createElement('textarea'); t.value = code; document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); } catch (e) { msg.textContent = 'Could not copy. Please write the code down.'; }
      document.body.removeChild(t);
    }
  };

  $('fresh').onclick = function () {
    if (!confirm('Start again for a new learner? The answers on this phone will be cleared.')) return;
    try { localStorage.setItem(KEY, JSON.stringify({ big: st.big, hc: st.hc })); } catch (e) {}
    location.reload();
  };

  applyView();
  if (st.checked && st.first) showFeedback();
}

function buildQuizFile(quiz, codecSrc) {
  var L = 'ABCD';
  var qs = quiz.questions.map(function (q, i) {
    return '<fieldset class="q" tabindex="-1" id="q' + (i + 1) + '"><legend><span class="num">Question ' + (i + 1) + ' of ' + quiz.questions.length + '</span>' + esc(q.text) + '</legend>' +
      '<button type="button" class="say" data-q="' + i + '">Read aloud</button>' +
      '<div class="opts">' + q.options.map(function (o, k) {
        return '<label><input type="radio" name="q' + i + '" value="' + k + '"> <span><b>' + L[k] + '.</b> ' + esc(o) + '</span></label>';
      }).join('') + '</div><p class="fb" id="fb' + i + '" aria-live="polite" hidden></p></fieldset>';
  }).join('\n');
  var json = JSON.stringify(quiz).replace(/</g, '\\u003c');
  return '<!DOCTYPE html>\n<html lang="' + esc(quiz.lang || 'en') + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><meta name="description" content="Offline practice quiz made with PassAlong."><title>' + esc(quiz.title) + '</title>' +
    '<style>' + QUIZ_CSS + '</style></head><body><a class="skip" href="#q1">Skip to the first question</a><div class="wrap">' +
    '<header><h1>' + esc(quiz.title) + '</h1>' +
    (quiz.intro ? '<p>' + esc(quiz.intro) + '</p>' : '') +
    '<p class="note">This quiz works without internet. Your answers stay on this phone until you choose to send your code.</p>' +
    '<div class="tools" role="group" aria-label="Display settings"><button type="button" id="bigger" aria-pressed="false">Larger text</button>' +
    '<button type="button" id="contrast" aria-pressed="false">High contrast</button></div></header>' +
    '<main><noscript><p>Turn on JavaScript to check answers. You can still read the questions.</p></noscript>' +
    '<form id="f" novalidate><p><label for="nick">Your initials or nickname in letters A-Z or numbers, so your teacher knows the code is yours (no full name needed)</label><br>' +
    '<input type="text" id="nick" maxlength="10" autocomplete="off"></p>\n' + qs +
    '\n<p id="err" role="alert"></p><button type="submit" class="main">Check my answers</button></form>' +
    '<section id="result" tabindex="-1" aria-labelledby="rh" hidden><h2 id="rh">Your result</h2><p id="score"></p>' +
    '<button type="button" id="retry">Try the missed questions again</button>' +
    '<h3>Send your result to your teacher</h3><p>This short code holds your first-try answers. Send it by text message, WhatsApp, or write it down.</p>' +
    '<output id="code" class="code"></output><p style="display:flex;flex-wrap:wrap;gap:.6rem"><button type="button" id="copy">Copy code</button><button type="button" id="saycode">Read my code aloud</button><a class="btn" id="sms" href="#">Send as text message</a></p>' +
    '<p id="copied" aria-live="polite"></p>' +
    '<h3>Sharing this phone?</h3><p>When you have sent your code, the next learner can start with an empty quiz.</p><button type="button" id="fresh">Start again for a new learner</button></section></main>' +
    '<footer>Made with PassAlong. One file, no internet needed. Nothing is sent unless you send the code.</footer></div>' +
    '<script type="application/json" id="quiz">' + json + '</script>' +
    '<script>' + codecSrc + '\n' + learnerApp.toString() + '\nlearnerApp(JSON.parse(document.getElementById("quiz").textContent), PassAlongCodec());</script>' +
    '</body></html>';
}

if (typeof module !== 'undefined') module.exports = { buildQuizFile: buildQuizFile, esc: esc };
