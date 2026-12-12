'use strict';

const readline = require('node:readline');

const DEFAULT_QUESTIONS = [
  { question: '3*3 = ', answer: '9' },
  { question: '4+8+0*5 = ', answer: '12' },
  { question: '10% of 10 = ', answer: '1' },
  { question: '4/8+2*1.75 = ', answer: '4' },
];

/**
 * Parse a user-provided numeric string safely, rejecting blank or non-finite values.
 */
function parseNumericAnswer(value) {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed === '') {
    return null;
  }
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}

/**
 * Compare expected and user answers numerically (with trim/float normalization).
 */
function isCorrectAnswer(expected, userAnswer, tolerance = 1e-9) {
  const expectedNum = parseNumericAnswer(expected);
  const userNum = parseNumericAnswer(userAnswer);
  if (expectedNum !== null && userNum !== null) {
    return Math.abs(expectedNum - userNum) <= tolerance;
  }
  if (typeof expected === 'string' && typeof userAnswer === 'string') {
    return expected.trim() !== '' && expected.trim() === userAnswer.trim();
  }
  return false;
}

/**
 * Format the final score line dynamically from the actual question count.
 */
function formatScoreSummary(userName, score, totalQuestions) {
  const cleanName = typeof userName === 'string' && userName.trim() ? userName.trim() : 'Player';
  const safeTotal = totalQuestions > 0 ? totalQuestions : 1;
  const pctRaw = (score * 100) / safeTotal;
  const pctFormatted = Number.isInteger(pctRaw) ? String(pctRaw) : pctRaw.toFixed(2);
  const denominator = totalQuestions > 0 ? totalQuestions : 0;
  return `${cleanName}'s score: ${score}/${denominator} (${pctFormatted}%)`;
}

/**
 * Create a line reader that preserves already-buffered lines for piped non-TTY stdin.
 */
function createPromptReader(input = process.stdin, output = process.stdout) {
  const rl = readline.createInterface({ input, output, terminal: Boolean(input.isTTY) });
  const bufferedLines = [];
  const pendingResolvers = [];
  let closed = false;

  rl.on('line', (line) => {
    if (pendingResolvers.length > 0) {
      const resolve = pendingResolvers.shift();
      resolve(line);
    } else {
      bufferedLines.push(line);
    }
  });

  rl.on('close', () => {
    closed = true;
    while (pendingResolvers.length > 0) {
      const resolve = pendingResolvers.shift();
      resolve('');
    }
  });

  function ask(promptText) {
    if (output && typeof output.write === 'function') {
      output.write(promptText);
    }
    if (bufferedLines.length > 0) {
      return Promise.resolve(bufferedLines.shift());
    }
    if (closed) {
      return Promise.resolve('');
    }
    return new Promise((resolve) => {
      pendingResolvers.push(resolve);
    });
  }

  return {
    ask,
    close: () => rl.close(),
  };
}

/**
 * Run the interactive math quiz end-to-end against configurable I/O streams.
 */
async function runQuiz({
  input = process.stdin,
  output = process.stdout,
  questions = DEFAULT_QUESTIONS,
} = {}) {
  const reader = createPromptReader(input, output);
  const logLine = (msg) => {
    if (output && typeof output.write === 'function') {
      output.write(`${msg}\n`);
    }
  };

  try {
    logLine('Welcome to the Math quiz!!');
    const rawName = await reader.ask("What's your name? ");
    const playerName = rawName.trim() || 'Player';
    let score = 0;

    for (const item of questions) {
      const userAnswer = await reader.ask(item.question);
      if (isCorrectAnswer(item.answer, userAnswer)) {
        logLine('Great!');
        score += 1;
      } else if (parseNumericAnswer(userAnswer) === null) {
        logLine(`Invalid number. The correct answer is ${item.answer}.`);
      } else {
        logLine(`Better luck next time! The correct answer is ${item.answer}.`);
      }
    }

    const summary = formatScoreSummary(playerName, score, questions.length);
    logLine(summary);
    return { playerName, score, total: questions.length, summary };
  } finally {
    reader.close();
  }
}

if (require.main === module) {
  runQuiz().catch((err) => {
    console.error('Quiz failed:', err);
    process.exitCode = 1;
  });
}

module.exports = {
  DEFAULT_QUESTIONS,
  parseNumericAnswer,
  isCorrectAnswer,
  formatScoreSummary,
  runQuiz,
};
