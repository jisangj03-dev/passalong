// Run: node test_codec.js
const assert = require('assert');
const C = require('./codec.js')();
const quiz = { title: 'T', questions: Array.from({ length: 13 }, (_, i) => ({ text: 'q' + i, options: ['a', 'b', 'c', 'd'], answer: i % 4 })) };
for (let t = 0; t < 500; t++) {
  const ans = quiz.questions.map(() => Math.floor(Math.random() * 4));
  const code = C.encode(quiz, 'Ola 7', ans);
  const r = C.decode(quiz, code);
  assert(r.ok && r.name === 'OLA7' && r.answers.join() === ans.join(), code);
  assert(C.decode(quiz, ' ' + code.toLowerCase() + ' ').ok); // case/space tolerant
}
const code = C.encode(quiz, 'amina', [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0]);
const parts = code.split('-');
// one changed answer character is caught by the check characters
const bad = parts.slice(); bad[3] = (bad[3][0] === '0' ? '1' : '0') + bad[3].slice(1);
assert(!C.decode(quiz, bad.join('-')).ok);
// a code for another quiz is rejected
assert.strictEqual(C.decode({ ...quiz, title: 'Other' }, code).reason, 'Code is for a different quiz');
assert(!C.decode(quiz, 'hello').ok);
console.log('codec ok', code, code.length + ' chars');
