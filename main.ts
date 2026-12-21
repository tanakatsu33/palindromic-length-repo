import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const inputFile = readdirSync(inputDir).find((name) => name.endsWith('.in'));
if (!inputFile) throw new Error('No .in file found');
const data = readFileSync(join(inputDir, inputFile));
const d1 = new Int32Array(5000);
const d2 = new Int32Array(5000);

function longestPalindrome(start, length) {
  if (length > d1.length) throw new Error('Line exceeds the 5000-byte limit');
  let best = 0;
  let left = 0;
  let right = -1;
  // d1[i] includes the center byte: the odd palindrome has length 2*d1[i]-1.
  // [left, right] is the inclusive rightmost palindrome found in this pass.
  for (let i = 0; i < length; i++) {
    let radius = i > right ? 1 : Math.min(d1[left + right - i], right - i + 1);
    while (i - radius >= 0 && i + radius < length &&
           data[start + i - radius] === data[start + i + radius]) {
      radius++;
    }
    d1[i] = radius;
    best = Math.max(best, 2 * radius - 1);
    if (i + radius - 1 > right) {
      left = i - radius + 1;
      right = i + radius - 1;
    }
  }

  left = 0;
  right = -1;
  // d2[i] counts matching pairs about the gap before i: length 2*d2[i].
  // Reset bounds so mirrored radii always come from this line and pass.
  for (let i = 0; i < length; i++) {
    let radius = i > right ? 0 : Math.min(d2[left + right - i + 1], right - i + 1);
    while (i - radius - 1 >= 0 && i + radius < length &&
           data[start + i - radius - 1] === data[start + i + radius]) {
      radius++;
    }
    d2[i] = radius;
    best = Math.max(best, 2 * radius);
    if (i + radius - 1 > right) {
      left = i - radius;
      right = i + radius - 1;
    }
  }
  return best;
}

const answers = [];
let start = 0;
// Emit only at LF: empty lines count, but the piece after the final LF does not.
for (let end = 0; end < data.length; end++) {
  if (data[end] === 10) {
    answers.push(String(longestPalindrome(start, end - start)));
    start = end + 1;
  }
}
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, inputFile.slice(0, -3) + '.out'), answers.join('\n') + '\n');
