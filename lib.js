// Amer Karim Binomial Distribution - the number of ways, the probability of exactly k successes in n
// trials, the cumulative probabilities, the mean and spread, the whole table, and the smallest k that
// reaches a target chance (no DOM)
(function (root) {
  'use strict';

  function checkTrials(n) {
    var v = Number(n);
    if (!isFinite(v) || Math.floor(v) !== v) throw new Error('عدد المحاولات لازم يكون رقم صحيح');
    if (v < 1) throw new Error('عدد المحاولات لازم يكون واحد على الأقل');
    if (v > 1000) throw new Error('الحد الأقصى ألف محاولة في الأداة دي');
    return v;
  }

  function checkChance(p) {
    var v = Number(p);
    if (!isFinite(v)) throw new Error('الاحتمال لازم يكون رقم');
    if (v < 0 || v > 1) throw new Error('الاحتمال لازم يكون بين صفر وواحد');
    return v;
  }

  function checkSuccesses(k, n) {
    var v = Number(k);
    if (!isFinite(v) || Math.floor(v) !== v) throw new Error('عدد النجاحات لازم يكون رقم صحيح');
    if (v < 0) throw new Error('عدد النجاحات مش ممكن يكون سالب');
    if (v > n) throw new Error('عدد النجاحات أكبر من عدد المحاولات');
    return v;
  }

  function ways(n, k) {
    var N = checkTrials(n);
    var K = checkSuccesses(k, N);
    var top = BigInt(1);
    var bottom = BigInt(1);
    for (var i = 1; i <= K; i++) {
      top *= BigInt(N - K + i);
      bottom *= BigInt(i);
    }
    return top / bottom;
  }

  function pmf(n, p, k) {
    var N = checkTrials(n);
    var P = checkChance(p);
    var K = checkSuccesses(k, N);
    if (P === 0) return K === 0 ? 1 : 0;
    if (P === 1) return K === N ? 1 : 0;
    var c = Number(ways(N, K));
    return c * Math.pow(P, K) * Math.pow(1 - P, N - K);
  }

  function atMost(n, p, k) {
    var N = checkTrials(n);
    var K = checkSuccesses(k, N);
    var total = 0;
    for (var i = 0; i <= K; i++) total += pmf(N, p, i);
    return total;
  }

  function atLeast(n, p, k) {
    var N = checkTrials(n);
    var K = checkSuccesses(k, N);
    if (K === 0) return 1;
    return 1 - atMost(N, p, K - 1);
  }

  function between(n, p, from, to) {
    var N = checkTrials(n);
    var A = checkSuccesses(from, N);
    var B = checkSuccesses(to, N);
    if (B < A) throw new Error('نهاية المدى لازم تكون أكبر من بدايته');
    var total = 0;
    for (var i = A; i <= B; i++) total += pmf(N, p, i);
    return total;
  }

  function summary(n, p) {
    var N = checkTrials(n);
    var P = checkChance(p);
    return {
      trials: N,
      chance: P,
      mean: N * P,
      variance: N * P * (1 - P),
      sd: Math.sqrt(N * P * (1 - P)),
      failures: N * (1 - P)
    };
  }

  function table(n, p) {
    var N = checkTrials(n);
    var rows = [];
    for (var k = 0; k <= N; k++) rows.push({ k: k, probability: pmf(N, p, k), ways: Number(ways(N, k)) });
    return rows;
  }

  function smallestK(n, p, target) {
    var N = checkTrials(n);
    var t = Number(target);
    if (!isFinite(t) || t <= 0 || t >= 1) throw new Error('الاحتمال المطلوب لازم يكون بين صفر وواحد');
    var running = 0;
    for (var k = 0; k <= N; k++) {
      running += pmf(N, p, k);
      if (running >= t) return k;
    }
    return N;
  }

  function expectedCount(trials, p, k) {
    var N = checkTrials(trials);
    return N * pmf(N, p, k);
  }

  var api = {
    ways: ways,
    pmf: pmf,
    atMost: atMost,
    atLeast: atLeast,
    between: between,
    summary: summary,
    table: table,
    smallestK: smallestK
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BinomialDistribution = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);