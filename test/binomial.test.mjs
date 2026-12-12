import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const Bi = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("the number of ways to choose k from n", () => {
  assert.equal(Bi.ways(5, 2), BigInt(10));
  assert.equal(Bi.ways(10, 0), BigInt(1));
  assert.equal(Bi.ways(10, 10), BigInt(1));
  assert.equal(Bi.ways(20, 10), BigInt(184756));
  assert.equal(Bi.ways(5, 2), Bi.ways(5, 3));
});

test("exactly k successes in n trials", () => {
  close(Bi.pmf(10, 0.5, 5), 0.24609375);
  close(Bi.pmf(6, 1 / 6, 1), Math.pow(5 / 6, 5), 1e-12);
  close(Bi.pmf(3, 0.2, 0), Math.pow(0.8, 3), 1e-12);
  close(Bi.pmf(3, 0.2, 3), Math.pow(0.2, 3), 1e-12);
  assert.equal(Bi.pmf(5, 0, 0), 1);
  assert.equal(Bi.pmf(5, 0, 2), 0);
  assert.equal(Bi.pmf(5, 1, 5), 1);
  assert.equal(Bi.pmf(5, 1, 4), 0);
});

test("the cumulative probabilities", () => {
  close(Bi.atMost(10, 0.5, 5), 0.623046875);
  close(Bi.atLeast(10, 0.5, 5), 0.623046875);
  close(Bi.atMost(10, 0.5, 10), 1);
  close(Bi.atMost(10, 0.5, 0), Bi.pmf(10, 0.5, 0), 1e-12);
  close(Bi.atLeast(10, 0.5, 0), 1);
});

test("a range of successes adds up", () => {
  const part = Bi.between(10, 0.5, 4, 6);
  close(part, Bi.pmf(10, 0.5, 4) + Bi.pmf(10, 0.5, 5) + Bi.pmf(10, 0.5, 6), 1e-12);
  close(Bi.between(10, 0.5, 0, 10), 1, 1e-12);
  close(Bi.between(10, 0.5, 5, 5), Bi.pmf(10, 0.5, 5), 1e-12);
});

test("the mean and the spread", () => {
  const s = Bi.summary(10, 0.5);
  close(s.mean, 5);
  close(s.variance, 2.5);
  close(s.sd, Math.sqrt(2.5));
  close(s.failures, 5);
  const t = Bi.summary(20, 0.3);
  close(t.mean, 6);
  close(t.variance, 4.2);
});

test("the whole table is a distribution", () => {
  const rows = Bi.table(10, 0.5);
  assert.equal(rows.length, 11);
  let total = 0;
  rows.forEach((r) => { total += r.probability; });
  close(total, 1, 1e-12);
  assert.equal(rows[5].ways, 252);
  const skewed = Bi.table(6, 1 / 6);
  let sum = 0;
  skewed.forEach((r) => { sum += r.probability; });
  close(sum, 1, 1e-12);
});

test("the smallest k that reaches a target chance", () => {
  assert.equal(Bi.smallestK(10, 0.5, 0.5), 5);
  assert.equal(Bi.smallestK(10, 0.5, 0.95), 8);
  assert.equal(Bi.smallestK(10, 0.5, 0.99), 9);
  assert.equal(Bi.smallestK(4, 0.5, 0.01), 0);
});

test("what it refuses", () => {
  assert.throws(() => Bi.pmf(10, 1.5, 2), /بين صفر وواحد/);
  assert.throws(() => Bi.pmf(10, -0.1, 2), /بين صفر وواحد/);
  assert.throws(() => Bi.pmf(10, 0.5, 11), /أكبر من عدد المحاولات/);
  assert.throws(() => Bi.pmf(10, 0.5, -1), /مش ممكن يكون سالب/);
  assert.throws(() => Bi.pmf(2.5, 0.5, 1), /رقم صحيح/);
  assert.throws(() => Bi.pmf(0, 0.5, 0), /واحد على الأقل/);
  assert.throws(() => Bi.between(10, 0.5, 6, 4), /أكبر من بدايته/);
  assert.throws(() => Bi.smallestK(10, 0.5, 1), /بين صفر وواحد/);
});

test("the file defines the global for a bare page with no module", () => {
  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, BigInt: BigInt, Number: Number, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.BinomialDistribution.pmf, "function");
  close(box.BinomialDistribution.pmf(10, 0.5, 5), 0.24609375);
  assert.equal(box.BinomialDistribution.ways(20, 10), BigInt(184756));
});