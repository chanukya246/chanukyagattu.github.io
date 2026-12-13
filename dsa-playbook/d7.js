{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 9 — DYNAMIC PROGRAMMING ================= */
{id:"dp-1d",s:9,c:"Dynamic programming",n:"1D DP (Fibonacci-style)",g:"dp[i] from a few earlier states; roll it into variables",pri:"Core",
use:["Count the ways to reach step i, decode a string, climb with costs","The answer at i depends on a fixed number of earlier positions","‘How many ways’, ‘minimum cost’ along a line"],
not:"The choice at i depends on unbounded history that a small state can’t capture: backtracking.",
idea:"Define the state in one sentence (dp[i] = number of ways to reach step i). Write the transition from smaller states (dp[i] = dp[i−1] + dp[i−2]), set the base cases, and pick an order where dependencies are computed first. If only the last few values are used, keep them in variables.",
inv:"When dp[i] is computed, every dp[j] with j < i is final.",
ps:R`// 1. state:      dp[i] = answer for the prefix ending at i
// 2. transition: dp[i] = f(dp[i-1], dp[i-2], ...)
// 3. base:       dp[0], dp[1]
// 4. order:      i increasing
// 5. answer:     dp[n]
a = dp[0], b = dp[1]
for i in 2 .. n:
    c = f(b, a)         // e.g. a + b
    a = b; b = c
return b`,
java:R`int climbStairs(int n) {
    int a = 1, b = 1;                        // ways to reach step 0 and step 1
    for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; }
    return b;
}

int minCostClimbingStairs(int[] cost) {     // dp[i] = min cost to stand on step i
    int a = 0, b = 0;                        // steps 0 and 1 are free starts
    for (int i = 2; i <= cost.length; i++) {
        int c = Math.min(b + cost[i - 1], a + cost[i - 2]);
        a = b; b = c;
    }
    return b;
}

int numDecodings(String s) {                 // dp[i] = ways to decode s[0..i)
    int prev2 = 1, prev1 = s.charAt(0) == '0' ? 0 : 1;
    for (int i = 2; i <= s.length(); i++) {
        int cur = 0;
        if (s.charAt(i - 1) != '0') cur += prev1;                     // one digit
        int two = Integer.parseInt(s.substring(i - 2, i));
        if (two >= 10 && two <= 26) cur += prev2;                     // two digits
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`,
tc:"O(n)",sc:"O(1) rolled · O(n) table",
why:"n states, O(1) work each. Rolling variables works because each state reads only the previous two.",
traps:["Off-by-one between ‘dp over steps’ and ‘dp over array indices’: write the state sentence first.","Decode Ways: ‘06’ is not a valid two-digit code (must be 10..26); a lone ‘0’ has no single-digit decoding.","Counting problems can overflow: take mod 10⁹ + 7 if asked."],
lc:[[70,"Climbing Stairs","E","Fibonacci"],[746,"Min Cost Climbing Stairs","E","min of two predecessors"],[1137,"N-th Tribonacci Number","E","three predecessors"],[91,"Decode Ways","M","one or two digit steps"]]},

{id:"dp-robber",s:9,c:"Dynamic programming",n:"Take / skip DP (House Robber)",g:"Best with i = max(skip i, take i + best up to i−2)",pri:"Core",
use:["Pick elements to maximise a sum with ‘no two adjacent’","Circular version: first and last are adjacent","Delete and earn: reduce to the same shape after bucketing"],
not:"Elements can be picked in any combination: plain sum or knapsack.",
idea:"For house i there are only two options. Skip it: the best is what you had up to i−1. Take it: you add a[i] to the best up to i−2. The answer is the bigger. For a circle, run the line version twice: once without the last house, once without the first.",
inv:"prev1 = best total using houses 0..i−1; prev2 = best using 0..i−2.",
ps:R`prev2 = 0, prev1 = 0
for x in a:
    cur = max(prev1, prev2 + x)    // skip x  vs  take x
    prev2 = prev1; prev1 = cur
return prev1

circle: max(rob(a[0 .. n-2]), rob(a[1 .. n-1]))`,
java:R`int rob(int[] a) { return robRange(a, 0, a.length - 1); }

int robRange(int[] a, int lo, int hi) {
    int prev2 = 0, prev1 = 0;
    for (int i = lo; i <= hi; i++) {
        int cur = Math.max(prev1, prev2 + a[i]);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}

int robCircle(int[] a) {
    if (a.length == 1) return a[0];
    return Math.max(robRange(a, 0, a.length - 2), robRange(a, 1, a.length - 1));
}

int deleteAndEarn(int[] nums) {               // value v earns v * count(v); v-1 and v+1 vanish
    int max = 0;
    for (int x : nums) max = Math.max(max, x);
    int[] gain = new int[max + 1];
    for (int x : nums) gain[x] += x;
    return robRange(gain, 0, max);            // adjacent VALUES conflict
}`,
tc:"O(n)",sc:"O(1)",
why:"One pass with two rolling values per run; the circular version is two linear runs.",
traps:["Circle with one house: both ranges are empty, so return a[0].","Greedy choices (every other house) fail on inputs like [2, 1, 1, 2].","Delete and Earn: bucket by value first, then robbers on values."],
lc:[[198,"House Robber","M","skip or take"],[213,"House Robber II","M","two linear runs"],[740,"Delete and Earn","M","bucket values, then rob"],[337,"House Robber III","M","tree version → DP on trees"]]},

{id:"dp-grid",s:9,c:"Dynamic programming",n:"Grid DP",g:"Cell from top and left; one row of memory is enough",pri:"Core",
use:["Count paths or minimise path cost moving right and down","Obstacles, triangles, largest square of 1s","Dungeon-type problems that must be solved backwards"],
not:"Moves can go in all four directions: that’s a shortest-path graph problem (BFS / Dijkstra).",
idea:"With moves only right and down, cell (r, c) is reached only from (r−1, c) or (r, c−1), so dp[r][c] combines those two. Processing row by row, the previous row is all you need: dp[c] still holds the cell above, and dp[c−1] already holds the cell to the left.",
inv:"Before updating dp[c] in row r: dp[c] = value for (r−1, c) and dp[c−1] = value for (r, c−1).",
ps:R`dp = row of size n
for r in 0 .. m-1:
    for c in 0 .. n-1:
        if blocked(r, c): dp[c] = 0 (or inf); continue
        if r == 0 and c == 0: dp[c] = start
        else: dp[c] = combine(dp[c] /*up*/, dp[c-1] /*left*/) + cost(r, c)
return dp[n-1]`,
java:R`int uniquePathsWithObstacles(int[][] g) {
    int n = g[0].length;
    int[] dp = new int[n];
    dp[0] = 1;
    for (int[] row : g)
        for (int c = 0; c < n; c++) {
            if (row[c] == 1) dp[c] = 0;                // obstacle
            else if (c > 0) dp[c] += dp[c - 1];        // up (already in dp[c]) + left
        }
    return dp[n - 1];
}

int minPathSum(int[][] g) {
    int m = g.length, n = g[0].length;
    int[] dp = new int[n];
    for (int r = 0; r < m; r++)
        for (int c = 0; c < n; c++) {
            if (r == 0 && c == 0) dp[c] = g[0][0];
            else if (r == 0) dp[c] = dp[c - 1] + g[r][c];
            else if (c == 0) dp[c] = dp[c] + g[r][c];
            else dp[c] = Math.min(dp[c], dp[c - 1]) + g[r][c];
        }
    return dp[n - 1];
}

int maximalSquare(char[][] m) {                       // side of largest square ending at (r, c)
    int n = m[0].length, best = 0, diag = 0;
    int[] dp = new int[n + 1];
    for (char[] row : m)
        for (int c = 1; c <= n; c++) {
            int up = dp[c];
            dp[c] = row[c - 1] == '1' ? 1 + Math.min(diag, Math.min(up, dp[c - 1])) : 0;
            diag = up;                                // becomes the diagonal for c + 1
            best = Math.max(best, dp[c]);
        }
    return best * best;
}`,
tc:"O(m·n)",sc:"O(n)",
why:"Each cell is computed once from O(1) neighbours. Keeping one row reduces space from m·n to n.",
traps:["Maximal square needs the diagonal value from the previous row: save it before overwriting.","Initialize the first row and column correctly (one path along each edge).","Dungeon Game must be filled from the bottom-right: the required health depends on the future."],
lc:[[62,"Unique Paths","M","up + left"],[63,"Unique Paths II","M","obstacles reset to 0"],[64,"Minimum Path Sum","M","min(up, left) + cost"],[120,"Triangle","M","bottom-up rows"],[221,"Maximal Square","M","1 + min of three"],[174,"Dungeon Game","H","fill backwards"]]},

{id:"knap01",s:9,c:"Dynamic programming",n:"0/1 knapsack",g:"Each item once: loop capacity DOWNWARD",pri:"Core",
use:["Choose a subset under a capacity or hitting an exact sum","Partition into two equal sums, assign + or − signs","Each item can be taken at most once"],
not:"Items can be reused: unbounded knapsack (capacity loop goes upward).",
idea:"dp[c] = best value (or reachability, or count) with capacity c using the items so far. For each item, dp[c] = max(dp[c], dp[c − w] + v). Looping c from high to low means dp[c − w] still holds the value from BEFORE this item, so the item is used at most once.",
inv:"After processing item i, dp[c] is the optimum over items 0..i with capacity c.",
ps:R`dp[0] = base (true / 0 / 1), others = false / 0
for each item (w, v):
    for c from C down to w:                  // DOWNWARD: item used once
        dp[c] = best(dp[c], dp[c - w] + v)   // or OR for reachability, + for counting
return dp[C]`,
java:R`boolean canPartition(int[] a) {
    int total = 0;
    for (int x : a) total += x;
    if ((total & 1) == 1) return false;
    int target = total / 2;
    boolean[] dp = new boolean[target + 1];
    dp[0] = true;
    for (int x : a)
        for (int c = target; c >= x; c--)          // downward
            dp[c] = dp[c] || dp[c - x];
    return dp[target];
}

int findTargetSumWays(int[] a, int target) {      // P - N = target, P + N = total
    int total = 0;
    for (int x : a) total += x;
    if (Math.abs(target) > total || ((total + target) & 1) == 1) return 0;
    int P = (total + target) / 2;                 // count subsets with sum P
    int[] dp = new int[P + 1];
    dp[0] = 1;
    for (int x : a)
        for (int c = P; c >= x; c--) dp[c] += dp[c - x];
    return dp[P];
}`,
tc:"O(n · C)",sc:"O(C)",
why:"n items × C capacities, O(1) each. It is pseudo-polynomial: fast when C (the target sum) is small, slow when values are huge.",
traps:["Upward loop silently turns it into unbounded knapsack (items reused).","Target Sum: zeros double the count; the subset-sum reduction handles them, but (total + target) must be even and non-negative.","2D table first, then compress, if you are unsure of the loop direction."],
lc:[[416,"Partition Equal Subset Sum","M","reach total / 2"],[494,"Target Sum","M","count subsets with sum P"],[1049,"Last Stone Weight II","M","closest to total / 2"],[474,"Ones and Zeroes","M","two capacities"]]},

{id:"knap-unbounded",s:9,c:"Dynamic programming",n:"Unbounded knapsack (coin change)",g:"Items reusable: loop capacity UPWARD; loop order decides combos vs orders",pri:"Core",
use:["Coins or items can be used any number of times","Minimum number of coins, number of ways to make change","Perfect squares, integer break"],
not:"Each item at most once: 0/1 knapsack.",
idea:"Looping capacity upward lets dp[c − w] already include this item, so it can be reused. Loop ORDER matters when counting: coins outside, amounts inside counts each combination once (1+2 equals 2+1). Amounts outside, coins inside counts ordered sequences (permutations).",
inv:"Coins-outer: after coin i, dp[c] counts combinations of coins 0..i summing to c.",
ps:R`// minimum coins
dp[0] = 0; dp[1..A] = inf
for c in 1 .. A:
    for coin in coins:
        if coin <= c: dp[c] = min(dp[c], dp[c - coin] + 1)

// number of combinations (order doesn't matter)
dp[0] = 1
for coin in coins:            // coins OUTER
    for c in coin .. A:       // upward
        dp[c] += dp[c - coin]`,
java:R`int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, amount + 1);                  // "infinity" that can't overflow
    dp[0] = 0;
    for (int c = 1; c <= amount; c++)
        for (int coin : coins)
            if (coin <= c) dp[c] = Math.min(dp[c], dp[c - coin] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}

int change(int amount, int[] coins) {             // combinations (LC 518)
    int[] dp = new int[amount + 1];
    dp[0] = 1;
    for (int coin : coins)
        for (int c = coin; c <= amount; c++) dp[c] += dp[c - coin];
    return dp[amount];
}

int combinationSum4(int[] nums, int target) {     // ordered sequences (LC 377)
    int[] dp = new int[target + 1];
    dp[0] = 1;
    for (int c = 1; c <= target; c++)             // amount OUTER
        for (int x : nums) if (x <= c) dp[c] += dp[c - x];
    return dp[target];
}`,
tc:"O(n · A)",sc:"O(A)",
why:"A amounts × n coins, O(1) per pair.",
traps:["Using Integer.MAX_VALUE as infinity and then adding 1 overflows to negative.","Swapping loop order changes combinations into permutations.","Greedy (largest coin first) fails for coins like [1, 3, 4] with amount 6."],
lc:[[322,"Coin Change","M","min coins"],[518,"Coin Change II","M","coins outer = combinations"],[377,"Combination Sum IV","M","amount outer = orders"],[279,"Perfect Squares","M","squares as coins"]]},

{id:"lcs",s:9,c:"Dynamic programming",n:"Two-sequence DP (LCS, edit distance)",g:"dp[i][j] over prefixes of both strings",pri:"Core",
use:["Longest common subsequence, edit distance, deletions to make equal","Interleaving, distinct subsequences, regex or wildcard matching","Any comparison of two strings or arrays position by position"],
not:"Substrings that must be contiguous with one string: sliding window or KMP.",
idea:"dp[i][j] answers the question for the prefixes a[0..i) and b[0..j). Look at the last characters. If they match, both can be consumed together (dp[i−1][j−1] + 1). If not, drop one from either side and take the better. The extra row and column of zeros represent empty prefixes.",
inv:"dp[i][j] is final for prefixes of length i and j once all (i′ ≤ i, j′ ≤ j) cells before it are filled.",
ps:R`dp = (m+1) x (n+1), row 0 and column 0 = base (empty prefix)
for i in 1 .. m:
    for j in 1 .. n:
        if a[i-1] == b[j-1]: dp[i][j] = dp[i-1][j-1] + 1
        else:                dp[i][j] = max(dp[i-1][j], dp[i][j-1])
return dp[m][n]

edit distance mismatch: 1 + min(dp[i-1][j-1] /*replace*/, dp[i-1][j] /*delete*/, dp[i][j-1] /*insert*/)
edit distance base:     dp[i][0] = i, dp[0][j] = j`,
java:R`int longestCommonSubsequence(String a, String b) {
    int m = a.length(), n = b.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 1; i <= m; i++)
        for (int j = 1; j <= n; j++)
            dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1)
                     ? dp[i - 1][j - 1] + 1
                     : Math.max(dp[i - 1][j], dp[i][j - 1]);
    return dp[m][n];
}

int minDistance(String a, String b) {                 // edit distance, one row
    int m = a.length(), n = b.length();
    int[] dp = new int[n + 1];
    for (int j = 0; j <= n; j++) dp[j] = j;           // "" -> b[0..j): j inserts
    for (int i = 1; i <= m; i++) {
        int diag = dp[0];                             // dp[i-1][0]
        dp[0] = i;
        for (int j = 1; j <= n; j++) {
            int up = dp[j];                           // dp[i-1][j]
            if (a.charAt(i - 1) == b.charAt(j - 1)) dp[j] = diag;
            else dp[j] = 1 + Math.min(diag, Math.min(up, dp[j - 1]));
            diag = up;
        }
    }
    return dp[n];
}`,
tc:"O(m·n)",sc:"O(m·n) · O(n) rolled",
why:"m·n cells, each from three neighbours in O(1). Only the previous row (plus one saved diagonal) is needed for the rolled version.",
traps:["Index shift: dp[i][j] compares a[i−1] with b[j−1].","Rolled arrays lose the diagonal unless you save it before overwriting.","Edit distance base cases are i and j, not 0."],
lc:[[1143,"Longest Common Subsequence","M","the template"],[72,"Edit Distance","M","three operations"],[583,"Delete Operation for Two Strings","M","m + n − 2·LCS"],[97,"Interleaving String","M","dp over both prefixes"],[115,"Distinct Subsequences","H","count matches"],[10,"Regular Expression Matching","H","'*' looks back two"]]},

{id:"lis",s:9,c:"Dynamic programming",n:"Longest increasing subsequence",g:"O(n²) DP, or O(n log n) with tails + lower bound",pri:"Core",
use:["Longest increasing or non-decreasing subsequence","Nesting problems (envelopes, boxes) after sorting","Minimum removals to make a sequence increasing or mountain-shaped"],
not:"The subsequence must be contiguous: a single pass is enough.",
idea:"O(n²): dp[i] = 1 + max dp[j] over j < i with a[j] < a[i]. O(n log n): tails[k] is the smallest possible tail of an increasing subsequence of length k+1. tails is always sorted, so for each x, lower-bound its position: replace that tail, or append if x is larger than all. The length of tails is the LIS length (tails itself is not the subsequence).",
inv:"tails is strictly increasing, and tails[k] is the minimum tail over all increasing subsequences of length k+1 seen so far.",
dry:R`a = [10, 9, 2, 5, 3, 7, 101, 18]
10 → [10]
 9 → [9]            (replace: smaller tail for length 1)
 2 → [2]
 5 → [2, 5]
 3 → [2, 3]
 7 → [2, 3, 7]
101 → [2, 3, 7, 101]
18 → [2, 3, 7, 18]  → length 4`,
ps:R`tails = []
for x in a:
    i = lowerBound(tails, x)      // first tail >= x  (upper bound for non-decreasing)
    if i == len(tails): tails.append(x)
    else: tails[i] = x            // a smaller tail for length i+1
return len(tails)`,
java:R`int lengthOfLIS(int[] a) {
    int[] tails = new int[a.length];
    int len = 0;
    for (int x : a) {
        int lo = 0, hi = len;                    // lower bound in tails[0..len)
        while (lo < hi) {
            int mid = lo + (hi - lo) / 2;
            if (tails[mid] >= x) hi = mid; else lo = mid + 1;   // ADAPT: > x for non-decreasing
        }
        tails[lo] = x;
        if (lo == len) len++;
    }
    return len;
}

int maxEnvelopes(int[][] env) {                  // width asc, height DESC on ties
    Arrays.sort(env, (p, q) -> p[0] != q[0] ? Integer.compare(p[0], q[0]) : Integer.compare(q[1], p[1]));
    int[] h = new int[env.length];
    for (int i = 0; i < env.length; i++) h[i] = env[i][1];
    return lengthOfLIS(h);                       // LIS on heights
}`,
tc:"O(n log n) · O(n²) simple DP",sc:"O(n)",
why:"n elements, each doing a binary search over tails (length ≤ n): O(n log n). The O(n²) DP compares every pair.",
traps:["tails is not the actual subsequence; reconstruct with parent indices if you need it.","Strictly increasing uses lower bound (≥); non-decreasing uses upper bound (>).","Envelopes: sort equal widths by height descending so two of the same width can’t chain."],
lc:[[300,"Longest Increasing Subsequence","M","tails + lower bound"],[354,"Russian Doll Envelopes","H","sort trick + LIS"],[673,"Number of Longest Increasing Subsequence","M","O(n²) with counts"],[368,"Largest Divisible Subset","M","O(n²) with parents"],[1671,"Minimum Number of Removals to Make Mountain Array","H","LIS from both sides"]]},

{id:"palin",s:9,c:"Dynamic programming",n:"Palindromic DP",g:"Expand around 2n−1 centres, or dp over [i, j]",pri:"Core",
use:["Longest palindromic substring, count palindromic substrings","Longest palindromic subsequence","Minimum cuts for palindrome partitioning"],
not:"Very long strings needing O(n): Manacher’s algorithm (rarely expected in interviews).",
idea:"Substring: every palindrome has a centre, either a character or a gap between two, so 2n − 1 centres. Expand outward while the ends match. Subsequence: dp[i][j] for s[i..j]: if the ends match, 2 + dp[i+1][j−1]; otherwise drop one end. Fill by increasing length (i from the end), because dp[i][j] needs dp[i+1][…].",
inv:"Subsequence DP: when dp[i][j] is computed, all shorter ranges inside it are final.",
ps:R`// substring: expand
for centre in 0 .. 2n-2:
    l = centre / 2, r = l + centre % 2
    while l >= 0 and r < n and s[l] == s[r]: l -= 1; r += 1
    palindrome = s[l+1 .. r-1]

// subsequence: interval DP
for i from n-1 down to 0:
    dp[i][i] = 1
    for j in i+1 .. n-1:
        if s[i] == s[j]: dp[i][j] = dp[i+1][j-1] + 2
        else:            dp[i][j] = max(dp[i+1][j], dp[i][j-1])`,
java:R`String longestPalindrome(String s) {
    int bestL = 0, bestLen = 0, n = s.length();
    for (int centre = 0; centre < 2 * n - 1; centre++) {
        int l = centre / 2, r = l + centre % 2;          // odd and even centres
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { l--; r++; }
        if (r - l - 1 > bestLen) { bestLen = r - l - 1; bestL = l + 1; }
    }
    return s.substring(bestL, bestL + bestLen);
}

int countSubstrings(String s) {                          // same loop, count expansions
    int n = s.length(), count = 0;
    for (int centre = 0; centre < 2 * n - 1; centre++) {
        int l = centre / 2, r = l + centre % 2;
        while (l >= 0 && r < n && s.charAt(l) == s.charAt(r)) { count++; l--; r++; }
    }
    return count;
}

int longestPalindromeSubseq(String s) {
    int n = s.length();
    int[][] dp = new int[n][n];
    for (int i = n - 1; i >= 0; i--) {                   // i descending: needs dp[i+1]
        dp[i][i] = 1;
        for (int j = i + 1; j < n; j++)
            dp[i][j] = s.charAt(i) == s.charAt(j) ? dp[i + 1][j - 1] + 2
                                                  : Math.max(dp[i + 1][j], dp[i][j - 1]);
    }
    return dp[0][n - 1];
}`,
tc:"O(n²)",sc:"O(1) expand · O(n²) table",
why:"2n − 1 centres, each expanding up to n/2: O(n²) with no extra memory. The interval table has n²/2 cells, O(1) each.",
traps:["Forgetting even-length centres (‘abba’).","Filling the subsequence table with i ascending reads cells that aren’t computed yet.","LPS = LCS(s, reverse(s)) also works, same O(n²)."],
lc:[[5,"Longest Palindromic Substring","M","expand around centre"],[647,"Palindromic Substrings","M","count expansions"],[516,"Longest Palindromic Subsequence","M","interval DP"],[131,"Palindrome Partitioning","M","backtracking + isPal table"],[132,"Palindrome Partitioning II","H","min cuts DP"]]},

{id:"interval-dp",s:9,c:"Dynamic programming",n:"Interval DP",g:"dp[i][j] = best split point k inside the range",pri:"Advanced",
use:["Burst balloons, merge stones, cut a stick, matrix chain","The cost of combining depends on the whole range","‘Last operation’ thinking: which element is handled last in [i, j]?"],
not:"Decisions are local to one end (take left or right): a simpler two-pointer DP.",
idea:"Solve every range by trying each position k as the split, or as the LAST thing done inside the range, and combining the two independent sub-ranges. Small ranges are needed first, so iterate by increasing length. Burst Balloons: if k is the last balloon burst in (i, j), its neighbours at that moment are exactly i and j, so the cost is a[i]·a[k]·a[j].",
inv:"All ranges shorter than the current length are already final.",
ps:R`for len in 2 .. n:                    // range length (problem-dependent)
    for i in 0 .. n - len:
        j = i + len - 1
        dp[i][j] = best over k in (i .. j) of
                   dp[i][k] + dp[k][j] + cost(i, k, j)
return dp[0][n-1]`,
java:R`int maxCoins(int[] nums) {                        // Burst Balloons
    int n = nums.length + 2;
    int[] a = new int[n];
    a[0] = a[n - 1] = 1;                            // virtual border balloons
    for (int i = 0; i < nums.length; i++) a[i + 1] = nums[i];
    int[][] dp = new int[n][n];                     // dp[i][j]: best for open interval (i, j)
    for (int len = 2; len < n; len++)
        for (int i = 0; i + len < n; i++) {
            int j = i + len;
            for (int k = i + 1; k < j; k++)          // k = LAST balloon burst in (i, j)
                dp[i][j] = Math.max(dp[i][j], dp[i][k] + dp[k][j] + a[i] * a[k] * a[j]);
        }
    return dp[0][n - 1];
}

int minScoreTriangulation(int[] v) {               // polygon triangulation
    int n = v.length;
    int[][] dp = new int[n][n];
    for (int len = 2; len < n; len++)
        for (int i = 0; i + len < n; i++) {
            int j = i + len;
            dp[i][j] = Integer.MAX_VALUE;
            for (int k = i + 1; k < j; k++)
                dp[i][j] = Math.min(dp[i][j], dp[i][k] + dp[k][j] + v[i] * v[k] * v[j]);
        }
    return dp[0][n - 1];
}`,
tc:"O(n³)",sc:"O(n²)",
why:"O(n²) ranges, each trying O(n) split points.",
traps:["Thinking of k as the FIRST balloon burst: its neighbours then depend on later choices, so subproblems aren’t independent.","Iterating i and j in plain order reads ranges that aren’t computed yet; go by length.","Open vs closed interval definitions must match the base case."],
lc:[[312,"Burst Balloons","H","k burst last"],[1039,"Minimum Score Triangulation of Polygon","M","triangle (i, k, j)"],[1547,"Minimum Cost to Cut a Stick","H","sort cuts, add borders"],[375,"Guess Number Higher or Lower II","M","minimax over k"]]},

{id:"state-machine",s:9,c:"Dynamic programming",n:"State machine DP (stocks)",g:"A few states per day; each transition is an action",pri:"High",
use:["Buy/sell stock with limits, cooldown or fees","Any process where each step is in one of a few modes (holding, not holding, cooling down)"],
not:"Only one transaction: a running minimum is enough.",
idea:"Name the states you can be in at the end of a day (hold, sold today, rest) and write each state’s best profit from yesterday’s states plus the action that moves between them. All states update together from yesterday’s values, so use temporaries.",
inv:"After day i, each state variable is the best profit achievable ending day i in that state.",
ps:R`hold = -inf, sold = 0, rest = 0
for p in prices:
    newHold = max(hold, rest - p)    // keep holding, or buy after resting
    newSold = hold + p               // sell today
    newRest = max(rest, sold)        // cooldown passes
    hold, sold, rest = newHold, newSold, newRest
return max(sold, rest)`,
java:R`int maxProfitCooldown(int[] prices) {          // LC 309
    int hold = Integer.MIN_VALUE / 2, sold = 0, rest = 0;
    for (int p : prices) {
        int h = Math.max(hold, rest - p);
        int s = hold + p;
        int r = Math.max(rest, sold);
        hold = h; sold = s; rest = r;
    }
    return Math.max(sold, rest);
}

int maxProfitFee(int[] prices, int fee) {      // LC 714: unlimited trades, fee per sale
    int cash = 0, hold = -prices[0];
    for (int i = 1; i < prices.length; i++) {
        cash = Math.max(cash, hold + prices[i] - fee);
        hold = Math.max(hold, cash - prices[i]);   // same-day sell+buy is never profitable
    }
    return cash;
}

int maxProfitK(int k, int[] prices) {          // LC 188: at most k transactions
    int[] buy = new int[k + 1], sell = new int[k + 1];
    Arrays.fill(buy, Integer.MIN_VALUE / 2);
    for (int p : prices)
        for (int t = 1; t <= k; t++) {
            buy[t] = Math.max(buy[t], sell[t - 1] - p);   // t-th buy uses t-1 completed sells
            sell[t] = Math.max(sell[t], buy[t] + p);
        }
    return sell[k];
}`,
tc:"O(n) · O(n·k) with k transactions",sc:"O(1) · O(k)",
why:"A constant number of states per day; with k transactions, 2k states per day.",
traps:["Updating hold before computing sold uses today’s value twice: compute from yesterday’s values.","Integer.MIN_VALUE + p overflows: use MIN_VALUE / 2 as minus infinity.","Count a transaction at buy or at sell, consistently."],
lc:[[122,"Best Time to Buy and Sell Stock II","M","hold / cash"],[309,"Best Time to Buy and Sell Stock with Cooldown","M","hold / sold / rest"],[714,"Best Time to Buy and Sell Stock with Transaction Fee","M","fee on sale"],[123,"Best Time to Buy and Sell Stock III","H","k = 2"],[188,"Best Time to Buy and Sell Stock IV","H","buy[t], sell[t]"]]},

{id:"tree-dp",s:9,c:"Dynamic programming",n:"DP on trees",g:"Return a small tuple per node: (take, skip)",pri:"High",
use:["Choose nodes with a constraint between parent and child (rob, cameras, cover)","Each node’s best depends on its children’s best in a few states","Sums over all nodes as root (rerooting)"],
not:"The tree is a plain path: 1D DP is enough.",
idea:"Postorder DFS where each call returns the best value for each state of that node, e.g. {best if taken, best if not taken}. The parent combines its children’s tuples. Each subtree is solved once, so it is O(n), unlike naive recursion that re-solves grandchildren.",
inv:"dfs(node) returns, for each state of node, the optimum over its subtree.",
ps:R`dfs(node):                       // returns (take, skip)
    if node == null: return (0, 0)
    (lt, ls) = dfs(node.left)
    (rt, rs) = dfs(node.right)
    take = node.val + ls + rs       // children must be skipped
    skip = max(lt, ls) + max(rt, rs)
    return (take, skip)
answer = max(dfs(root))`,
java:R`int robTree(TreeNode root) {
    int[] r = robDfs(root);
    return Math.max(r[0], r[1]);
}

int[] robDfs(TreeNode n) {                   // {take, skip}
    if (n == null) return new int[]{0, 0};
    int[] L = robDfs(n.left), R = robDfs(n.right);
    int take = n.val + L[1] + R[1];
    int skip = Math.max(L[0], L[1]) + Math.max(R[0], R[1]);
    return new int[]{take, skip};
}

int cameras;

int minCameraCover(TreeNode root) {          // states: 0 = not covered, 1 = covered, 2 = has camera
    cameras = 0;
    return camDfs(root) == 0 ? cameras + 1 : cameras;
}

int camDfs(TreeNode n) {
    if (n == null) return 1;                 // null counts as covered
    int l = camDfs(n.left), r = camDfs(n.right);
    if (l == 0 || r == 0) { cameras++; return 2; }   // a child needs coverage
    if (l == 2 || r == 2) return 1;                  // covered by a child camera
    return 0;                                        // leave it for the parent
}`,
tc:"O(n)",sc:"O(h)",
why:"Each node is visited once and combines two constant-size tuples.",
traps:["Memoizing by node in a HashMap works but the tuple return is cleaner and faster.","Cameras: the root can end up uncovered; add one camera there.","Rerooting (LC 834) needs two passes: down for subtree sums, then up to shift the root."],
lc:[[337,"House Robber III","M","(take, skip)"],[968,"Binary Tree Cameras","H","three coverage states"],[124,"Binary Tree Maximum Path Sum","H","bottom-up gain"],[834,"Sum of Distances in Tree","H","rerooting"]]},

{id:"bitmask-dp",s:9,c:"Dynamic programming",n:"Bitmask DP",g:"State = which items are used, as bits; n ≤ ~20",pri:"Advanced",
use:["n is small (≤ 16–20) and the state is ‘which subset is used’","Partition into k groups with equal sums, assign tasks or people","Visit-all-nodes or travelling-salesman style problems"],
not:"n is large: 2ⁿ states explode.",
idea:"Encode the used set as an integer mask; bit i set means item i is used. dp[mask] stores what you need to continue from that set. For partitioning into k equal groups: fill buckets one at a time, so dp[mask] can store the current bucket’s fill (sum mod target). Every mask is reachable from smaller masks by adding one bit, so increasing mask order is a valid order.",
inv:"dp[mask] ≥ 0 exactly when the items in mask can fill complete buckets plus a partial bucket of dp[mask].",
ps:R`target = total / k
dp = [-1] * (1 << n); dp[0] = 0
for mask in 0 .. (1<<n) - 1:
    if dp[mask] == -1: continue
    for i in 0 .. n-1:
        if mask has bit i: continue
        if dp[mask] + a[i] <= target:        // fits in the current bucket
            dp[mask | 1<<i] = (dp[mask] + a[i]) % target
return dp[full] == 0`,
java:R`boolean canPartitionKSubsets(int[] a, int k) {
    int total = 0;
    for (int x : a) total += x;
    if (total % k != 0) return false;
    int target = total / k, n = a.length;
    Arrays.sort(a);
    if (a[n - 1] > target) return false;
    int[] dp = new int[1 << n];
    Arrays.fill(dp, -1);
    dp[0] = 0;
    for (int mask = 0; mask < (1 << n); mask++) {
        if (dp[mask] == -1) continue;
        for (int i = 0; i < n; i++) {
            if ((mask & (1 << i)) != 0) continue;
            if (dp[mask] + a[i] > target) break;          // sorted: later ones don't fit either
            dp[mask | (1 << i)] = (dp[mask] + a[i]) % target;
        }
    }
    return dp[(1 << n) - 1] == 0;
}

int shortestPathLength(int[][] graph) {                  // BFS over (node, visited mask)
    int n = graph.length, full = (1 << n) - 1;
    boolean[][] seen = new boolean[n][1 << n];
    Deque<int[]> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) { q.offer(new int[]{i, 1 << i}); seen[i][1 << i] = true; }
    for (int steps = 0; !q.isEmpty(); steps++)
        for (int size = q.size(); size > 0; size--) {
            int[] cur = q.poll();
            if (cur[1] == full) return steps;
            for (int nb : graph[cur[0]]) {
                int m = cur[1] | (1 << nb);
                if (!seen[nb][m]) { seen[nb][m] = true; q.offer(new int[]{nb, m}); }
            }
        }
    return -1;
}`,
tc:"O(2ⁿ · n)",sc:"O(2ⁿ)",
why:"2ⁿ masks, each trying n items. For n = 16 that is about one million steps. Visiting all nodes has n·2ⁿ states with up to n edges each: O(n²·2ⁿ).",
traps:["Operator precedence: write (mask & (1 << i)) != 0 with parentheses.","Greedy, or a TreeMap of group sums, is NOT a correct substitute for this search: it can commit to a bad grouping.","Memory: boolean[n][1 << n] for n = 20 is 20 million entries."],
lc:[[698,"Partition to K Equal Sum Subsets","M","bucket fill mod target"],[847,"Shortest Path Visiting All Nodes","H","BFS on (node, mask)"],[1986,"Minimum Number of Work Sessions to Finish the Tasks","M","same as k-partition, minimise k"],[526,"Beautiful Arrangement","M","dp over used numbers"],[1125,"Smallest Sufficient Team","H","mask of covered skills"]]}
);}
