{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 10 — GREEDY & ADVANCED ================= */
{id:"gr-intervals",s:10,c:"Greedy",n:"Interval scheduling (sort by end)",g:"Always keep the interval that finishes first",pri:"Core",
use:["Maximum number of non-overlapping intervals (activity selection)","Minimum removals to eliminate overlaps","Minimum arrows or points that hit every interval"],
not:"Intervals have weights or profits: weighted interval scheduling needs DP + binary search.",
idea:"Among intervals compatible with what you’ve chosen, the one that ends earliest leaves the most room for the rest. Exchange argument: swapping any optimal solution’s first choice for the earliest-ending interval can’t create a conflict, so greedy is never worse. Removals = n − kept. Arrows: one arrow at each kept interval’s end.",
inv:"`end` is the finishing time of the last chosen interval, and the chosen set is as large as any optimal solution’s prefix.",
ps:R`sort intervals by END
count = 0, end = -inf
for [s, e] in intervals:
    if s >= end:              // compatible (use > if touching counts as overlap)
        count += 1
        end = e
return count                  // removals = n - count`,
java:R`int eraseOverlapIntervals(int[][] iv) {
    Arrays.sort(iv, (a, b) -> Integer.compare(a[1], b[1]));   // by end
    int kept = 0;
    long end = Long.MIN_VALUE;
    for (int[] x : iv) {
        if (x[0] >= end) { kept++; end = x[1]; }   // touching is fine in LC 435
    }
    return iv.length - kept;
}

int findMinArrowShots(int[][] pts) {
    Arrays.sort(pts, (a, b) -> Integer.compare(a[1], b[1]));  // compare, not subtract: values near int limits
    int arrows = 0;
    long arrowAt = Long.MIN_VALUE;
    for (int[] p : pts) {
        if (p[0] > arrowAt) { arrows++; arrowAt = p[1]; }      // touching IS hit here: strict >
    }
    return arrows;
}`,
tc:"O(n log n)",sc:"O(log n) sort",
why:"Sorting dominates; the selection pass is linear.",
traps:["Sorting by start (instead of end) picks long early intervals and fails.","`a[1] − b[1]` overflows with values near ±2³¹ (LC 452 is designed to catch this).","Touching endpoints: 435 allows them, 452 counts them as overlapping."],
lc:[[435,"Non-overlapping Intervals","M","n − kept"],[452,"Minimum Number of Arrows to Burst Balloons","M","arrow at each end"],[646,"Maximum Length of Pair Chain","M","activity selection"],[1353,"Maximum Number of Events That Can Be Attended","M","day by day + min-heap of ends"],[630,"Course Schedule III","H","sort by deadline + max-heap"]]},

{id:"gr-jump",s:10,c:"Greedy",n:"Jump game (reach frontier)",g:"Track the farthest reachable index; jumps = BFS levels",pri:"Core",
use:["Can you reach the end?","Minimum jumps to reach the end","Fewest taps or clips to cover a range"],
not:"Jumps cost different amounts or can go backwards with conditions: BFS or DP.",
idea:"Reachability: walk forward keeping `far`, the farthest index reachable so far; if i passes far you are stuck. Minimum jumps: think of BFS levels. All indices reachable with j jumps form a window [start, end]; the next window ends at the farthest point any of them can reach. Each time i reaches the current window’s end, you must take another jump.",
inv:"Jump II: when i == curEnd, every index ≤ curEnd is reachable with `jumps` jumps.",
ps:R`// can reach end?
far = 0
for i in 0 .. n-1:
    if i > far: return false
    far = max(far, i + a[i])
return true

// minimum jumps
jumps = 0, curEnd = 0, far = 0
for i in 0 .. n-2:                // never jump FROM the last index
    far = max(far, i + a[i])
    if i == curEnd:               // window exhausted: take a jump
        jumps += 1
        curEnd = far
return jumps`,
java:R`boolean canJump(int[] a) {
    int far = 0;
    for (int i = 0; i < a.length; i++) {
        if (i > far) return false;
        far = Math.max(far, i + a[i]);
    }
    return true;
}

int jump(int[] a) {
    int jumps = 0, curEnd = 0, far = 0;
    for (int i = 0; i < a.length - 1; i++) {
        far = Math.max(far, i + a[i]);
        if (i == curEnd) { jumps++; curEnd = far; }
    }
    return jumps;
}

List<Integer> partitionLabels(String s) {          // same "extend the frontier" idea
    int[] last = new int[26];
    for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
    List<Integer> res = new ArrayList<>();
    int start = 0, end = 0;
    for (int i = 0; i < s.length(); i++) {
        end = Math.max(end, last[s.charAt(i) - 'a']);
        if (i == end) { res.add(end - start + 1); start = i + 1; }
    }
    return res;
}`,
tc:"O(n)",sc:"O(1)",
why:"A single left-to-right pass; each index updates the frontier once.",
traps:["Jump II: looping to n−1 inclusive counts an extra jump when curEnd lands exactly on the last index.","Jump III (can move left and right, find a zero) is BFS, not this greedy."],
lc:[[55,"Jump Game","M","farthest reach"],[45,"Jump Game II","M","BFS levels without a queue"],[763,"Partition Labels","M","extend to last occurrence"],[1306,"Jump Game III","M","BFS / DFS"],[1326,"Minimum Number of Taps to Open to Water a Garden","H","convert to jump game"]]},

{id:"gr-gas",s:10,c:"Greedy",n:"Gas station (reset the start)",g:"If the tank goes negative, no start before here works",pri:"High",
use:["Circular route with gains and costs: find a valid starting point","‘Running balance drops below zero, restart after it’ problems"],
not:"You need every valid start, or the route isn’t circular with a single pass.",
idea:"If total gas < total cost, no start works. Otherwise, simulate from start = 0; when the tank goes negative at station i, every start between `start` and i would also fail there (they arrive with even less fuel, because they skip a positive prefix). So restart at i + 1. The same reasoning drives Kadane’s algorithm.",
inv:"`tank` = net fuel from `start` to the current station, and it has stayed ≥ 0 since `start`.",
ps:R`if sum(gas) < sum(cost): return -1
start = 0, tank = 0
for i in 0 .. n-1:
    tank += gas[i] - cost[i]
    if tank < 0:
        start = i + 1      // nothing in [start, i] can work
        tank = 0
return start`,
java:R`int canCompleteCircuit(int[] gas, int[] cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < gas.length; i++) {
        int d = gas[i] - cost[i];
        total += d;
        tank += d;
        if (tank < 0) { start = i + 1; tank = 0; }
    }
    return total < 0 ? -1 : start;
}`,
tc:"O(n)",sc:"O(1)",
why:"One pass. The total check guarantees the candidate found also completes the wrap-around part.",
traps:["Trying every start: O(n²).","Forgetting the total check returns a start when no answer exists."],
lc:[[134,"Gas Station","M","reset on negative tank"],[53,"Maximum Subarray","M","the same reset logic as Kadane"]]},

{id:"gr-sort",s:10,c:"Greedy",n:"Sort, then greedy pairing",g:"Sort so the locally best choice is obvious, then prove it",pri:"Core",
use:["Pair or assign items under a capacity (boats, cookies, workers)","Choose by the difference between two costs (two-city scheduling)","Two-pass constraints from both sides (candy)"],
not:"A small counterexample breaks the greedy choice: switch to DP.",
idea:"Sorting turns ‘which pairing?’ into ‘neighbours or extremes?’. Boats: the heaviest person must ride; pair them with the lightest if possible, since anyone who fits with the heaviest fits with someone lighter. Always back the greedy with an exchange argument: swapping to the greedy choice never makes things worse.",
inv:"Boats: everyone outside [lo, hi] is already assigned in the minimum number of boats for them.",
ps:R`sort people
lo = 0, hi = n - 1, boats = 0
while lo <= hi:
    if a[lo] + a[hi] <= limit: lo += 1   // lightest rides along
    hi -= 1                               // heaviest always leaves
    boats += 1`,
java:R`int numRescueBoats(int[] people, int limit) {
    Arrays.sort(people);
    int lo = 0, hi = people.length - 1, boats = 0;
    while (lo <= hi) {
        if (people[lo] + people[hi] <= limit) lo++;
        hi--;
        boats++;
    }
    return boats;
}

int twoCitySchedCost(int[][] costs) {               // sort by (A - B): who saves most by going A
    Arrays.sort(costs, (x, y) -> Integer.compare(x[0] - x[1], y[0] - y[1]));
    int n = costs.length / 2, total = 0;
    for (int i = 0; i < costs.length; i++) total += i < n ? costs[i][0] : costs[i][1];
    return total;
}

int candy(int[] r) {                                // two passes, one per neighbour rule
    int n = r.length;
    int[] c = new int[n];
    Arrays.fill(c, 1);
    for (int i = 1; i < n; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
    for (int i = n - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
    int sum = 0;
    for (int x : c) sum += x;
    return sum;
}

boolean isNStraightHand(int[] hand, int k) {        // smallest card must start a group
    TreeMap<Integer, Integer> cnt = new TreeMap<>();
    for (int x : hand) cnt.merge(x, 1, Integer::sum);
    while (!cnt.isEmpty()) {
        int first = cnt.firstKey();
        for (int v = first; v < first + k; v++) {
            Integer c = cnt.get(v);
            if (c == null) return false;
            if (c == 1) cnt.remove(v); else cnt.put(v, c - 1);
        }
    }
    return true;
}`,
tc:"O(n log n)",sc:"O(1)–O(n)",
why:"Sorting dominates; the greedy pass is linear. Hand of Straights does O(n) TreeMap operations at O(log n) each.",
traps:["Assuming the greedy is right without trying a small counterexample.","Candy: one pass can’t satisfy both neighbours; the max in pass two keeps pass one’s constraint.","Comparators built on subtraction overflow with large values."],
lc:[[455,"Assign Cookies","E","smallest cookie that satisfies"],[881,"Boats to Save People","M","heaviest + lightest"],[1029,"Two City Scheduling","M","sort by cost difference"],[135,"Candy","H","two passes"],[846,"Hand of Straights","M","smallest starts a group"],[406,"Queue Reconstruction by Height","M","tallest first, insert at k"]]},

{id:"trie",s:10,c:"Advanced",n:"Trie (prefix tree)",g:"One node per prefix; lookups cost the word length",pri:"Core",
use:["Prefix search, autocomplete, ‘starts with’","Many words searched in a grid at once (Word Search II)","Wildcard search, maximum XOR (binary trie)"],
not:"Only exact lookups: a HashSet is simpler and smaller.",
idea:"Each node represents a prefix; its children extend it by one character, and a flag marks complete words. Insert and search walk one character per level, so cost depends on the word length, not on how many words are stored. Shared prefixes are stored once. For typeahead, each node can also cache its top-k completions so a lookup returns them without walking the subtree.",
inv:"The path from the root to a node spells exactly the prefix that node represents.",
ps:R`insert(word):
    node = root
    for ch in word:
        if node.child[ch] is null: node.child[ch] = new node
        node = node.child[ch]
    node.isWord = true

search(word) / startsWith(prefix):
    walk the same way; return false on a missing child
    search: return node.isWord;  startsWith: return true`,
java:R`class Trie {
    private static class Node { Node[] next = new Node[26]; boolean word; }
    private final Node root = new Node();

    void insert(String w) {
        Node n = root;
        for (char c : w.toCharArray()) {
            int i = c - 'a';
            if (n.next[i] == null) n.next[i] = new Node();
            n = n.next[i];
        }
        n.word = true;
    }

    boolean search(String w)       { Node n = walk(w); return n != null && n.word; }
    boolean startsWith(String p)   { return walk(p) != null; }

    private Node walk(String s) {
        Node n = root;
        for (char c : s.toCharArray()) {
            n = n.next[c - 'a'];
            if (n == null) return null;
        }
        return n;
    }

    boolean searchWildcard(String w) { return wild(root, w, 0); }   // '.' matches any letter

    private boolean wild(Node n, String w, int i) {
        if (n == null) return false;
        if (i == w.length()) return n.word;
        char c = w.charAt(i);
        if (c != '.') return wild(n.next[c - 'a'], w, i + 1);
        for (Node child : n.next) if (wild(child, w, i + 1)) return true;
        return false;
    }
}`,
tc:"O(L) per insert / search",sc:"O(total characters × 26) worst",
why:"One node step per character of the word, independent of the number of stored words. Each node allocates 26 child slots; a HashMap per node saves memory for sparse or large alphabets.",
traps:["Confusing ‘prefix exists’ with ‘word exists’: check the word flag.","Word Search II: prune by removing found words from the trie, or the same word is reported repeatedly.","Wildcard search is O(26^dots · L) worst case."],
lc:[[208,"Implement Trie (Prefix Tree)","M","the template"],[211,"Design Add and Search Words Data Structure","M","'.' branches over children"],[212,"Word Search II","H","DFS guided by the trie"],[1268,"Search Suggestions System","M","walk prefix, collect 3"],[642,"Design Search Autocomplete System","H","top-k cached per node (typeahead)"],[421,"Maximum XOR of Two Numbers in an Array","M","binary trie, greedy opposite bit"]]},

{id:"bits",s:10,c:"Advanced",n:"Bit manipulation",g:"XOR cancels pairs; n & (n−1) drops the lowest set bit",pri:"High",
use:["Find the single unpaired number, missing number","Count set bits, powers of two, reverse bits","Enumerate subsets as masks; add without + (carry logic)"],
not:"Readability matters more than micro-speed: a set or a loop is clearer.",
idea:"XOR is its own inverse (x ^ x = 0, x ^ 0 = x) and order doesn’t matter, so XOR-ing everything cancels pairs. n & (n − 1) clears the lowest set bit, so counting how often you can do it counts set bits. counts[i] = counts[i >> 1] + (i & 1) reuses the answer for i without its last bit.",
inv:"After XOR-ing a prefix, the accumulator equals the XOR of the values that appeared an odd number of times.",
ps:R`single:      x = 0; for v in a: x ^= v; return x
popcount:    c = 0; while n != 0: n &= n - 1; c += 1
powerOfTwo:  n > 0 and (n & (n - 1)) == 0
lowest bit:  n & -n
bit i:       (n >> i) & 1;  set: n | (1 << i);  clear: n & ~(1 << i)
add:         while b != 0: carry = (a & b) << 1; a = a ^ b; b = carry`,
java:R`int singleNumber(int[] a) {
    int x = 0;
    for (int v : a) x ^= v;
    return x;
}

int hammingWeight(int n) {               // works for negative n too
    int c = 0;
    while (n != 0) { n &= n - 1; c++; }
    return c;
}

int[] countBits(int n) {
    int[] res = new int[n + 1];
    for (int i = 1; i <= n; i++) res[i] = res[i >> 1] + (i & 1);
    return res;
}

int getSum(int a, int b) {               // LC 371: no + or -
    while (b != 0) {
        int carry = (a & b) << 1;
        a ^= b;
        b = carry;
    }
    return a;
}

int singleNumberII(int[] a) {            // every other number appears 3 times
    int ones = 0, twos = 0;
    for (int v : a) {
        ones = (ones ^ v) & ~twos;
        twos = (twos ^ v) & ~ones;
    }
    return ones;
}

int reverseBits(int n) {
    int r = 0;
    for (int i = 0; i < 32; i++) { r = (r << 1) | (n & 1); n >>>= 1; }   // >>> : unsigned shift
    return r;
}`,
tc:"O(n) scans · O(bits) per number",sc:"O(1)",
why:"XOR scans are linear. Popcount loops once per set bit (≤ 32). countBits is O(n) via the DP on i >> 1.",
traps:["`>>` keeps the sign bit; use `>>>` for unsigned shifts in Java.","Precedence: `n & 1 == 0` parses as `n & (1 == 0)` and doesn’t compile; add parentheses.","1 << 31 is negative in int; use 1L << k for 64-bit masks."],
lc:[[136,"Single Number","E","XOR all"],[191,"Number of 1 Bits","E","n & (n − 1)"],[338,"Counting Bits","E","res[i >> 1] + (i & 1)"],[268,"Missing Number","E","XOR indices and values"],[371,"Sum of Two Integers","M","carry loop"],[137,"Single Number II","M","ones / twos state"],[190,"Reverse Bits","E","shift in from the right"]]},

{id:"segtree",s:10,c:"Advanced",n:"Segment tree",g:"Range query + point update in O(log n)",pri:"Advanced",
use:["Range sum, min or max with updates between queries","Count of smaller elements (over values, after coordinate compression)","Problems where a Fenwick tree can’t express the operation (min / max)"],
not:"Static array: prefix sums. Only sums with point updates: a Fenwick tree is shorter.",
idea:"A complete binary tree over the array: leaves hold elements, each internal node holds the combination of its two children. Any range splits into O(log n) whole nodes, and an update changes one leaf plus its O(log n) ancestors. The iterative bottom-up version below stores the leaves at indices n..2n−1.",
inv:"tree[i] = combine(tree[2i], tree[2i + 1]) for every internal node i in 1..n−1.",
ps:R`build: tree[n + i] = a[i]; for i = n-1 down to 1: tree[i] = tree[2i] + tree[2i+1]
update(i, v):
    i += n; tree[i] = v
    while i > 1: i /= 2; tree[i] = tree[2i] + tree[2i+1]
query(l, r):                      // [l, r) half-open
    res = 0; l += n; r += n
    while l < r:
        if l is odd: res += tree[l]; l += 1
        if r is odd: r -= 1; res += tree[r]
        l /= 2; r /= 2
    return res`,
java:R`class SegTree {                                   // iterative, sum, half-open queries
    private final int n;
    private final long[] t;

    SegTree(int[] a) {
        n = a.length;
        t = new long[2 * n];
        for (int i = 0; i < n; i++) t[n + i] = a[i];
        for (int i = n - 1; i >= 1; i--) t[i] = t[2 * i] + t[2 * i + 1];   // ADAPT: min / max
    }

    void update(int i, int v) {
        i += n;
        t[i] = v;
        for (i /= 2; i >= 1; i /= 2) t[i] = t[2 * i] + t[2 * i + 1];
    }

    long query(int l, int r) {                     // sum of a[l..r)
        long res = 0;
        for (l += n, r += n; l < r; l /= 2, r /= 2) {
            if ((l & 1) == 1) res += t[l++];
            if ((r & 1) == 1) res += t[--r];
        }
        return res;
    }
}`,
tc:"O(n) build · O(log n) query / update",sc:"O(n)",
why:"The bottom-up build touches each of the n − 1 internal nodes once. Updates walk one leaf-to-root path; queries climb both ends together, handling at most two nodes per level.",
traps:["Mixing inclusive and half-open query ranges.","Range updates (add to a range) need lazy propagation: the recursive 4n version.","For min, the identity is +∞, not 0."],
lc:[[307,"Range Sum Query - Mutable","M","point update, range sum"],[315,"Count of Smaller Numbers After Self","H","scan right to left over compressed values"],[699,"Falling Squares","H","range max with coordinate compression"],[2407,"Longest Increasing Subsequence II","H","range max over values"]]},

{id:"fenwick",s:10,c:"Advanced",n:"Fenwick tree (binary indexed tree)",g:"Prefix sums with updates, using i & −i jumps",pri:"Advanced",
use:["Prefix or range sums with point updates","Counting inversions, smaller elements after self","Order statistics over a bounded value range"],
not:"Range min or max with arbitrary updates: use a segment tree.",
idea:"Index i (1-based) stores the sum of a block that ends at i, and the block length is the lowest set bit of i (i & −i). A prefix query jumps down by removing the lowest bit; an update jumps up by adding it. Each walk takes at most log n steps.",
inv:"bit[i] = sum of a[i − (i & −i) + 1 .. i] (1-based).",
ps:R`update(i, delta):          // 1-based
    while i <= n: bit[i] += delta; i += i & -i
prefix(i):                 // sum of a[1..i]
    s = 0
    while i > 0: s += bit[i]; i -= i & -i
    return s
range(l, r) = prefix(r) - prefix(l - 1)`,
java:R`class Fenwick {
    private final long[] bit;
    Fenwick(int n) { bit = new long[n + 1]; }           // 1-based

    void add(int i, long delta) { for (; i < bit.length; i += i & -i) bit[i] += delta; }

    long prefix(int i) {
        long s = 0;
        for (; i > 0; i -= i & -i) s += bit[i];
        return s;
    }

    long range(int l, int r) { return prefix(r) - prefix(l - 1); }
}

List<Integer> countSmaller(int[] nums) {                 // values shifted into 1..20001
    int OFFSET = 10001;
    Fenwick f = new Fenwick(20002);
    Integer[] res = new Integer[nums.length];
    for (int i = nums.length - 1; i >= 0; i--) {
        int v = nums[i] + OFFSET;
        res[i] = (int) f.prefix(v - 1);                  // how many smaller already seen
        f.add(v, 1);
    }
    return Arrays.asList(res);
}`,
tc:"O(log n) per operation",sc:"O(n)",
why:"Each step adds or removes the lowest set bit of i, which changes it by at least a power of two, so a walk takes at most ⌊log₂ n⌋ + 1 steps.",
traps:["Index 0 loops forever (0 & −0 = 0): Fenwick trees are 1-based.","Large or negative values need an offset or coordinate compression.","Building with n add calls is O(n log n); an O(n) build exists if needed."],
lc:[[307,"Range Sum Query - Mutable","M","point update, prefix difference"],[315,"Count of Smaller Numbers After Self","H","scan from the right over values"],[493,"Reverse Pairs","H","compress 2x values too"],[1649,"Create Sorted Array through Instructions","H","smaller and greater counts"]]},

{id:"ordered",s:10,c:"Advanced",n:"Ordered set / map (TreeMap, TreeSet)",g:"floor / ceiling / range lookups in O(log n)",pri:"High",
use:["‘nearest value ≤ x or ≥ x’ while elements are added and removed","Calendar or booking conflicts, interval coverage","A sliding window that needs order (nearby almost-duplicates, window median)"],
not:"No ordering queries are needed: a HashMap is O(1).",
idea:"Java’s TreeMap and TreeSet are red-black trees: sorted and balanced, with O(log n) insert, delete and neighbour queries. floorKey(x) returns the greatest key ≤ x, ceilingKey(x) the least ≥ x; lower and higher are the strict versions. They give you a sorted structure that you can also update.",
inv:"Keys are always sorted and the tree height stays O(log n).",
ps:R`ts = TreeSet()
for i, x in values:
    c = ts.ceiling(x - t)              // smallest value >= x - t
    if c exists and c <= x + t: found
    ts.add(x)
    if ts.size > k: ts.remove(values[i - k])   // window of k

calendar.book(s, e):
    prev = floorEntry(s); next = ceilingEntry(s)
    if prev ends after s or next starts before e: reject
    put(s, e)`,
java:R`boolean containsNearbyAlmostDuplicate(int[] a, int k, int t) {
    TreeSet<Long> win = new TreeSet<>();
    for (int i = 0; i < a.length; i++) {
        Long c = win.ceiling((long) a[i] - t);          // long: a[i] - t can overflow
        if (c != null && c <= (long) a[i] + t) return true;
        win.add((long) a[i]);
        if (i >= k) win.remove((long) a[i - k]);
    }
    return false;
}

class MyCalendar {
    private final TreeMap<Integer, Integer> cal = new TreeMap<>();   // start -> end

    boolean book(int s, int e) {
        Map.Entry<Integer, Integer> prev = cal.floorEntry(s), next = cal.ceilingEntry(s);
        if (prev != null && prev.getValue() > s) return false;    // previous runs into s
        if (next != null && next.getKey() < e) return false;      // next starts before e
        cal.put(s, e);
        return true;
    }
}`,
tc:"O(log n) per operation",sc:"O(n)",
why:"A balanced tree keeps height O(log n), and every operation walks one root-to-leaf path.",
traps:["floor/ceiling return null when nothing qualifies: check before unboxing.","TreeSet drops duplicates: use a TreeMap<value, count> as a multiset.","Mixing up the strict lower/higher with the inclusive floor/ceiling."],
lc:[[220,"Contains Duplicate III","H","ceiling in a window"],[729,"My Calendar I","M","floor + ceiling entries"],[846,"Hand of Straights","M","firstKey repeatedly"],[2034,"Stock Price Fluctuation","M","multiset of prices"],[352,"Data Stream as Disjoint Intervals","H","merge with neighbours"]]},

{id:"mitm",s:10,c:"Advanced",n:"Meet in the middle",g:"Split in half: 2ⁿ becomes 2·2^(n/2) + sort + search",pri:"Advanced",
use:["n around 30–40, where 2ⁿ is too slow but 2^(n/2) is fine","Subset sums closest to a target, partition into two halves","Values too large for knapsack DP"],
not:"Values are small enough for O(n · sum) DP.",
idea:"Enumerate all subset sums of each half separately (2^(n/2) each). Any subset is one left subset plus one right subset. Sort one side, and for each sum on the other side binary-search the best partner. That turns 2⁴⁰ ≈ 10¹² into about 2·10⁶ sums plus a sort.",
inv:"Every subset of the whole array is exactly one pair (left subset, right subset).",
ps:R`L = all subset sums of a[0 .. n/2)
Rs = all subset sums of a[n/2 .. n); sort Rs
best = inf
for x in L:
    i = lowerBound(Rs, goal - x)
    check Rs[i] and Rs[i - 1] as partners
    best = min(best, |x + partner - goal|)`,
java:R`int minAbsDifference(int[] a, int goal) {
    int n = a.length;
    long[] L = sums(a, 0, n / 2), Rr = sums(a, n / 2, n);
    Arrays.sort(Rr);
    long best = Long.MAX_VALUE;
    for (long x : L) {
        long need = goal - x;
        int lo = 0, hi = Rr.length;                    // lower bound
        while (lo < hi) { int mid = (lo + hi) >>> 1; if (Rr[mid] >= need) hi = mid; else lo = mid + 1; }
        if (lo < Rr.length) best = Math.min(best, Math.abs(x + Rr[lo] - goal));
        if (lo > 0) best = Math.min(best, Math.abs(x + Rr[lo - 1] - goal));
    }
    return (int) best;
}

long[] sums(int[] a, int from, int to) {               // all 2^(to-from) subset sums
    int m = to - from;
    long[] s = new long[1 << m];
    for (int i = 0; i < m; i++) {
        int half = 1 << i;
        for (int mask = 0; mask < half; mask++) s[mask | half] = s[mask] + a[from + i];
    }
    return s;
}`,
tc:"O(2^(n/2) · n)",sc:"O(2^(n/2))",
why:"Each half has 2^(n/2) sums, built in O(2^(n/2)) by extending smaller masks. Sorting costs O(2^(n/2) · log 2^(n/2)) = O(2^(n/2) · n/2), and each of the 2^(n/2) binary searches is O(n/2).",
traps:["Checking only the lower-bound partner misses the closer one just below.","Using int sums when values reach 10⁷ × 40 overflows; use long.","Partition into equal halves (2035) must also match subset sizes: group sums by count."],
lc:[[1755,"Closest Subsequence Sum","H","the template"],[2035,"Partition Array Into Two Arrays to Minimize Sum Difference","H","sums grouped by size"]]},

{id:"random",s:10,c:"Advanced",n:"Randomized: reservoir sampling & shuffle",g:"Keep item i with probability 1/i; Fisher–Yates swaps",pri:"High",
use:["Pick a uniform random element from a stream of unknown length","Shuffle uniformly in place","Weighted picks (prefix sums + upper bound), rejection sampling"],
not:"The length is known and random access is cheap: pick a random index directly.",
idea:"Reservoir: when the i-th item arrives (1-based), replace the kept item with probability 1/i. By induction, every item seen so far is kept with probability 1/i. Fisher–Yates: for each position from the end, swap with a uniformly random index at or before it; that gives each of the n! orders probability exactly 1/n!.",
inv:"After i items, each of them is the kept sample with probability exactly 1/i.",
ps:R`// reservoir (k = 1)
chosen = none, i = 0
for x in stream:
    i += 1
    if random(0 .. i-1) == 0: chosen = x     // probability 1/i
return chosen

// Fisher-Yates
for i from n-1 down to 1:
    j = random(0 .. i)                        // INCLUSIVE of i
    swap(a[i], a[j])`,
java:R`private final Random rnd = new Random();

int getRandom(ListNode head) {               // 382: uniform node from a list of unknown length
    int chosen = 0, i = 0;
    for (ListNode n = head; n != null; n = n.next) {
        i++;
        if (rnd.nextInt(i) == 0) chosen = n.val; // keep the new one with probability 1/i
    }
    return chosen;
}

int[] shuffle(int[] original) {               // 384
    int[] a = original.clone();
    for (int i = a.length - 1; i > 0; i--) {
        int j = rnd.nextInt(i + 1);              // 0..i inclusive
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
}

int rand7() { return rnd.nextInt(7) + 1; }   // stand-in for the given API

int rand10() {                                // 470: rejection sampling
    while (true) {
        int v = (rand7() - 1) * 7 + rand7();  // uniform on 1..49
        if (v <= 40) return 1 + (v - 1) % 10; // reject 41..49 to keep it uniform
    }
}`,
tc:"O(n) per pass",sc:"O(1) reservoir · O(n) shuffle copy",
why:"Reservoir needs one pass and no storage of the stream. Fisher–Yates does n − 1 swaps. Rejection sampling accepts with probability 40/49, so the expected number of tries is 49/40.",
traps:["Shuffle with j from 0..n−1 for every i (‘naive swap’) is biased: nⁿ outcomes can’t split evenly over n! orders.","nextInt(i) excludes i: use nextInt(i + 1) for an inclusive range.","Weighted pick: see the upper-bound card for the prefix-sum search."],
lc:[[382,"Linked List Random Node","M","reservoir k = 1"],[398,"Random Pick Index","M","reservoir over matches"],[384,"Shuffle an Array","M","Fisher–Yates"],[528,"Random Pick with Weight","M","prefix + upper bound"],[470,"Implement Rand10() Using Rand7()","M","rejection sampling"]]},

{id:"concurrency",s:10,c:"Advanced",n:"Concurrency patterns (Java)",g:"Ordering with semaphores; bounded buffer with lock + conditions",pri:"High",
use:["Enforce order between threads (print in order, alternate output)","Producer–consumer with a bounded queue","Rate limiting, ‘N at a time’, multithreaded crawlers"],
not:"Plain single-threaded problems; in production prefer java.util.concurrent types (ArrayBlockingQueue, CompletableFuture).",
idea:"A Semaphore is a counter of permits: acquire waits for one, release adds one. Starting a permit at 0 makes a thread wait until another one signals it, which enforces order. A bounded buffer needs one lock and two conditions (notFull, notEmpty) and must re-check its condition in a while loop because of spurious wakeups.",
inv:"Bounded queue: 0 ≤ size ≤ capacity whenever the lock is free.",
ps:R`// ordering: second waits for first
s = Semaphore(0)
first():  run(); s.release()
second(): s.acquire(); run()

// bounded blocking queue
enqueue(x):
    lock
    while size == capacity: notFull.await()     // WHILE, not if
    add x; notEmpty.signal()
    unlock
dequeue():
    lock
    while size == 0: notEmpty.await()
    x = remove; notFull.signal()
    unlock; return x`,
java:R`import java.util.concurrent.Semaphore;
import java.util.concurrent.locks.*;

class FooBar {                                   // LC 1115: foo, bar, foo, bar ...
    private final int n;
    private final Semaphore fooTurn = new Semaphore(1), barTurn = new Semaphore(0);
    FooBar(int n) { this.n = n; }

    void foo(Runnable printFoo) throws InterruptedException {
        for (int i = 0; i < n; i++) { fooTurn.acquire(); printFoo.run(); barTurn.release(); }
    }

    void bar(Runnable printBar) throws InterruptedException {
        for (int i = 0; i < n; i++) { barTurn.acquire(); printBar.run(); fooTurn.release(); }
    }
}

class BoundedBlockingQueue {                     // LC 1188
    private final int[] buf;
    private int head, tail, size;
    private final ReentrantLock lock = new ReentrantLock();
    private final Condition notFull = lock.newCondition(), notEmpty = lock.newCondition();

    BoundedBlockingQueue(int capacity) { buf = new int[capacity]; }

    void enqueue(int x) throws InterruptedException {
        lock.lock();
        try {
            while (size == buf.length) notFull.await();
            buf[tail] = x;
            tail = (tail + 1) % buf.length;
            size++;
            notEmpty.signal();
        } finally { lock.unlock(); }
    }

    int dequeue() throws InterruptedException {
        lock.lock();
        try {
            while (size == 0) notEmpty.await();
            int x = buf[head];
            head = (head + 1) % buf.length;
            size--;
            notFull.signal();
            return x;
        } finally { lock.unlock(); }
    }

    int size() { lock.lock(); try { return size; } finally { lock.unlock(); } }
}`,
tc:"O(1) per operation (plus waiting)",sc:"O(capacity)",
why:"Each operation does constant work inside the critical section; blocking time depends on other threads, not on input size.",
traps:["`if` instead of `while` around await(): spurious wakeups or a competing consumer break the invariant.","Unlocking outside finally leaks the lock on exceptions.","One shared condition with signal() can wake the wrong side; two conditions (or signalAll) avoid lost wakeups.","Reading `size` without the lock is a data race."],
lc:[[1114,"Print in Order","E","two semaphores (or latches)"],[1115,"Print FooBar Alternately","M","ping-pong semaphores"],[1116,"Print Zero Even Odd","M","three semaphores"],[1117,"Building H2O","M","H permits 2, O permits 1 + barrier"],[1188,"Design Bounded Blocking Queue","M","lock + two conditions"],[1242,"Web Crawler Multithreaded","M","executor + concurrent visited set"]]}
);}
