'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { PassThrough } = require('node:stream');

const {
  DEFAULT_QUESTIONS,
  parseNumericAnswer,
  isCorrectAnswer,
  formatScoreSummary,
  runQuiz,
} = require('../index');

test('parseNumericAnswer trims numbers and rejects blanks/non-numbers', () => {
  assert.equal(parseNumericAnswer(' 9 '), 9);
  assert.equal(parseNumericAnswer('4.00'), 4);
  assert.equal(parseNumericAnswer('0'), 0);
  assert.equal(parseNumericAnswer(''), null);
  assert.equal(parseNumericAnswer('   '), null);
  assert.equal(parseNumericAnswer('abc'), null);
  assert.equal(parseNumericAnswer('Infinity'), null);
});

test('isCorrectAnswer handles numeric equivalents and whitespace', () => {
  assert.equal(isCorrectAnswer('9', ' 9 '), true);
  assert.equal(isCorrectAnswer('4', '4.0'), true);
  assert.equal(isCorrectAnswer('1', '1.000'), true);
  assert.equal(isCorrectAnswer('0', ''), false);
  assert.equal(isCorrectAnswer('12', '13'), false);
});

test('formatScoreSummary uses dynamic question totals and fallback player name', () => {
  assert.equal(formatScoreSummary('Aayush', 4, 4), "Aayush's score: 4/4 (100%)");
  assert.equal(formatScoreSummary('   ', 1, 3), "Player's score: 1/3 (33.33%)");
  assert.equal(formatScoreSummary('Sam', 0, 5), "Sam's score: 0/5 (0%)");
});

test('runQuiz processes piped answers end-to-end', async () => {
  const input = new PassThrough();
  const outputChunks = [];
  const output = new PassThrough();
  output.on('data', (chunk) => outputChunks.push(chunk.toString('utf8')));

  const quizPromise = runQuiz({ input, output, questions: DEFAULT_QUESTIONS });
  input.end('Aayush\n 9 \n12\nwrong\n4.0\n');

  const result = await quizPromise;
  const rendered = outputChunks.join('');

  assert.equal(result.playerName, 'Aayush');
  assert.equal(result.score, 3);
  assert.equal(result.total, 4);
  assert.match(rendered, /Welcome to the Math quiz!!/);
  assert.match(rendered, /Invalid number\. The correct answer is 1\./);
  assert.match(rendered, /Aayush's score: 3\/4 \(75%\)/);
});
