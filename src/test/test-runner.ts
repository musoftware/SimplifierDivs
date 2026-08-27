import { simplifyHtml } from '../simplifier';

console.log('🧪 Running HTML Simplifier Tests...\n');

let passCount = 0;
let failCount = 0;

function assert(condition: boolean, testName: string) {
  if (condition) {
    console.log(`✅ PASS: ${testName}`);
    passCount++;
  } else {
    console.error(`❌ FAIL: ${testName}`);
    failCount++;
  }
}

// Test 1: Class + Tag Mode (Remove)
const sample1 = `
<div class="product-grid">
  <div class="product-card"><h2>منتج 1</h2></div>
  <div class="product-card"><h2>منتج 2</h2></div>
  <div class="product-card"><h2>منتج 3</h2></div>
  <div class="product-card"><h2>منتج 4</h2></div>
</div>
`;

const res1 = simplifyHtml(sample1, { mode: 'class+tag', action: 'remove', keepCount: 1 });
assert(res1.duplicatesFound === 3, 'Finds exactly 3 duplicates in 4 cards');
assert(res1.html.includes('منتج 1'), 'Keeps the 1st card');
assert(!res1.html.includes('منتج 2'), 'Removes the 2nd card');
assert(!res1.html.includes('منتج 3'), 'Removes the 3rd card');

// Test 2: Comment Mode
const res2 = simplifyHtml(sample1, { mode: 'class+tag', action: 'comment', keepCount: 1 });
assert(res2.duplicatesFound === 3, 'Comment mode: finds 3 duplicates');
assert(res2.html.includes('<!-- [Duplicate hidden]:'), 'Comment mode: wraps dupes in HTML comment');
assert(res2.html.includes('منتج 2'), 'Comment mode: keeps duplicate text inside comment');

// Test 3: Summary Comment Mode
const res3 = simplifyHtml(sample1, { mode: 'class+tag', action: 'summaryComment', keepCount: 1 });
assert(res3.duplicatesFound === 3, 'Summary Comment mode: finds 3 duplicates');
assert(res3.html.includes('3 duplicate elements hidden'), 'Summary Comment mode: shows summary badge comment');

// Test 4: Nested Lists and Tables
const sampleTable = `
<table>
  <tbody>
    <tr class="data-row"><td>Row 1</td></tr>
    <tr class="data-row"><td>Row 2</td></tr>
    <tr class="data-row"><td>Row 3</td></tr>
  </tbody>
</table>
`;
const res4 = simplifyHtml(sampleTable, { mode: 'class+tag', action: 'remove', keepCount: 1 });
assert(res4.duplicatesFound === 2, 'Table rows: eliminates 2 duplicates and leaves 1 row');
assert(res4.html.includes('Row 1') && !res4.html.includes('Row 2'), 'Leaves only Row 1');

console.log(`\n============================`);
console.log(`Results: ${passCount} passed, ${failCount} failed.`);
console.log(`============================\n`);

if (failCount > 0) {
  process.exit(1);
}
