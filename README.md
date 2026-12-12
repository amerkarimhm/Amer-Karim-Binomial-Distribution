# Amer Karim — Binomial Distribution

The binomial distribution as a working page: the number of ways to choose k successes from n trials, the
probability of exactly k, the cumulative and range probabilities, the mean and spread, the whole table, and
the smallest k that reaches a chance you are aiming for.

Live page: <https://amerkarimhm.github.io/Amer-Karim-Binomial-Distribution/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **P(X = k) = C(n, k) pᵏ (1 − p)ⁿ⁻ᵏ**, with the number of ways printed next to it, so the counting part and
  the probability part are separate numbers a student can check by hand.
- **The cumulative probabilities**: P(X ≤ k) and P(X ≥ k), the second computed as one minus the complement
  rather than by a second sum.
- **A range**: P(a ≤ X ≤ b) for any a and b inside the trial count.
- **The smallest k that reaches a target chance**, which is the question behind "how many do I need to be 95
  per cent sure".
- **The mean np, the variance np(1 − p), the standard deviation** and the expected number of failures.
- **The whole table** from k = 0 to n with the ways, the probability and the running total, which adds to 1 and
  is the quickest check that the arithmetic is sound.
- **Exact counting**: C(n, k) is computed with whole numbers, so C(20, 10) is exactly 184756 and not a rounded
  float.
- Refusals: a chance outside 0 to 1, a trial count that is not a positive whole number or above 1000, more
  successes than trials, a negative count, a range that runs backwards, and a target chance of exactly 0 or 1.

## Worked cases

- Ten fair coin tosses: exactly five heads is 0.24609375, with 252 ways; P(X ≤ 5) and P(X ≥ 5) are both
  0.623046875, which is the symmetry of a fair coin showing up in the numbers.
- One six in six throws of a die: (5/6)⁵ = 0.401877572.
- Twenty trials at 0.3: mean 6, variance 4.2, standard deviation 2.0494.

## What it does not do

No normal approximation, no confidence intervals, no inverse for a given tail other than the smallest k above,
and no more than a thousand trials in one call. p is a number you type, not something estimated from data.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the ways for five
cases including C(20, 10) and the symmetry C(5, 2) = C(5, 3), the exact probabilities for a fair coin, a die and
the two edges of p = 0 and p = 1, the cumulative probabilities and their symmetry, a range against the three
single probabilities added by hand, the mean, variance and standard deviation for two distributions, that both
tables sum to 1 and carry the right way count, the smallest k for three targets, every refusal, and that the
file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, four sections, Arabic labels, numbers isolated left to right.
- `test/binomial.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.