const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require(process.env.TYPESCRIPT_PATH || '../website/node_modules/typescript');
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (module, filename) => {
    const source = fs.readFileSync(filename, 'utf8');
    module._compile(ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, filename);
  };
}
const { requiredAverage, classify } = require('../website/app/planning.ts');
const { points, higher, convertAP, convertTransfer } = require('../website/app/conversions.tsx');
assert.equal(requiredAverage(3.5, 32, 8), 3);
assert.equal(requiredAverage(4, 0, 4), 16);
assert.equal(requiredAverage(3.5, 56, 0), null);
assert.equal(classify(3, 3, 4), 'Within range');
assert.equal(classify(2.9, 3, 4), 'Below range');
assert.equal(classify(4.1, 3, 4), 'Above range');
assert.equal(higher('B', 'A'), 'A');
assert.equal(points['A+'], 4.333);
assert.deepEqual(convertAP('Calculus BC', 5, '', '', ''), {'MA 141': 'A', 'MA 241': 'A'});
assert.deepEqual(convertTransfer('MAT 271', 'B'), {'MA 141': 'B'});
assert.deepEqual(convertAP('Calculus AB', 4, '', '', ''), {'MA 141': 'B'});
assert.deepEqual(convertAP('Calculus BC', 3, 'A', '', ''), {'MA 141': 'A'});
assert.deepEqual(convertAP('Calculus BC', 4, 'B', 'MA 241', ''), {'MA 141': 'A-'});
assert.deepEqual(convertAP('Calculus BC', 4, '', 'MA 242', 'A'), {'MA 141': 'A-', 'MA 241': 'A'});
assert.deepEqual(convertAP('Chemistry', 3, '', '', ''), {'CH 101': 'C+', 'CH 102': 'A'});
assert.deepEqual(convertAP('Chemistry', 4, '', '', ''), {'CH 101': 'B', 'CH 102': 'A'});
assert.deepEqual(convertAP('Physics C: Mechanics', 4, '', '', ''), {'PY 205': 'B', 'PY 206': 'A'});
assert.deepEqual(convertTransfer('CHM 151', 'B'), {'CH 101': 'B', 'CH 102': 'A'});
assert.deepEqual(convertTransfer('PHY 251', 'B'), {'PY 205': 'B', 'PY 206': 'B'});
assert.deepEqual(convertTransfer('MAT 272', 'C'), {'MA 241': 'C'});
assert.deepEqual(convertTransfer('MAT 272', 'D'), {});
console.log('21 planning and conversion checks passed');
