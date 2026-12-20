// PassAlong result-code codec. Shared by the teacher page (decode) and
// every generated quiz file (encode): the generator embeds this function's
// source text, so it must stay self-contained.
function PassAlongCodec() {
  var ALPHA = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'; // Crockford base32: no I, L, O, U

  function hash(str) { // FNV-1a 32-bit
    var h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }
  function b32(n, len) {
    var s = '';
    for (var i = 0; i < len; i++) { s = ALPHA[n % 32] + s; n = Math.floor(n / 32); }
    return s;
  }
  function quizId(quiz) {
    var key = quiz.questions.map(function (q) {
      return q.text + '|' + q.options.join('|') + '|' + q.answer;
    }).join('#');
    return b32(hash(quiz.title + '#' + key), 4);
  }
  function cleanName(name) {
    return String(name || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10) || 'ANON';
  }
  // answers: array of option indexes 0..3, one per question (max 20)
  function packAnswers(answers) {
    var s = '';
    for (var i = 0; i < answers.length; i += 5) { // 5 answers = 10 bits = 2 chars
      var v = 0;
      for (var j = 0; j < 5; j++) v = v * 4 + (answers[i + j] || 0);
      s += b32(v, 2);
    }
    return s;
  }
  function unpackAnswers(s, count) {
    var out = [];
    for (var i = 0; i < s.length; i += 2) {
      var v = ALPHA.indexOf(s[i]) * 32 + ALPHA.indexOf(s[i + 1]);
      var chunk = [];
      for (var j = 0; j < 5; j++) { chunk.unshift(v % 4); v = Math.floor(v / 4); }
      out = out.concat(chunk);
    }
    return out.slice(0, count);
  }
  function check(body) { return b32(hash(body) % 1024, 2); }

  function encode(quiz, name, answers) {
    var body = quizId(quiz) + '-' + cleanName(name) + '-' + packAnswers(answers);
    return 'PA-' + body + '-' + check(body);
  }
  function normalize(code) {
    return String(code).toUpperCase().replace(/\s+/g, '')
      .replace(/O/g, '0').replace(/[IL]/g, '1');
  }
  // Returns {ok:true, name, answers} or {ok:false, reason}
  function decode(quiz, raw) {
    var n = quiz.questions.length;
    var m = String(raw).toUpperCase().replace(/\s+/g, '').match(/^PA-([0-9A-Z]{4})-([A-Z0-9]{1,10})-([0-9A-Z]+)-([0-9A-Z]{2})$/);
    if (!m) return { ok: false, reason: 'Not a PassAlong code' };
    // Fix common look-alike typos in the base32 parts only (names may contain O, I, L).
    var id = normalize(m[1]), ans = normalize(m[3]), ck = normalize(m[4]), name = m[2];
    if (id !== quizId(quiz)) return { ok: false, reason: 'Code is for a different quiz' };
    if (ans.length !== Math.ceil(n / 5) * 2) return { ok: false, reason: 'Wrong length for this quiz' };
    if (check(id + '-' + name + '-' + ans) !== ck) return { ok: false, reason: 'Typo check failed - ask the learner to resend' };
    return { ok: true, name: name, answers: unpackAnswers(ans, n) };
  }
  return { encode: encode, decode: decode, quizId: quizId, cleanName: cleanName };
}
if (typeof module !== 'undefined') module.exports = PassAlongCodec;
