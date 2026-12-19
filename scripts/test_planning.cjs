const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('../website/node_modules/typescript');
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
console.log('10 planning and conversion checks passed');
