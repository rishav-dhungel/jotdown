---
title: Counting the work in a sieve
date: 2026-12-19
tags: [mathematics, python]
description: Why crossing out multiples costs barely more than reading the list once.
---

The sieve of Eratosthenes finds primes by crossing out multiples. It never divides, and it does surprisingly little work.

![[sieve.py]]

## The sum

For each prime $p$ up to $\sqrt{N}$, the inner step crosses out about $N/p$ numbers. The total is

$$
\sum_{p \le \sqrt{N}} \frac{N}{p} \;=\; N \sum_{p \le \sqrt{N}} \frac{1}{p} \;\approx\; N \ln \ln \sqrt{N}.
$$

The last step is Mertens' second theorem, which says that the reciprocals of the primes grow like $\ln \ln x$:

$$
\sum_{p \le x} \frac{1}{p} = \ln \ln x + M + O\!\left(\frac{1}{\ln x}\right), \qquad M \approx 0.2615
$$

## How slow is that?

Very. At $N = 10^{12}$, $\ln \ln \sqrt{N}$ is about $2.6$. For any list that fits in memory, the sieve does a small constant amount of work per number.

The primes it finds are put to use in [[prime-gaps]].
