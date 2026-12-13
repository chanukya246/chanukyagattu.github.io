{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 3 — BINARY SEARCH ================= */
{id:"bs-exact",s:3,c:"Binary search",n:"Standard binary search (closed [lo, hi])",g:"Find an exact target in a sorted array",pri:"Core",
use:["Sorted array (or monotone function) and you need the index of an exact value","Distinct values, or any matching index is fine"],
not:"You need the first or last occurrence, or an insert position: use lower / upper bound, which handle ‘not found’ cleanly.",
idea:"Compare the middle element with the target. Because the array is sorted, one comparison eliminates half of the remaining range. The closed interval [lo, hi] means both ends are still candidates, so the loop runs while the interval is non-empty (lo ≤ hi) and both updates step past mid.",
inv:"If the target exists, its index is in [lo, hi].",
ps:R`lo = 0, hi = n - 1             // closed interval: both ends are candidates
while lo <= hi:                  // non-empty while lo <= hi
    mid = lo + (hi - lo) / 2     // no overflow
    if a[mid] == target: return mid
    if a[mid] < target: lo = mid + 1     // mid and everything left are too small
    else:               hi = mid - 1     // mid and everything right are too big
return -1`,
java:R`int search(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;          // (lo + hi) / 2 overflows past 2^31 - 1
        if (a[mid] == target) return mid;
        if (a[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;                                 // lo is now the insert position
}

int mySqrt(int x) {                            // last m with m*m <= x
    long lo = 0, hi = x;
    while (lo <= hi) {
        long mid = lo + (hi - lo) / 2;
        if (mid * mid <= x) lo = mid + 1;      // mid works; try bigger
        else hi = mid - 1;
    }
    return (int) hi;                           // hi = last value that worked
}`,
tc:"O(log n)",sc:"O(1)",
why:"The interval size starts at n and at least halves every iteration: after k steps it is ≤ n/2ᵏ. The loop stops once the size drops below 1, so k ≤ ⌊log₂ n⌋ + 1 iterations of O(1) work.",
traps:["`(lo + hi) / 2` overflows when lo + hi > 2³¹ − 1.","Using `lo < hi` with a closed interval skips checking the last remaining element.","Writing `hi = mid` inside a `lo <= hi` loop can loop forever when lo == hi == mid.","sqrt: mid * mid overflows int, so use long."],
lc:[[704,"Binary Search","E","the template"],[374,"Guess Number Higher or Lower","E","API replaces the comparison"],[69,"Sqrt(x)","E","last m with m² ≤ x"],[367,"Valid Perfect Square","E","exact match on m²"],[35,"Search Insert Position","E","return lo (lower bound)"]]},

{id:"bs-lower",s:3,c:"Binary search",n:"Lower bound: first index with a[i] ≥ target",g:"First true in F F F T T T — first ≥ target",pri:"Core",
use:["First occurrence, insert position, ‘smallest element ≥ x’","Any monotone yes/no predicate: find the first index where it becomes true","Answer may be ‘past the end’ (n)"],
not:"The predicate isn’t monotone (true, false, true): binary search can’t decide which half to drop.",
idea:"Think of the array as a row of booleans: false while a[i] < target, true from some point on. Search for the boundary. Use a half-open range [lo, hi): hi = n is a legal answer meaning ‘no element qualifies’. If mid is true it might be the answer, so keep it (hi = mid). If mid is false it can’t be, so drop it (lo = mid + 1). The loop ends when lo == hi: one point, the first true.",
inv:"Everything before lo is false; everything at or after hi is true; the answer is in [lo, hi].",
dry:R`a = [1, 3, 3, 5, 8], target = 3   → expect 1
lo=0 hi=5  mid=2  a[2]=3 >= 3 → hi=2
lo=0 hi=2  mid=1  a[1]=3 >= 3 → hi=1
lo=0 hi=1  mid=0  a[0]=1 <  3 → lo=1
lo=1 hi=1  stop → 1

target = 9: lo walks right until lo = hi = 5 = n → "insert at the end"`,
ps:R`lo = 0, hi = n                // [lo, hi): hi = n means "nothing qualifies"
while lo < hi:                 // stop at lo == hi: one candidate left
    mid = lo + (hi - lo) / 2   // mid < hi always, so a[mid] is in bounds
    if a[mid] >= target:       // predicate TRUE: mid may be the answer
        hi = mid               // keep mid
    else:                      // predicate FALSE: mid can't be the answer
        lo = mid + 1           // discard mid
return lo                      // in [0, n]`,
java:R`import java.util.function.IntPredicate;

int lowerBound(int[] a, int target) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] >= target) hi = mid;        // ADAPT: the predicate
        else lo = mid + 1;
    }
    return lo;
}

// The same loop on any monotone predicate over [lo, hi)
int firstTrue(int lo, int hi, IntPredicate ok) {
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (ok.test(mid)) hi = mid;
        else lo = mid + 1;
    }
    return lo;                                  // hi (original) if never true
}

int[] searchRange(int[] a, int target) {       // first and last occurrence
    int first = lowerBound(a, target);
    if (first == a.length || a[first] != target) return new int[]{-1, -1};
    int last = lowerBound(a, target + 1) - 1;   // = upperBound(target) - 1
    return new int[]{first, last};
}`,
tc:"O(log n)",sc:"O(1)",
why:"Each iteration strictly shrinks hi − lo: hi = mid < hi, or lo = mid + 1 > lo. The size roughly halves, so about ⌈log₂(n + 1)⌉ iterations. It always terminates because mid < hi guarantees progress in both branches.",
traps:["hi = n − 1 can’t express ‘insert at the end’ (target bigger than everything).","Using `while (lo <= hi)` with `hi = mid` loops forever when lo == hi.","After the loop, check `lo < n && a[lo] == target` before claiming you found it.","`target + 1` overflows at Integer.MAX_VALUE: write an upperBound instead if that is possible."],
lc:[[35,"Search Insert Position","E","return lo directly"],[34,"Find First and Last Position of Element in Sorted Array","M","lower bound twice"],[278,"First Bad Version","E","firstTrue on isBadVersion"],[2300,"Successful Pairs of Spells and Potions","M","sort potions, lower bound per spell"],[2529,"Maximum Count of Positive Integer and Negative Integer","E","two bound searches"]]},

{id:"bs-upper",s:3,c:"Binary search",n:"Upper bound: first index with a[i] > target",g:"First element strictly greater; last occurrence = upper − 1",pri:"Core",
use:["Last occurrence of a value (upper − 1)","‘Smallest element strictly greater than x’, ‘latest timestamp ≤ t’","Weighted random pick: first prefix sum greater than a random r"],
not:"You want the first element ≥ x: that is lower bound. The only difference is ≤ versus < in the comparison.",
idea:"Same first-true loop as lower bound with a strict predicate: true when a[i] > target. Anything ≤ target is false and gets discarded with lo = mid + 1. Your weighted random code is exactly this template: the predicate is prefix[i] > r.",
note:"Naming check on the reference you pasted: it calls the weighted-random search a ‘Lower Bound variant’ but correctly says it finds the first index where prefix[index] > r. A strict > makes this upper_bound(r). Both are the same first-true template; only the predicate differs. If r were drawn from [1, total] instead of [0, total), the predicate would become prefix[i] ≥ r, which is lower bound.",
inv:"Everything before lo is ≤ target; everything at or after hi is > target.",
dry:R`w = [1, 3, 2]   prefix = [1, 4, 6]   total = 6,  r = nextInt(6) in {0..5}
r = 0       → index 0   (1/6)
r = 1, 2, 3 → index 1   (3/6)
r = 4, 5    → index 2   (2/6)      probabilities match the weights

Trace r = 4:
low=0 high=3  mid=1  prefix[1]=4  4 >= 4 → low = 2
low=2 high=3  mid=2  prefix[2]=6  4 >= 6 false → high = 2
low=2 high=2  stop → return 2      (first prefix > 4 is 6)`,
ps:R`lo = 0, hi = n
while lo < hi:
    mid = lo + (hi - lo) / 2
    if a[mid] <= target:       // not past target yet: answer is right of mid
        lo = mid + 1
    else:                      // a[mid] > target: mid may be the answer
        hi = mid
return lo                      // first index with a[lo] > target
                               // last occurrence of target = lo - 1 (check it)`,
java:R`import java.util.*;

class Solution {                              // 528. Random Pick with Weight
    private final int[] prefix;               // prefix[i] = w[0] + ... + w[i]
    private final Random rand = new Random();

    public Solution(int[] w) {
        prefix = new int[w.length];
        int run = 0;
        for (int i = 0; i < w.length; i++) {
            run += w[i];
            prefix[i] = run;
        }
    }

    public int pickIndex() {
        int total = prefix[prefix.length - 1];
        int r = rand.nextInt(total);          // r in [0, total)
        int low = 0, high = prefix.length;    // [low, high)

        while (low < high) {
            int mid = low + (high - low) / 2;
            if (r >= prefix[mid]) {           // prefix[mid] <= r: mid's bucket ends at or before r
                low = mid + 1;
            } else {
                high = mid;                   // prefix[mid] > r: mid is a candidate
            }
        }

        return low;                           // first index with prefix[index] > r
    }
}

int upperBound(int[] a, int target) {
    int lo = 0, hi = a.length;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] <= target) lo = mid + 1;   // ADAPT: the strict predicate
        else hi = mid;
    }
    return lo;
}

int lastOccurrence(int[] a, int target) {
    int i = upperBound(a, target) - 1;
    return (i >= 0 && a[i] == target) ? i : -1;
}`,
tc:"O(log n) per search · O(n) to build prefix",sc:"O(n) prefix array",
why:"Building the prefix array is one pass. Each pick is a binary search over n prefixes: O(log n), halving [low, high) every iteration as in lower bound.",
traps:["Mixing the range and the predicate: nextInt(total) gives [0, total), which needs the strict prefix > r. Using nextInt(total) + 1 with the same predicate skews the weights.","Prefix sums overflow if weights are large: use long when Σw can exceed 2³¹ − 1.","Last occurrence: upper − 1 may be −1 or a different value, so check both."],
lc:[[528,"Random Pick with Weight","M","first prefix > r"],[34,"Find First and Last Position of Element in Sorted Array","M","last = upper − 1"],[981,"Time Based Key-Value Store","M","latest timestamp ≤ t = upper − 1"],[1146,"Snapshot Array","M","latest snap ≤ id per index"],[744,"Find Smallest Letter Greater Than Target","E","upper bound with wrap-around"]]},

{id:"bs-rotated",s:3,c:"Binary search",n:"Search in rotated sorted array",g:"One half is always sorted: test if target lies in it",pri:"Core",
use:["Sorted array rotated at an unknown pivot","Find a target, or the minimum / rotation point"],
not:"Many duplicates (LC 81 / 154): the sorted-half test can fail, so the worst case degrades to O(n).",
idea:"Split at mid. At least one half, [lo..mid] or [mid..hi], is in sorted order, and you can tell which by comparing endpoints. If the target lies inside the sorted half’s value range, search there; otherwise it must be in the other half. For the minimum, compare a[mid] with a[hi]: if a[mid] > a[hi], the drop (and the minimum) is to the right.",
inv:"Search: if the target exists it is in [lo, hi]. Minimum: the minimum is always in [lo, hi].",
ps:R`// find target
lo = 0, hi = n - 1
while lo <= hi:
    mid = lo + (hi - lo) / 2
    if a[mid] == target: return mid
    if a[lo] <= a[mid]:                       // left half sorted
        if a[lo] <= target < a[mid]: hi = mid - 1
        else:                        lo = mid + 1
    else:                                     // right half sorted
        if a[mid] < target <= a[hi]: lo = mid + 1
        else:                        hi = mid - 1
return -1

// find minimum
lo = 0, hi = n - 1
while lo < hi:
    mid = lo + (hi - lo) / 2
    if a[mid] > a[hi]: lo = mid + 1           // drop is right of mid
    else:              hi = mid               // mid could be the minimum
return a[lo]`,
java:R`int searchRotated(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] == target) return mid;
        if (a[lo] <= a[mid]) {                        // <= : lo may equal mid
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}

int findMin(int[] a) {
    int lo = 0, hi = a.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] > a[hi]) lo = mid + 1;
        else if (a[mid] < a[hi]) hi = mid;
        else hi--;                                    // duplicates only (LC 154): can't tell
    }
    return a[lo];
}`,
tc:"O(log n) · O(n) worst with duplicates",sc:"O(1)",
why:"Each step discards half of the range as in standard binary search. With duplicates, a[mid] == a[hi] gives no information and only one element can be dropped, so the worst case (all equal) is n steps.",
traps:["`a[lo] < a[mid]` (strict) fails for two-element ranges where lo == mid.","For the minimum, compare with a[hi], not a[lo]: an unrotated array would mislead the a[lo] comparison.","Mixing inclusive and exclusive bounds in the ‘target is in the sorted half’ test."],
lc:[[33,"Search in Rotated Sorted Array","M","sorted-half test"],[153,"Find Minimum in Rotated Sorted Array","M","compare with a[hi]"],[81,"Search in Rotated Sorted Array II","M","duplicates: shrink both ends"],[154,"Find Minimum in Rotated Sorted Array II","H","duplicates: hi−−"]]},

{id:"bs-2d",s:3,c:"Binary search",n:"Search a 2D matrix",g:"Flatten a fully sorted matrix, or walk the staircase",pri:"High",
use:["Each row is sorted and each row starts after the previous row ends: one sorted list","Rows and columns sorted independently: staircase from a corner","Kth smallest in a sorted matrix: binary search on the value"],
not:"Rows are sorted but unrelated to each other: binary search each row, O(m log n).",
idea:"If the whole matrix is one sorted sequence in row-major order, index k maps to (k / cols, k % cols), so it is ordinary binary search over m·n positions. If only rows and columns are sorted, start at the top-right: moving left makes values smaller, moving down makes them bigger, so every comparison discards a full row or column.",
inv:"Staircase: the target, if present, lies in rows r..m−1 and columns 0..c.",
ps:R`// fully sorted: binary search over [0, m*n)
lo = 0, hi = m*n - 1
while lo <= hi:
    mid = lo + (hi - lo) / 2
    v = M[mid / cols][mid % cols]
    compare v with target as in standard binary search

// rows and columns sorted: staircase
r = 0, c = cols - 1
while r < rows and c >= 0:
    if M[r][c] == target: return true
    if M[r][c] > target: c -= 1      // whole column below is bigger
    else:                r += 1      // whole row to the left is smaller`,
java:R`boolean searchMatrix(int[][] m, int target) {         // LC 74
    int rows = m.length, cols = m[0].length;
    int lo = 0, hi = rows * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = m[mid / cols][mid % cols];               // divide by COLUMNS
        if (v == target) return true;
        if (v < target) lo = mid + 1; else hi = mid - 1;
    }
    return false;
}

boolean searchMatrixII(int[][] m, int target) {       // LC 240
    int r = 0, c = m[0].length - 1;
    while (r < m.length && c >= 0) {
        if (m[r][c] == target) return true;
        if (m[r][c] > target) c--; else r++;
    }
    return false;
}`,
tc:"O(log(m·n)) · O(m + n) staircase",sc:"O(1)",
why:"Flattened: standard binary search over m·n cells. Staircase: each step removes a row or a column, and there are m + n of them.",
traps:["Dividing the index by the number of rows instead of columns.","Starting the staircase at top-left or bottom-right: both moves change the value in the same direction, so nothing is ruled out.","rows × cols can overflow int for huge virtual matrices."],
lc:[[74,"Search a 2D Matrix","M","flatten index"],[240,"Search a 2D Matrix II","M","staircase from top-right"],[1351,"Count Negative Numbers in a Sorted Matrix","E","staircase counting"],[378,"Kth Smallest Element in a Sorted Matrix","M","binary search on value + staircase count"]]},

{id:"bs-answer-min",s:3,c:"Binary search",n:"Binary search on answer (minimize)",g:"Smallest x where feasible(x) is true",pri:"Core",
use:["‘minimum capacity / speed / days / largest-sum such that it is possible’","You can check ‘is x enough?’ quickly, but can’t compute x directly","Feasibility is monotone: if x works, every bigger x works"],
not:"Feasibility isn’t monotone in x, or a direct formula exists.",
idea:"Don’t search the array; search the range of possible answers. A feasibility check (usually a greedy O(n) simulation) turns each candidate into true or false, and monotonicity makes it F F F T T T. The lower-bound loop finds the first true.",
inv:"The answer is always in [lo, hi]; feasible(hi) is true.",
ps:R`lo = smallest possible answer          // e.g. max(weights), 1
hi = largest possible answer           // e.g. sum(weights), max(piles); must be feasible
while lo < hi:
    mid = lo + (hi - lo) / 2
    if feasible(mid): hi = mid         // works; a smaller one may too
    else:             lo = mid + 1     // fails; need bigger
return lo`,
java:R`int minEatingSpeed(int[] piles, int h) {                 // Koko
    int lo = 1, hi = 0;
    for (int p : piles) hi = Math.max(hi, p);              // eating max(piles)/hr always works
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (hoursNeeded(piles, mid) <= h) hi = mid;        // ADAPT: feasible(mid)
        else lo = mid + 1;
    }
    return lo;
}

long hoursNeeded(int[] piles, int k) {
    long hours = 0;                                        // long: can exceed int
    for (int p : piles) hours += (p + k - 1) / k;          // ceil(p / k)
    return hours;
}

int shipWithinDays(int[] w, int days) {
    int lo = 0, hi = 0;
    for (int x : w) { lo = Math.max(lo, x); hi += x; }     // lo = heaviest package!
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        int need = 1, load = 0;                            // greedy: fill each day
        for (int x : w) {
            if (load + x > mid) { need++; load = 0; }
            load += x;
        }
        if (need <= days) hi = mid; else lo = mid + 1;
    }
    return lo;
}`,
tc:"O(n · log(range))",sc:"O(1)",
why:"The answer range has size R = hi − lo, so about log₂ R checks, each an O(n) greedy pass. For Koko, R ≤ 10⁹, so about 30 passes.",
traps:["A lower bound that is too small: for shipping, lo must be max(weights), or the greedy check misbehaves.","Ceiling division: (p + k − 1) / k, or Math.ceil on doubles (slower, precision risk).","Summing hours in int overflows.","Check monotonicity before using this pattern."],
lc:[[875,"Koko Eating Bananas","M","speed vs hours"],[1011,"Capacity To Ship Packages Within D Days","M","greedy day count"],[1482,"Minimum Number of Days to Make m Bouquets","M","count adjacent bloomed runs"],[410,"Split Array Largest Sum","H","same check as shipping"],[2064,"Minimized Maximum of Products Distributed to Any Store","M","stores needed per cap"]]},

{id:"bs-answer-max",s:3,c:"Binary search",n:"Binary search on answer (maximize)",g:"Largest x where feasible(x) is true — upper mid",pri:"High",
use:["‘maximum minimum distance / most candies / largest k such that it is still possible’","Feasibility is T T T F F F: bigger x eventually fails"],
not:"Minimizing: use the lower-bound version, where mid rounds down.",
idea:"Find the last true instead of the first. When mid is true you keep it with lo = mid. That is only safe if mid rounds UP; otherwise with hi = lo + 1, mid = lo, lo = mid makes no progress and the loop never ends.",
inv:"feasible(lo) is true; the answer is in [lo, hi].",
dry:R`lo = 3, hi = 4 (feasible(3) = true, feasible(4) = true)
down mid = 3 + (4-3)/2 = 3 → feasible → lo = 3 → no change → INFINITE LOOP
up   mid = 3 + (4-3+1)/2 = 4 → feasible → lo = 4 → lo == hi → stop ✓`,
ps:R`lo = smallest answer (known feasible), hi = largest candidate
while lo < hi:
    mid = lo + (hi - lo + 1) / 2     // UPPER mid
    if feasible(mid): lo = mid       // works; try bigger
    else:             hi = mid - 1   // fails; everything >= mid fails
return lo`,
java:R`int maxDistance(int[] pos, int m) {                // Magnetic Force Between Two Balls
    Arrays.sort(pos);
    int lo = 1, hi = pos[pos.length - 1] - pos[0];
    while (lo < hi) {
        int mid = lo + (hi - lo + 1) / 2;             // round up
        if (canPlace(pos, m, mid)) lo = mid;          // ADAPT: feasible(mid)
        else hi = mid - 1;
    }
    return lo;
}

boolean canPlace(int[] pos, int m, int gap) {         // greedy: place as early as possible
    int placed = 1, last = pos[0];
    for (int i = 1; i < pos.length && placed < m; i++) {
        if (pos[i] - last >= gap) { placed++; last = pos[i]; }
    }
    return placed >= m;
}`,
tc:"O(n log n + n · log(range))",sc:"O(1) beyond sorting",
why:"Sorting costs O(n log n) once. Then log₂(range) feasibility checks, each O(n).",
traps:["Rounding mid down with `lo = mid` is the classic infinite loop.","lo must be feasible from the start, or the answer may be infeasible.","The greedy check must place the first item at the first position."],
lc:[[1552,"Magnetic Force Between Two Balls","M","max min gap"],[2226,"Maximum Candies Allocated to K Children","M","pile size vs children"],[1898,"Maximum Number of Removable Characters","M","is p still a subsequence?"],[1231,"Divide Chocolate","H","maximize the smallest piece"]]},

{id:"bs-peak",s:3,c:"Binary search",n:"Peak finding",g:"Follow the uphill slope: a peak must exist that way",pri:"High",
use:["Find any local maximum in an unsorted array","Mountain arrays: find the summit, then search each side","Neighbours differ, and out-of-bounds counts as −∞"],
not:"You need the global maximum: that needs a full O(n) scan.",
idea:"The array isn’t sorted, but the slope at mid is still informative. If a[mid] < a[mid+1], walking right keeps going up until a drop or the edge (−∞), so a peak exists on the right. Otherwise mid itself or something to its left is a peak. Each comparison safely discards half.",
inv:"A peak always exists in [lo, hi].",
ps:R`lo = 0, hi = n - 1
while lo < hi:
    mid = lo + (hi - lo) / 2           // mid + 1 <= hi: in bounds
    if a[mid] < a[mid + 1]: lo = mid + 1   // uphill to the right
    else:                   hi = mid       // downhill: mid could be the peak
return lo`,
java:R`int findPeakElement(int[] a) {
    int lo = 0, hi = a.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (a[mid] < a[mid + 1]) lo = mid + 1;
        else hi = mid;
    }
    return lo;
}`,
tc:"O(log n)",sc:"O(1)",
why:"The range halves each step, exactly like lower bound. lo < hi guarantees mid + 1 is inside the range.",
traps:["`while (lo <= hi)` makes a[mid + 1] go out of bounds.","It finds A peak, not the highest one.","Mountain search (1095): find the peak first, then do an ascending search left and a descending search right."],
lc:[[162,"Find Peak Element","M","slope test"],[852,"Peak Index in a Mountain Array","M","exactly one peak"],[1095,"Find in Mountain Array","H","peak, then two searches"],[1901,"Find a Peak Element II","M","binary search on columns, max per column"]]},

{id:"bs-partition",s:3,c:"Binary search",n:"Partition search (median of two sorted arrays)",g:"Binary search a cut so both left halves fit together",pri:"Advanced",
use:["Median or kth element of two sorted arrays in logarithmic time","You can describe the answer as a cut where everything left ≤ everything right"],
not:"O(m + n) is acceptable: a merge-style walk is simpler and less error-prone.",
idea:"Take i elements from A and j = half − i from B so the left side holds half the elements. The cut is correct when A[i−1] ≤ B[j] and B[j−1] ≤ A[i]. If A’s left part is too big (A[i−1] > B[j]), take fewer from A; otherwise take more. Searching i in the smaller array gives O(log min(m, n)).",
inv:"The correct cut i is in [lo, hi].",
ps:R`ensure len(A) <= len(B)
lo = 0, hi = m, half = (m + n + 1) / 2
while lo <= hi:
    i = (lo + hi) / 2;  j = half - i
    Al = i > 0 ? A[i-1] : -inf;   Ar = i < m ? A[i] : +inf
    Bl = j > 0 ? B[j-1] : -inf;   Br = j < n ? B[j] : +inf
    if Al <= Br and Bl <= Ar:                       // valid cut
        if (m + n) is odd: return max(Al, Bl)
        return (max(Al, Bl) + min(Ar, Br)) / 2
    elif Al > Br: hi = i - 1                        // took too many from A
    else:         lo = i + 1`,
java:R`double findMedianSortedArrays(int[] A, int[] B) {
    if (A.length > B.length) return findMedianSortedArrays(B, A);
    int m = A.length, n = B.length, lo = 0, hi = m, half = (m + n + 1) / 2;
    while (lo <= hi) {
        int i = lo + (hi - lo) / 2, j = half - i;
        int Al = i > 0 ? A[i - 1] : Integer.MIN_VALUE;
        int Ar = i < m ? A[i] : Integer.MAX_VALUE;
        int Bl = j > 0 ? B[j - 1] : Integer.MIN_VALUE;
        int Br = j < n ? B[j] : Integer.MAX_VALUE;
        if (Al <= Br && Bl <= Ar) {
            if (((m + n) & 1) == 1) return Math.max(Al, Bl);
            return (Math.max(Al, Bl) + (double) Math.min(Ar, Br)) / 2.0;
        } else if (Al > Br) hi = i - 1;
        else lo = i + 1;
    }
    throw new IllegalArgumentException("inputs not sorted");
}`,
tc:"O(log min(m, n))",sc:"O(1)",
why:"The binary search runs over i ∈ [0, m] in the smaller array only; j follows from i, so it is never searched.",
traps:["Searching the longer array lets j go negative.","Sentinel handling at i = 0, i = m, j = 0, j = n.","Averaging two ints can overflow: promote to double before adding."],
lc:[[4,"Median of Two Sorted Arrays","H","the template"],[719,"Find K-th Smallest Pair Distance","H","related: answer search + two pointers"]]}
);}
