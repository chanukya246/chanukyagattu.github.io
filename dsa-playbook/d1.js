{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 1 — ARRAYS, HASHING, TWO POINTERS ================= */
{id:"hash-complement",s:1,c:"Hashing",n:"Hash map complement lookup",g:"Find the partner that completes the current element in O(1)",pri:"Core",
use:["You need a pair (or match) that combines to hit a target","Input is unsorted and you want O(n)","You must return original indices, so sorting would lose them"],
not:"The array is already sorted and O(1) extra space is wanted: use opposite-end two pointers.",
idea:"Brute force checks every pair, O(n²). Flip the question: while scanning, ask whether the value that completes the current element has already been seen. A hash map answers that in O(1) on average, so the inner loop becomes a lookup.",
inv:"Before index i is processed, the map holds every value from indices 0..i−1 (value → index).",
ps:R`seen = empty map               // value -> index
for i in 0 .. n-1:
    need = target - a[i]           // the partner that completes a[i]
    if need in seen:
        return [seen[need], i]
    seen[a[i]] = i                 // insert AFTER the check: an element can't pair with itself
return none`,
java:R`import java.util.*;

int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();      // value -> index
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];                    // ADAPT: what completes nums[i]?
        Integer j = seen.get(need);
        if (j != null) return new int[]{j, i};
        seen.put(nums[i], i);                           // insert after the lookup
    }
    return new int[]{-1, -1};
}

// Variation: count pairs (values repeat) -> store value -> count
int countPairs(int[] nums, int target) {
    Map<Integer, Integer> freq = new HashMap<>();
    int pairs = 0;
    for (int x : nums) {
        pairs += freq.getOrDefault(target - x, 0);      // every earlier partner forms a pair
        freq.merge(x, 1, Integer::sum);
    }
    return pairs;
}`,
tc:"O(n)",sc:"O(n)",
why:"One pass of n elements; each get/put costs O(1) on average because hashing spreads keys across buckets, so total n·O(1) = O(n). The map can hold up to n entries, so O(n) space. Worst case per operation is O(log n) in Java 8+ (heavily collided buckets become red-black trees).",
traps:["Inserting before checking lets an element pair with itself when target = 2·a[i].","Comparing two `Integer` objects with `==` breaks outside the −128..127 cache: unbox or use `equals`.","When values repeat and you count pairs, map value → count, not value → index (the index gets overwritten)."],
lc:[[1,"Two Sum","E","complement lookup, return indices"],[219,"Contains Duplicate II","E","value → last index, check distance ≤ k"],[1679,"Max Number of K-Sum Pairs","M","complement with counts, consume matches"],[454,"4Sum II","M","store all A+B sums, look up −(C+D)"]]},

{id:"freq-count",s:1,c:"Hashing",n:"Frequency counting",g:"Summarize a multiset as counts and compare counts",pri:"Core",
use:["Anagrams, ‘same characters’, ‘rearrange to form’","First unique / most frequent element","Two collections must match as multisets"],
not:"Order or position matters (subsequence questions): counts throw order away.",
idea:"Two strings are anagrams exactly when every character appears the same number of times. Counting is O(n) and order-free. With a fixed alphabet an `int[26]` is faster and smaller than a HashMap, and an array of counts can itself become a grouping key.",
inv:"After processing, count[c] = occurrences of c in s minus occurrences in t.",
ps:R`count = array[26] of 0
for ch in s: count[ch - 'a'] += 1
for ch in t: count[ch - 'a'] -= 1
return every count == 0`,
java:R`boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] count = new int[26];                  // ADAPT: 128 for ASCII, HashMap for Unicode
    for (int i = 0; i < s.length(); i++) {
        count[s.charAt(i) - 'a']++;
        count[t.charAt(i) - 'a']--;
    }
    for (int c : count) if (c != 0) return false;
    return true;
}

// Variation: the count vector as a key (Group Anagrams)
List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> groups = new HashMap<>();
    for (String s : strs) {
        int[] count = new int[26];
        for (char ch : s.toCharArray()) count[ch - 'a']++;
        String key = Arrays.toString(count);    // O(26) key instead of O(k log k) sort
        groups.computeIfAbsent(key, k -> new ArrayList<>()).add(s);
    }
    return new ArrayList<>(groups.values());
}

// Variation: Boyer-Moore majority vote, O(1) space (majority guaranteed > n/2)
int majorityElement(int[] nums) {
    int cand = 0, votes = 0;
    for (int x : nums) {
        if (votes == 0) cand = x;               // previous prefix cancelled out
        votes += (x == cand) ? 1 : -1;
    }
    return cand;
}`,
tc:"O(n)",sc:"O(1) for a fixed alphabet",
why:"Each character is touched a constant number of times: O(n). The count array has 26 slots no matter how long the input is, so space is O(1). Group Anagrams is O(N·K) time for N words of length K, plus O(N·K) to store the output.",
traps:["`ch - 'a'` assumes lowercase letters only: confirm the alphabet with the interviewer.","Sorting each word for the key is O(K log K); the count key is O(K + 26).","Boyer–Moore only finds a candidate: verify it with a second pass if a majority isn't guaranteed."],
lc:[[242,"Valid Anagram","E","int[26] counts"],[387,"First Unique Character in a String","E","count, then scan in order"],[49,"Group Anagrams","M","count vector as map key"],[169,"Majority Element","E","Boyer–Moore for O(1) space"],[347,"Top K Frequent Elements","M","count, then bucket by frequency"]]},

{id:"hash-set",s:1,c:"Hashing",n:"Hash set membership",g:"O(1) ‘have I seen it?’ — streaks and duplicates",pri:"Core",
use:["O(n) is required where sorting would be the obvious O(n log n)","Detect duplicates or test membership repeatedly","Build streaks or groups only from their starting element"],
not:"You need the elements in order or need neighbours: sort, or use a TreeSet.",
idea:"Load everything into a set. For streak problems, start counting only from numbers that begin a run (x−1 is absent). Each number then takes part in exactly one run walk, so the total work is linear even though there is a nested loop.",
inv:"A run is expanded only from its smallest element.",
ps:R`set = all values
best = 0
for x in set:
    if (x - 1) not in set:          // x starts a run
        len = 1
        while (x + len) in set: len += 1
        best = max(best, len)
return best`,
java:R`int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {                         // iterate the SET: duplicates are already gone
        if (set.contains(x - 1)) continue;      // ADAPT: "is this the start of a group?"
        int len = 1;
        while (set.contains(x + len)) len++;
        best = Math.max(best, len);
    }
    return best;
}`,
tc:"O(n)",sc:"O(n)",
why:"The inner while only runs from run starts, and every value belongs to exactly one run, so all inner steps add up to n. Plus n set insertions: O(n) average overall.",
traps:["Iterating `nums` instead of the set: many copies of a run’s start each re-walk the run, O(n²) (a well-known TLE).","`x + len` can overflow near Integer.MAX_VALUE and wrap to a negative that is in the set.","HashSet<Integer> boxes every value: fine in interviews, mention it if memory is discussed."],
lc:[[217,"Contains Duplicate","E","set insert returns false on repeat"],[128,"Longest Consecutive Sequence","M","only expand from run starts"],[36,"Valid Sudoku","M","sets per row, column and box"],[41,"First Missing Positive","H","O(1) space version → cyclic sort"]]},

{id:"sorting",s:1,c:"Arrays",n:"Sorting & custom comparators",g:"Pay O(n log n) once so neighbours become meaningful",pri:"Core",
use:["Order matters but the input isn’t sorted","Closest values, duplicates or overlapping ranges should become adjacent","A custom order is asked for (largest number, by end time, by frequency)","Sorting unlocks two pointers or a greedy scan"],
not:"You must keep original indices (sort an index array instead) or O(n) is required (hashing, counting, bucket sort).",
idea:"After sorting, the relationships you care about become local: duplicates sit next to each other, the closest pair is adjacent, intervals arrive in start order. A comparator defines what ‘sorted’ means, so the same scan works for many orderings.",
inv:"After sorting, cmp(a[i], a[i+1]) ≤ 0 for every i.",
ps:R`sort items by primary key (tie-break by secondary key)
for each item in order:
    compare with previous item / running state
    update answer`,
java:R`void sortingToolkit(int[] nums, int[][] intervals) {
    // 1) Primitives: dual-pivot quicksort, O(n log n) average, in place
    Arrays.sort(nums);

    // 2) Rows / objects: TimSort, stable, O(n log n)
    Arrays.sort(intervals, (x, y) -> Integer.compare(x[0], y[0]));   // never x[0] - y[0]

    // 3) Multi-key: end ascending, then start descending
    Arrays.sort(intervals, Comparator.<int[]>comparingInt(r -> r[1])
                                     .thenComparingInt(r -> -r[0]));

    // 4) Keep original positions: sort an index array
    Integer[] idx = new Integer[nums.length];
    for (int i = 0; i < idx.length; i++) idx[i] = i;
    Arrays.sort(idx, (i, j) -> Integer.compare(nums[i], nums[j]));
}

// 5) A custom order IS the algorithm (Largest Number)
String largestNumber(int[] nums) {
    String[] s = new String[nums.length];
    for (int i = 0; i < nums.length; i++) s[i] = String.valueOf(nums[i]);
    Arrays.sort(s, (a, b) -> (b + a).compareTo(a + b));   // a first if "ab" > "ba"
    if (s[0].equals("0")) return "0";                     // all zeros
    return String.join("", s);
}`,
tc:"O(n log n)",sc:"O(log n) primitives · O(n) objects",
why:"Comparison sorting needs Ω(n log n) comparisons: there are n! orders and each comparison at best halves the possibilities, log₂(n!) ≈ n log n. Java sorts primitives with in-place quicksort (O(log n) recursion) and objects with TimSort, which uses up to n/2 temporary slots.",
traps:["`(a, b) -> a - b` overflows for large magnitudes and silently mis-sorts: use `Integer.compare`.","`Arrays.sort(int[])` takes no comparator: box to Integer[] or sort index arrays.","An inconsistent comparator (not transitive) throws ‘Comparison method violates its general contract’.","Sorting destroys index information that the answer may need."],
lc:[[179,"Largest Number","M","comparator on concatenations"],[56,"Merge Intervals","M","sort by start, then scan"],[973,"K Closest Points to Origin","M","sort by distance (or heap)"],[274,"H-Index","M","sort descending, find crossover"],[1636,"Sort Array by Increasing Frequency","E","multi-key comparator"]]},

{id:"cyclic-sort",s:1,c:"Arrays",n:"Cyclic sort",g:"Values 1..n: swap each value into its home index",pri:"High",
use:["Values are bounded to a range like 1..n or 0..n−1","Find missing or duplicated numbers","O(n) time and O(1) extra space, and the input may be modified"],
not:"Values are unbounded, or the input must not be modified (use XOR/sum, Floyd, or a set).",
idea:"In range 1..n, value v has a natural home at index v−1. Keep swapping the current value into its home until the current slot holds its own value, a duplicate, or an out-of-range value. Every swap puts at least one value home permanently, so there are at most n swaps.",
inv:"Once a value is at its home index, it never moves again.",
ps:R`i = 0
while i < n:
    v = a[i]
    if v in [1..n] and a[v - 1] != v:   // v valid and its home not already correct
        swap(a[i], a[v - 1])             // DON'T advance: the new a[i] needs placing
    else:
        i += 1
for i in 0 .. n-1:
    if a[i] != i + 1: i + 1 is missing (a[i] is a duplicate / junk)`,
java:R`int firstMissingPositive(int[] a) {
    int n = a.length, i = 0;
    while (i < n) {
        int v = a[i];
        // ADAPT: valid range + home index (v - 1 for 1..n, v for 0..n-1)
        if (v >= 1 && v <= n && a[v - 1] != v) {
            a[i] = a[v - 1];
            a[v - 1] = v;                   // v is home for good; stay on i
        } else {
            i++;
        }
    }
    for (i = 0; i < n; i++) if (a[i] != i + 1) return i + 1;
    return n + 1;
}`,
tc:"O(n)",sc:"O(1)",
why:"Each swap places one value at its home index forever, so there are at most n swaps; i advances at most n times. Total ≤ 2n steps despite the while loop not advancing on swaps.",
traps:["Testing `a[i] != i + 1` instead of `a[v - 1] != v` loops forever when the value is a duplicate.","Advancing i right after a swap skips the value that was swapped in.","It mutates the input: say so, or copy first."],
lc:[[268,"Missing Number","E","0..n range (XOR or sum also O(1))"],[448,"Find All Numbers Disappeared in an Array","E","indices whose value is wrong"],[442,"Find All Duplicates in an Array","M","values sitting in the wrong home"],[41,"First Missing Positive","H","ignore values outside 1..n"]]},

{id:"matrix",s:1,c:"Arrays",n:"Matrix traversal (spiral, rotate)",g:"Shrinking boundaries and in-place transforms",pri:"High",
use:["Spiral / layer-by-layer order","Rotate or transform a matrix in place","Mark rows and columns without extra space"],
not:"Connectivity between cells (islands, shortest path): that is graph BFS/DFS on a grid.",
idea:"Keep four walls: top, bottom, left, right. Walk one side, then move that wall inward. The unvisited region is always the rectangle between the walls. For a clockwise rotation, transpose (swap across the diagonal) and then reverse each row.",
inv:"Unvisited cells are exactly rows top..bottom × columns left..right.",
ps:R`top = 0, bottom = m-1, left = 0, right = n-1
while top <= bottom and left <= right:
    for c in left..right:      visit(top, c);     top += 1
    for r in top..bottom:      visit(r, right);   right -= 1
    if top <= bottom:
        for c in right..left:  visit(bottom, c);  bottom -= 1
    if left <= right:
        for r in bottom..top:  visit(r, left);    left += 1`,
java:R`List<Integer> spiralOrder(int[][] g) {
    List<Integer> out = new ArrayList<>();
    int top = 0, bottom = g.length - 1, left = 0, right = g[0].length - 1;
    while (top <= bottom && left <= right) {
        for (int c = left; c <= right; c++) out.add(g[top][c]);
        top++;
        for (int r = top; r <= bottom; r++) out.add(g[r][right]);
        right--;
        if (top <= bottom) {                         // guard: single remaining row
            for (int c = right; c >= left; c--) out.add(g[bottom][c]);
            bottom--;
        }
        if (left <= right) {                         // guard: single remaining column
            for (int r = bottom; r >= top; r--) out.add(g[r][left]);
            left++;
        }
    }
    return out;
}

void rotateClockwise(int[][] m) {
    int n = m.length;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) {            // j from i+1, or you swap back
            int t = m[i][j]; m[i][j] = m[j][i]; m[j][i] = t;
        }
    for (int[] row : m)                              // reverse each row
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int t = row[l]; row[l] = row[r]; row[r] = t;
        }
}`,
tc:"O(m·n)",sc:"O(1) extra",
why:"Every cell is visited or swapped a constant number of times. Only boundary variables are kept; the output list is required space, not auxiliary.",
traps:["Dropping the two `if` guards duplicates cells when one row or column remains.","Transposing with j from 0 swaps every pair twice, which leaves the matrix unchanged.","Counter-clockwise rotation = transpose + reverse each column (or reverse rows then transpose)."],
lc:[[54,"Spiral Matrix","M","four shrinking walls"],[59,"Spiral Matrix II","M","same walk, writing values"],[48,"Rotate Image","M","transpose + reverse rows"],[73,"Set Matrix Zeroes","M","first row/col as marker storage"],[498,"Diagonal Traverse","M","r + c is constant per diagonal"]]},

{id:"tp-opposite",s:1,c:"Two pointers",n:"Two pointers: opposite ends",g:"Sorted input: move the pointer that can still improve",pri:"Core",
use:["Sorted array plus a pair condition (sum, difference, closest)","Palindrome checks","Container / area problems with two walls","Merging from both ends (squares of a sorted array)"],
not:"Unsorted input where indices must be preserved: use a hash map.",
idea:"With sorted data, if a[lo] + a[hi] is too small, every pair using a[lo] with anything ≤ a[hi] is also too small, so lo can never be part of the answer: move it. Symmetrically for too big. Each move safely discards a whole row of candidate pairs, which turns O(n²) into O(n).",
inv:"Every pair with an index outside [lo, hi] has already been ruled out.",
ps:R`lo = 0, hi = n - 1
while lo < hi:                       // strict: an element can't pair with itself
    s = a[lo] + a[hi]
    if s == target: return (lo, hi)
    if s < target: lo += 1           // need a bigger sum
    else:          hi -= 1           // need a smaller sum
return none`,
java:R`int[] twoSumSorted(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo < hi) {
        int s = a[lo] + a[hi];
        if (s == target) return new int[]{lo + 1, hi + 1};   // LC 167 is 1-indexed
        if (s < target) lo++; else hi--;
    }
    return new int[]{-1, -1};
}

int maxArea(int[] h) {                         // Container With Most Water
    int lo = 0, hi = h.length - 1, best = 0;
    while (lo < hi) {
        best = Math.max(best, Math.min(h[lo], h[hi]) * (hi - lo));
        if (h[lo] < h[hi]) lo++; else hi--;    // the shorter wall caps the area: move it
    }
    return best;
}

int trap(int[] h) {                            // Trapping Rain Water
    int lo = 0, hi = h.length - 1, leftMax = 0, rightMax = 0, water = 0;
    while (lo < hi) {
        if (h[lo] < h[hi]) {                   // left side is bounded by leftMax
            leftMax = Math.max(leftMax, h[lo]);
            water += leftMax - h[lo++];
        } else {
            rightMax = Math.max(rightMax, h[hi]);
            water += rightMax - h[hi--];
        }
    }
    return water;
}`,
tc:"O(n)",sc:"O(1)",
why:"Each iteration moves lo right or hi left by one, and they start n−1 apart, so there are at most n−1 iterations.",
traps:["`lo <= hi` lets the same element be used twice.","Container: moving the taller wall can never increase the area, because width shrinks and the height is still capped by the shorter wall.","Read the indexing: LC 167 wants 1-based answers."],
lc:[[167,"Two Sum II - Input Array Is Sorted","M","sum too small → lo++"],[125,"Valid Palindrome","E","skip non-alphanumerics on both sides"],[977,"Squares of a Sorted Array","E","largest square is at an end"],[11,"Container With Most Water","M","move the shorter wall"],[42,"Trapping Rain Water","H","smaller max side is settled"]]},

{id:"tp-same",s:1,c:"Two pointers",n:"Two pointers: read / write",g:"Compact an array in place: reader scans, writer keeps",pri:"Core",
use:["Remove, dedupe or compact in place","Move zeroes, partition by a predicate while keeping order","Merge sorted arrays when the destination has spare room at the end"],
not:"Order doesn’t matter and removals are rare: swapping with the end is simpler.",
idea:"The reader looks at every element once. The writer points at the next slot of the answer. Anything before the writer is final, so the answer is built in place without extra memory.",
inv:"a[0..write−1] is the correct result for a[0..read−1].",
ps:R`write = 0
for read in 0 .. n-1:
    if keep(a[read]):
        a[write] = a[read]
        write += 1
return write                         // new logical length`,
java:R`// Keep at most k copies of each value in a sorted array (k = 1 -> LC 26, k = 2 -> LC 80)
int removeDuplicates(int[] a, int k) {
    int w = 0;
    for (int x : a) {
        if (w < k || x != a[w - k]) a[w++] = x;   // compare with what was WRITTEN
    }
    return w;
}

void moveZeroes(int[] a) {
    int w = 0;
    for (int r = 0; r < a.length; r++)
        if (a[r] != 0) { int t = a[w]; a[w] = a[r]; a[r] = t; w++; }   // swap keeps zeroes behind
}

void merge(int[] a, int m, int[] b, int n) {      // Merge Sorted Array: fill from the back
    int i = m - 1, j = n - 1, w = m + n - 1;
    while (j >= 0) {
        if (i >= 0 && a[i] > b[j]) a[w--] = a[i--];
        else a[w--] = b[j--];
    }
}`,
tc:"O(n)",sc:"O(1)",
why:"The reader advances exactly n times and each step is O(1). Merging from the back writes each of the m + n slots once.",
traps:["‘At most k’: compare with a[w − k] (written output), not a[r − k] (raw input).","Merging from the front overwrites unread values; from the back the free space is already empty.","Return the new length: the tail beyond it is garbage."],
lc:[[26,"Remove Duplicates from Sorted Array","E","k = 1"],[80,"Remove Duplicates from Sorted Array II","M","k = 2, compare a[w−2]"],[27,"Remove Element","E","keep if ≠ val"],[283,"Move Zeroes","E","swap to keep order"],[88,"Merge Sorted Array","E","write from the back"]]},

{id:"k-sum",s:1,c:"Two pointers",n:"Sort + two pointers (3Sum, k-Sum)",g:"Fix one element, two-pointer the rest",pri:"Core",
use:["Triplets or quadruplets hitting a target","Unique combinations: no duplicate triplets","Closest sum, count of sums below a bound"],
not:"Indices must be returned and the input can’t be sorted: use hashing.",
idea:"Sort once. For each anchor i, the rest is Two Sum II on a sorted suffix, solved in O(n) with two pointers. That makes 3Sum O(n²) instead of O(n³). Sorting also makes duplicates adjacent, so skipping them is one comparison.",
inv:"For a fixed anchor i, every pair outside [lo, hi] has been checked or ruled out.",
ps:R`sort a
for i in 0 .. n-3:
    if i > 0 and a[i] == a[i-1]: continue      // skip duplicate anchors
    lo = i + 1, hi = n - 1
    while lo < hi:
        s = a[i] + a[lo] + a[hi]
        if s == 0:
            record (a[i], a[lo], a[hi])
            lo += 1; hi -= 1
            while lo < hi and a[lo] == a[lo-1]: lo += 1   // skip duplicate seconds
        elif s < 0: lo += 1
        else:       hi -= 1`,
java:R`List<List<Integer>> threeSum(int[] a) {
    Arrays.sort(a);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < a.length - 2; i++) {
        if (a[i] > 0) break;                          // smallest is positive: no zero sum left
        if (i > 0 && a[i] == a[i - 1]) continue;
        int lo = i + 1, hi = a.length - 1;
        while (lo < hi) {
            int s = a[i] + a[lo] + a[hi];             // ADAPT: target / closest / count
            if (s == 0) {
                res.add(Arrays.asList(a[i], a[lo], a[hi]));
                lo++; hi--;
                while (lo < hi && a[lo] == a[lo - 1]) lo++;
            } else if (s < 0) lo++;
            else hi--;
        }
    }
    return res;
}`,
tc:"O(n²)",sc:"O(log n) to O(n) for the sort",
why:"n anchors × an O(n) two-pointer scan = O(n²). Sorting is O(n log n), dominated. k-Sum generalizes to O(n^(k−1)). The output list is not counted as auxiliary space.",
traps:["Duplicate triplets appear if you don’t skip both duplicate anchors and duplicate second elements.","4Sum: a[i] + a[j] + a[lo] + a[hi] can overflow int, so sum in long.","The `a[i] > 0` early break only holds for target 0."],
lc:[[15,"3Sum","M","anchor + two pointers, skip dups"],[16,"3Sum Closest","M","track min |s − target|"],[18,"4Sum","M","two anchors, long sums"],[611,"Valid Triangle Number","M","fix largest side, count pairs"],[259,"3Sum Smaller","M","count hi − lo pairs at once"]]},

{id:"dnf",s:1,c:"Two pointers",n:"Dutch national flag (3-way partition)",g:"One pass, three regions: <, =, > pivot",pri:"High",
use:["Sort an array of only 0, 1, 2","Partition around a pivot into less / equal / greater","The partition step inside quickselect or quicksort with many duplicates"],
not:"More than three classes: use counting sort.",
idea:"Keep three growing regions and one shrinking unknown region. Look at a[mid]: a 0 is swapped to the low boundary, a 1 stays, a 2 is swapped to the high boundary. The value swapped in from hi hasn’t been examined yet, so mid stays put.",
inv:"a[0..lo−1] = 0, a[lo..mid−1] = 1, a[hi+1..n−1] = 2, and a[mid..hi] is unknown.",
ps:R`lo = 0, mid = 0, hi = n - 1
while mid <= hi:                      // unknown region non-empty
    if a[mid] == 0: swap(lo, mid); lo += 1; mid += 1
    elif a[mid] == 1: mid += 1
    else: swap(mid, hi); hi -= 1      // mid NOT advanced: new a[mid] is unexamined`,
java:R`void sortColors(int[] a) {
    int lo = 0, mid = 0, hi = a.length - 1;
    while (mid <= hi) {
        if (a[mid] == 0) swap(a, lo++, mid++);       // ADAPT: a[mid] < pivot
        else if (a[mid] == 1) mid++;                 // ADAPT: a[mid] == pivot
        else swap(a, mid, hi--);
    }
}

void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`,
tc:"O(n)",sc:"O(1)",
why:"Each iteration either advances mid or decrements hi, so the unknown region shrinks by one per step: at most n steps.",
traps:["Advancing mid after swapping with hi skips an unexamined value.","`mid < hi` leaves the last unknown element unclassified.","Swapping with lo can advance mid safely: everything between lo and mid is already 1."],
lc:[[75,"Sort Colors","M","classic 0/1/2"],[905,"Sort Array By Parity","E","2-way version"],[2161,"Partition Array According to Given Pivot","M","3-way, but stable → extra array"],[215,"Kth Largest Element in an Array","M","3-way partition inside quickselect"]]},

/* ================= STAGE 2 — SLIDING WINDOW, PREFIX SUM ================= */
{id:"sw-fixed",s:2,c:"Sliding window",n:"Fixed-size sliding window",g:"Window of exactly k: add the new, drop the old",pri:"Core",
use:["‘every subarray / substring of length k’","Max / average / count over windows of size k","Is some permutation of p inside s (window size = |p|)"],
not:"The window size depends on a condition: use the variable window.",
idea:"Recomputing each window costs O(k), O(n·k) in total. Neighbouring windows share k−1 elements, so update the summary in O(1): add the element entering on the right, remove the one leaving on the left.",
inv:"After step i (once i ≥ k−1), the state summarizes exactly a[i−k+1..i].",
ps:R`state = empty
for i in 0 .. n-1:
    add a[i] to state                      // incoming
    if i >= k: remove a[i - k] from state  // outgoing
    if i >= k - 1: evaluate window         // window is full`,
java:R`double findMaxAverage(int[] a, int k) {
    long sum = 0, best = Long.MIN_VALUE;
    for (int i = 0; i < a.length; i++) {
        sum += a[i];
        if (i >= k) sum -= a[i - k];
        if (i >= k - 1) best = Math.max(best, sum);
    }
    return (double) best / k;
}

boolean checkInclusion(String p, String s) {      // permutation of p inside s
    if (p.length() > s.length()) return false;
    int[] need = new int[26], win = new int[26];
    for (char c : p.toCharArray()) need[c - 'a']++;
    int k = p.length();
    for (int i = 0; i < s.length(); i++) {
        win[s.charAt(i) - 'a']++;
        if (i >= k) win[s.charAt(i - k) - 'a']--;
        if (i >= k - 1 && Arrays.equals(need, win)) return true;   // O(26) compare
    }
    return false;
}`,
tc:"O(n)",sc:"O(1) or O(Σ)",
why:"Each element is added once and removed once: 2n O(1) updates. The anagram version compares two 26-slot arrays per step, O(26·n) = O(n).",
traps:["Evaluating before the window is full (i < k−1).","Off-by-one on the outgoing index: it is a[i − k], not a[i − k + 1].","Integer division for averages: keep the sum in long and divide at the end."],
lc:[[643,"Maximum Average Subarray I","E","running sum"],[1456,"Maximum Number of Vowels in a Substring of Given Length","M","running count"],[567,"Permutation in String","M","count arrays, window |p|"],[438,"Find All Anagrams in a String","M","collect every matching start"],[239,"Sliding Window Maximum","H","max needs a monotonic deque"]]},

{id:"sw-longest",s:2,c:"Sliding window",n:"Variable window: longest valid",g:"Expand right; shrink left only while invalid",pri:"Core",
use:["‘longest substring / subarray such that …’","The condition is monotone: if a window is valid, every window inside it is valid","At most k distinct, no repeats, at most k flips"],
not:"Sums with negative numbers break monotonicity: shrinking can make the sum bigger. Use prefix sums + a map, or a deque.",
idea:"For each right end, find the smallest left that keeps the window valid. Because validity is monotone, left never needs to move back, so both pointers only move forward. That is why the nested while is still O(n) overall.",
inv:"After the inner while, [left, right] is valid and is the longest valid window ending at right.",
ps:R`left = 0
for right in 0 .. n-1:
    add a[right] to state
    while state is invalid:
        remove a[left] from state
        left += 1
    best = max(best, right - left + 1)     // record AFTER shrinking`,
java:R`int lengthOfLongestSubstring(String s) {
    int[] last = new int[128];                // last index + 1 of each char (0 = unseen)
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        left = Math.max(left, last[c]);       // jump left past the previous copy
        last[c] = right + 1;
        best = Math.max(best, right - left + 1);
    }
    return best;
}

int characterReplacement(String s, int k) {   // longest window fixable with <= k changes
    int[] cnt = new int[26];
    int left = 0, maxFreq = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        maxFreq = Math.max(maxFreq, ++cnt[s.charAt(right) - 'A']);
        while (right - left + 1 - maxFreq > k) {   // ADAPT: the invalid condition
            cnt[s.charAt(left++) - 'A']--;
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}`,
tc:"O(n)",sc:"O(Σ) alphabet",
why:"right moves n times. left only increases and never passes right, so it also moves at most n times in total across all iterations of the inner loop: amortized O(1) per step, O(n) overall.",
traps:["Using `if` instead of `while` to shrink: one removal may not restore validity.","In 424, maxFreq is never decreased. That is safe because the answer only grows when a strictly larger maxFreq appears.","Max with `last[c]`: without it, left can move backwards."],
lc:[[3,"Longest Substring Without Repeating Characters","M","no char twice"],[424,"Longest Repeating Character Replacement","M","len − maxFreq ≤ k"],[1004,"Max Consecutive Ones III","M","zeros in window ≤ k"],[904,"Fruit Into Baskets","M","at most 2 distinct"],[340,"Longest Substring with At Most K Distinct Characters","M","distinct ≤ k"]]},

{id:"sw-shortest",s:2,c:"Sliding window",n:"Variable window: shortest valid",g:"Expand until valid; shrink while still valid, recording",pri:"Core",
use:["‘minimum length / smallest window that satisfies …’","Window must contain all required characters","Sum ≥ target with non-negative values"],
not:"Negative values with a sum condition: prefix sums + a monotonic deque (LC 862).",
idea:"Same two pointers, opposite moment to record. Grow right until the window becomes valid, then shrink left as far as it stays valid. Every valid state seen inside the shrink loop is a candidate answer.",
inv:"Inside the while the window is valid; after it, the window is just invalid.",
ps:R`left = 0, best = +inf
for right in 0 .. n-1:
    add a[right]
    while window is valid:
        best = min(best, right - left + 1)    // record BEFORE shrinking
        remove a[left]; left += 1
return best == +inf ? 0 : best`,
java:R`int minSubArrayLen(int target, int[] a) {
    int left = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int right = 0; right < a.length; right++) {
        sum += a[right];
        while (sum >= target) {
            best = Math.min(best, right - left + 1);
            sum -= a[left++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}

String minWindow(String s, String t) {
    int[] need = new int[128];
    for (char c : t.toCharArray()) need[c]++;
    int missing = t.length(), left = 0, bestL = 0, bestLen = Integer.MAX_VALUE;
    for (int right = 0; right < s.length(); right++) {
        if (need[s.charAt(right)]-- > 0) missing--;      // a needed char arrived
        while (missing == 0) {                            // window covers t
            if (right - left + 1 < bestLen) { bestLen = right - left + 1; bestL = left; }
            if (++need[s.charAt(left++)] > 0) missing++;  // dropped a needed char
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
}`,
tc:"O(n + m)",sc:"O(Σ)",
why:"Both pointers only move forward, each at most n times. minWindow also scans t once (m). The need array has a fixed 128 slots.",
traps:["Recording after the shrink records an invalid window.","In minWindow, need[] goes negative for surplus chars: that is intended. Only a crossing above 0 changes `missing`.","Return the ‘not found’ value (0 or \"\") when best stays at MAX."],
lc:[[209,"Minimum Size Subarray Sum","M","sum ≥ target, positives"],[76,"Minimum Window Substring","H","missing counter"],[1234,"Replace the Substring for Balanced String","M","shrink while the outside is fixable"],[862,"Shortest Subarray with Sum at Least K","H","negatives → prefix + deque"]]},

{id:"sw-exactk",s:2,c:"Sliding window",n:"Exactly K = atMost(K) − atMost(K−1)",g:"Count subarrays with exactly K via two monotone counts",pri:"High",
use:["‘number of subarrays with exactly K distinct / K odd / sum = goal’ (binary array)","Counting, not longest or shortest"],
not:"You need the longest or shortest window: use those templates directly.",
idea:"‘Exactly K’ is not monotone, so one window can’t count it. ‘At most K’ is monotone. For a valid window ending at right, every suffix is also valid, which gives right − left + 1 subarrays ending there. Exactly K equals at-most-K minus at-most-(K−1).",
inv:"In atMost, after shrinking, [left, right] is the longest window ending at right with ≤ K.",
ps:R`atMost(K):
    left = 0, count = 0
    for right in 0 .. n-1:
        add a[right]
        while state exceeds K:
            remove a[left]; left += 1
        count += right - left + 1        // all subarrays ending at right
    return count

answer = atMost(K) - atMost(K - 1)`,
java:R`int subarraysWithKDistinct(int[] a, int k) {
    return atMost(a, k) - atMost(a, k - 1);
}

int atMost(int[] a, int k) {
    if (k < 0) return 0;
    Map<Integer, Integer> freq = new HashMap<>();
    int left = 0, count = 0;
    for (int right = 0; right < a.length; right++) {
        if (freq.merge(a[right], 1, Integer::sum) == 1) k--;   // new distinct value
        while (k < 0) {                                         // ADAPT: "exceeds K"
            if (freq.merge(a[left], -1, Integer::sum) == 0) { freq.remove(a[left]); k++; }
            left++;
        }
        count += right - left + 1;
    }
    return count;
}`,
tc:"O(n)",sc:"O(n)",
why:"Two independent sliding passes, each O(n) amortized as in the longest-window template. The map holds at most K+1 distinct keys at a time (O(n) bound if values are unrestricted).",
traps:["Adding 1 per step instead of right − left + 1 counts windows, not subarrays.","Handle atMost(−1) = 0 when K = 0.","The count can exceed int range for large n: n(n+1)/2 ≈ 5·10⁹ at n = 10⁵, so use long when n is large."],
lc:[[992,"Subarrays with K Different Integers","H","distinct count"],[1248,"Count Number of Nice Subarrays","M","odd count"],[930,"Binary Subarrays With Sum","M","sum on 0/1 array"],[713,"Subarray Product Less Than K","M","atMost-style counting only"]]},

{id:"prefix-sum",s:2,c:"Prefix sum",n:"Prefix sum (range queries)",g:"Precompute once, answer any range sum in O(1)",pri:"Core",
use:["Many range-sum queries on a static array","Pivot / balance index","Product of everything except self (prefix × suffix)"],
not:"The array changes between queries: use a Fenwick or segment tree.",
idea:"pre[i] stores the sum of the first i elements. Any range sum is then one subtraction of two prefixes. The extra leading 0 removes the l = 0 special case.",
inv:"pre[i] = a[0] + … + a[i−1], with pre[0] = 0 (size n+1).",
ps:R`pre[0] = 0
for i in 0 .. n-1: pre[i+1] = pre[i] + a[i]
rangeSum(l, r) = pre[r+1] - pre[l]          // inclusive l..r`,
java:R`long[] buildPrefix(int[] a) {
    long[] pre = new long[a.length + 1];          // long: sums overflow int easily
    for (int i = 0; i < a.length; i++) pre[i + 1] = pre[i] + a[i];
    return pre;
}

long rangeSum(long[] pre, int l, int r) { return pre[r + 1] - pre[l]; }

int[] productExceptSelf(int[] a) {                // prefix and suffix products, no division
    int n = a.length;
    int[] out = new int[n];
    out[0] = 1;
    for (int i = 1; i < n; i++) out[i] = out[i - 1] * a[i - 1];   // product of left side
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        out[i] *= right;                                           // times product of right side
        right *= a[i];
    }
    return out;
}`,
tc:"O(n) build · O(1) query",sc:"O(n)",
why:"Building takes one pass. A query is two array reads and a subtraction. productExceptSelf makes two passes and uses only the output array.",
traps:["Sizing pre as n instead of n+1 forces an awkward l = 0 special case.","Overflow: prefix sums of 10⁵ values up to 10⁹ need long.","Division-based ‘product except self’ breaks on zeros, and the problem forbids it."],
lc:[[303,"Range Sum Query - Immutable","E","pre[r+1] − pre[l]"],[724,"Find Pivot Index","E","left sum = total − left − a[i]"],[1480,"Running Sum of 1d Array","E","the prefix array itself"],[238,"Product of Array Except Self","M","prefix × suffix products"]]},

{id:"prefix-map",s:2,c:"Prefix sum",n:"Prefix sum + hash map",g:"Count subarrays with a sum: look up earlier prefixes",pri:"Core",
use:["‘count subarrays with sum = k’, especially with negative numbers","Divisible by k, equal 0s and 1s, longest subarray with sum k","The sliding window fails because values can be negative"],
not:"All values are positive and you want the longest or shortest window: the sliding window is O(1) space.",
idea:"sum(i..j) = pre[j+1] − pre[i]. That equals k exactly when pre[i] = pre[j+1] − k. While scanning, keep counts of the prefix sums seen so far. At each position, the number of earlier prefixes equal to cur − k is the number of good subarrays ending here.",
inv:"The map holds the prefix sums of all positions before the current one, including the empty prefix 0.",
ps:R`count = {0: 1}                 // the empty prefix
cur = 0, ans = 0
for x in a:
    cur += x
    ans += count.get(cur - k, 0) // earlier prefixes that complete a sum of k
    count[cur] += 1`,
java:R`int subarraySum(int[] a, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    count.put(0, 1);
    int cur = 0, ans = 0;
    for (int x : a) {
        cur += x;
        ans += count.getOrDefault(cur - k, 0);     // ADAPT: what earlier prefix do I need?
        count.merge(cur, 1, Integer::sum);
    }
    return ans;
}

int subarraysDivByK(int[] a, int k) {             // key = prefix mod k
    int[] count = new int[k];
    count[0] = 1;
    int cur = 0, ans = 0;
    for (int x : a) {
        cur = ((cur + x) % k + k) % k;              // Java % can be negative
        ans += count[cur]++;
    }
    return ans;
}

int findMaxLength(int[] a) {                      // longest with equal 0s and 1s
    Map<Integer, Integer> first = new HashMap<>(); // prefix -> FIRST index seen
    first.put(0, -1);
    int cur = 0, best = 0;
    for (int i = 0; i < a.length; i++) {
        cur += a[i] == 1 ? 1 : -1;
        Integer j = first.putIfAbsent(cur, i);    // keep the earliest index only
        if (j != null) best = Math.max(best, i - j);
    }
    return best;
}`,
tc:"O(n)",sc:"O(n)",
why:"One pass with O(1) average map operations. There can be up to n+1 distinct prefix sums in the map.",
traps:["Forgetting {0: 1} misses subarrays that start at index 0.","Java’s % keeps the sign of the dividend: normalize with ((x % k) + k) % k.","For the longest subarray keep the FIRST index of each prefix; for counting keep frequencies.","The two-pointer window looks tempting but is wrong once negatives exist."],
lc:[[560,"Subarray Sum Equals K","M","count of cur − k"],[974,"Subarray Sums Divisible by K","M","equal remainders"],[525,"Contiguous Array","M","0 → −1, first index"],[523,"Continuous Subarray Sum","M","remainder seen ≥ 2 back"],[437,"Path Sum III","M","same idea along tree paths"],[1074,"Number of Submatrices That Sum to Target","H","fix row pair, 1D prefix map"]]},

{id:"prefix-2d",s:2,c:"Prefix sum",n:"2D prefix sum",g:"Any rectangle sum in O(1) by inclusion–exclusion",pri:"High",
use:["Many rectangle-sum queries on a static grid","Block sums, k×k sums around each cell","Counting submatrices with a property"],
not:"Cells are updated between queries: use a 2D Fenwick tree.",
idea:"P[i][j] is the sum of the rectangle from (0,0) to (i−1, j−1). Adding the top and left prefixes counts their overlap twice, so subtract it once. A query does the same in reverse: big rectangle minus two strips plus the doubly removed corner.",
inv:"P[i][j] = sum of rows 0..i−1 × columns 0..j−1; row 0 and column 0 are zero.",
ps:R`P = (m+1) x (n+1) zeros
for i in 1..m, j in 1..n:
    P[i][j] = M[i-1][j-1] + P[i-1][j] + P[i][j-1] - P[i-1][j-1]

sum(r1, c1, r2, c2) =                 // inclusive corners
    P[r2+1][c2+1] - P[r1][c2+1] - P[r2+1][c1] + P[r1][c1]`,
java:R`int[][] P;

void build(int[][] m) {
    int R = m.length, C = m[0].length;
    P = new int[R + 1][C + 1];
    for (int i = 1; i <= R; i++)
        for (int j = 1; j <= C; j++)
            P[i][j] = m[i - 1][j - 1] + P[i - 1][j] + P[i][j - 1] - P[i - 1][j - 1];
}

int sumRegion(int r1, int c1, int r2, int c2) {
    return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1];
}`,
tc:"O(m·n) build · O(1) query",sc:"O(m·n)",
why:"One constant-time formula per cell to build; four reads per query.",
traps:["Sign mistakes in inclusion–exclusion: draw the four rectangles.","Mixing 0-based matrix indices with the 1-based P.","Clamp block boundaries (LC 1314) before querying."],
lc:[[304,"Range Sum Query 2D - Immutable","M","the template"],[1314,"Matrix Block Sum","M","clamped queries"],[1292,"Maximum Side Length of a Square with Sum Less than or Equal to Threshold","M","prefix + binary search on side"],[1074,"Number of Submatrices That Sum to Target","H","row pairs + 1D prefix map"]]},

{id:"diff-array",s:2,c:"Prefix sum",n:"Difference array",g:"Range updates in O(1) each, rebuild with one prefix pass",pri:"High",
use:["Many ‘add v to every element in [l, r]’ updates, then read the final array","Bookings, car pooling, population per year","Counting overlaps at each point"],
not:"Queries are interleaved with updates and need answers immediately: use a Fenwick tree with range update.",
idea:"Instead of touching every element in [l, r], record where the change starts (+v at l) and where it stops (−v at r+1). A running prefix sum over those markers reproduces the total change at every index.",
inv:"The prefix sum of d up to i equals the total amount added to position i.",
ps:R`d = array[n+1] of 0
for (l, r, v) in updates:
    d[l] += v
    d[r + 1] -= v               // stop applying after r
run = 0
for i in 0 .. n-1:
    run += d[i]
    result[i] = base[i] + run`,
java:R`int[] corpFlightBookings(int[][] bookings, int n) {   // 1-indexed flights
    int[] d = new int[n + 1];
    for (int[] b : bookings) {
        d[b[0] - 1] += b[2];
        d[b[1]] -= b[2];                                  // (last - 1) + 1
    }
    int[] res = new int[n];
    int run = 0;
    for (int i = 0; i < n; i++) res[i] = run += d[i];
    return res;
}

boolean carPooling(int[][] trips, int capacity) {
    int[] d = new int[1001];
    for (int[] t : trips) {
        d[t[1]] += t[0];
        d[t[2]] -= t[0];                  // passengers leave AT 'to' (exclusive end)
    }
    int load = 0;
    for (int x : d) if ((load += x) > capacity) return false;
    return true;
}`,
tc:"O(n + q)",sc:"O(n)",
why:"Each of q updates is O(1); one O(n) prefix pass rebuilds the array.",
traps:["d sized n (not n+1) overflows on r = n−1.","Inclusive vs exclusive end: car pooling drops off at `to`, so subtract at `to`, not `to + 1`.","Convert 1-indexed inputs consistently."],
lc:[[1109,"Corporate Flight Bookings","M","inclusive ranges, 1-indexed"],[1094,"Car Pooling","M","exclusive end"],[1854,"Maximum Population Year","E","+1 birth, −1 death"],[370,"Range Addition","M","the pure template"],[2381,"Shifting Letters II","M","±1 shifts over ranges"]]},

{id:"kadane",s:2,c:"Arrays",n:"Kadane’s algorithm",g:"Best subarray ending here: extend or restart",pri:"Core",
use:["Maximum (or minimum) sum of a contiguous subarray","Maximum product subarray (track max and min)","Circular arrays, best single buy/sell"],
not:"Non-contiguous picks (subsequence): that is DP or greedy, not Kadane.",
idea:"The best subarray ending at i either extends the best subarray ending at i−1 or starts fresh at i. A negative running sum can only hurt what comes next, so drop it. That is a one-variable DP.",
inv:"cur = best sum of a subarray ending exactly at i; best = the maximum of cur over all i so far.",
ps:R`cur = a[0], best = a[0]
for i in 1 .. n-1:
    cur = max(a[i], cur + a[i])     // restart or extend
    best = max(best, cur)
return best`,
java:R`int maxSubArray(int[] a) {
    int cur = a[0], best = a[0];               // NOT 0: all-negative arrays
    for (int i = 1; i < a.length; i++) {
        cur = Math.max(a[i], cur + a[i]);
        best = Math.max(best, cur);
    }
    return best;
}

int maxProduct(int[] a) {                      // a negative flips max and min
    int hi = a[0], lo = a[0], best = a[0];
    for (int i = 1; i < a.length; i++) {
        int x = a[i];
        int h = Math.max(x, Math.max(hi * x, lo * x));
        int l = Math.min(x, Math.min(hi * x, lo * x));
        hi = h; lo = l;                        // update together (temps)
        best = Math.max(best, hi);
    }
    return best;
}

int maxSubarraySumCircular(int[] a) {
    int total = 0, curMax = 0, curMin = 0, best = a[0], worst = a[0];
    for (int x : a) {
        curMax = Math.max(curMax + x, x); best = Math.max(best, curMax);
        curMin = Math.min(curMin + x, x); worst = Math.min(worst, curMin);
        total += x;
    }
    return best < 0 ? best : Math.max(best, total - worst);  // all negative: no wrap
}`,
tc:"O(n)",sc:"O(1)",
why:"A single pass with constant work per element; only a few running values are kept.",
traps:["Initializing best to 0 returns 0 for an all-negative array.","Product: computing the new lo from the already-updated hi. Use temporaries.","Circular: total − minSubarray = 0 means ‘take nothing’ when every value is negative, so return best."],
lc:[[53,"Maximum Subarray","M","extend or restart"],[152,"Maximum Product Subarray","M","track max and min"],[918,"Maximum Sum Circular Subarray","M","total − min subarray"],[121,"Best Time to Buy and Sell Stock","E","Kadane on daily differences"],[1749,"Maximum Absolute Sum of Any Subarray","M","max and min Kadane"]]}
);}
