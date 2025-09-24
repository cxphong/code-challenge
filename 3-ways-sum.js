/* Complixty O(1), Gaus formula, the fastest */
function sum_to_n_a(n) {
    return n * (n + 1) / 2;
}

/* Complixty ~O(log n), Recursion - Grouping even and odd numbers, the second fastest

Even: 
S = 2 + 4 + 6 + ... + 2 * |n/2|
<=> S = 2(1 + 2 + 3 + ... + |n/2|)
<=> S = 2 *(S(|n/2|))

Odd: 
S = 1 + 3 + 5 + ... + 2[n/2] - 1 
k = [n/2]
=> S(k) = S(k-1) + (2k-1)

Proof by induction:
Base case: S(1) = 1 = 1^2.
Inductive step: Assume S(k-1) = (k-1)^2.
Then S(k) = S(k-1) + (2k-1) = (k-1)^2 + (2k-1) = k^2.

=> S(k) = k^2

=> S([n/2]) = [n/2]^2

=> S(n) = 2 * S(|n/2|) + [n/2]^2
*/
function sum_to_n_b(n) {
    if (n <= 1) return Math.max(0, n); 

    const halfEven = Math.floor(n / 2);
    const halfOdd = Math.ceil(n / 2);
    
    return 2 * sum_to_n_b(halfEven) + halfOdd * halfOdd;
}

// Complixty O(n), loop, the slowest
function sum_to_n_c(n) {
	let sum = 0;
	for (let i = 1; i <= n; i++) {
		sum += i;
	}
	return sum;
}