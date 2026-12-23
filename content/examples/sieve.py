"""The sieve of Eratosthenes."""


def primes_below(limit: int) -> list[int]:
    """Return every prime smaller than limit."""
    if limit < 3:
        return []
    is_prime = bytearray([1]) * limit
    is_prime[0] = is_prime[1] = 0
    for n in range(2, int(limit**0.5) + 1):
        if is_prime[n]:
            # Smaller multiples were already crossed out by smaller primes.
            is_prime[n * n :: n] = bytes(len(range(n * n, limit, n)))
    return [n for n, prime in enumerate(is_prime) if prime]


if __name__ == "__main__":
    print(primes_below(50))
