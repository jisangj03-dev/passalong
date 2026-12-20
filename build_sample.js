// Builds sample-quiz.html and checks it: size, no network URLs, codes round-trip.
// Run: node build_sample.js
var fs = require('fs'), assert = require('assert');
var PassAlongCodec = require('./codec.js');
var buildQuizFile = require('./quizfile.js').buildQuizFile;
var s = require('./sample.js');

var html = buildQuizFile(s.SAMPLE_QUIZ, PassAlongCodec.toString());
fs.mkdirSync('public', { recursive: true });
fs.writeFileSync('public/sample-quiz.html', html);
['index.html', 'codec.js', 'quizfile.js', 'sample.js'].forEach(function (f) { fs.copyFileSync(f, 'public/' + f); });

var bytes = Buffer.byteLength(html);
assert(bytes < 40000, 'quiz file too big: ' + bytes);
assert(!/(src|href)=["']https?:/i.test(html), 'quiz file loads something from the network');
assert(!/fetch\(|XMLHttpRequest|navigator\.sendBeacon/.test(html), 'quiz file sends data');
var C = PassAlongCodec();
s.SAMPLE_RESULTS.forEach(function (r) {
  var code = C.encode(s.SAMPLE_QUIZ, r[0], r[1]);
  var d = C.decode(s.SAMPLE_QUIZ, code);
  assert(d.ok && d.name === r[0] && d.answers.join() === r[1].join(), 'round trip ' + code);
});
console.log('built public/ ok, sample-quiz.html ' + (bytes / 1024).toFixed(1) + ' KB, ' + s.SAMPLE_RESULTS.length + ' codes round-trip');
