// Sample quiz and made-up learner results used by the demo. All synthetic.
var SAMPLE_QUIZ = {
  title: 'Comparing fractions - practice',
  intro: 'Six short questions. Check your answers at the end, read why, and try the missed ones again.',
  lang: 'en',
  phone: '',
  questions: [
    { text: 'Which fraction is bigger: 1/3 or 1/5?', options: ['1/3', '1/5', 'They are equal'], answer: 0,
      explain: 'Both have 1 on top. Thirds cut the whole into fewer pieces than fifths, so each third is bigger: 1/3 > 1/5.' },
    { text: 'Which fraction is equal to 2/4?', options: ['1/2', '2/8', '4/2', '3/4'], answer: 0,
      explain: 'Divide the top and the bottom by 2: 2 ÷ 2 = 1 and 4 ÷ 2 = 2, so 2/4 = 1/2.' },
    { text: 'Which is bigger: 3/8 or 1/2?', options: ['3/8', '1/2', 'They are equal'], answer: 1,
      explain: '1/2 is the same as 4/8. Four eighths is more than three eighths, so 1/2 is bigger.' },
    { text: 'A flatbread is cut into 6 equal pieces. Sam eats 2 pieces. What fraction is left?', options: ['2/6', '4/6', '6/4', '4/2'], answer: 1,
      explain: '6 - 2 = 4 pieces are left out of 6, so 4/6 is left (the same as 2/3).' },
    { text: 'Simplify 6/9.', options: ['2/3', '3/6', '1/3', 'It cannot be simplified'], answer: 0,
      explain: '6 and 9 can both be divided by 3: 6 ÷ 3 = 2 and 9 ÷ 3 = 3, so 6/9 = 2/3.' },
    { text: 'Which fraction is the smallest?', options: ['1/2', '1/4', '1/10', '1/8'], answer: 2,
      explain: 'All have 1 on top. The more pieces the whole is cut into, the smaller each piece, so 1/10 is the smallest.' }
  ]
};
// First-try answers of eight made-up learners (option indexes), one per question.
var SAMPLE_RESULTS = [
  ['KIKI', [0, 0, 1, 1, 0, 2]],
  ['LEO', [0, 0, 0, 1, 0, 0]],
  ['STAR7', [1, 0, 0, 1, 0, 0]],
  ['JUNO', [0, 0, 1, 1, 0, 2]],
  ['MO', [0, 1, 0, 0, 3, 2]],
  ['RAY', [0, 0, 0, 1, 0, 2]],
  ['ZED', [0, 0, 1, 1, 0, 0]],
  ['TOMA', [0, 0, 0, 1, 1, 2]]
];
if (typeof module !== 'undefined') module.exports = { SAMPLE_QUIZ: SAMPLE_QUIZ, SAMPLE_RESULTS: SAMPLE_RESULTS };
