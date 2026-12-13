{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 6 — HEAPS & INTERVALS ================= */
{id:"topk",s:6,c:"Heap",n:"Top K with a size-k heap",g:"Keep the k best; the heap root is the bar to beat",pri:"Core",
use:["k largest, smallest, most frequent or closest","Streaming data where n is unknown or huge","Kth largest overall"],
not:"k is close to n or you need the full order: just sort. For one kth element in a static array, quickselect is O(n) average.",
idea:"For the k LARGEST, keep a MIN-heap of size k. Its root is the smallest of your current top k, the threshold a newcomer must beat. Push each item; if the heap grows past k, pop the root. Every item is compared against a heap of size k, not n.",
inv:"After processing m items, the heap holds the k largest of them, and its root is the kth largest.",
ps:R`heap = min-heap                 // min-heap for LARGEST, max-heap for SMALLEST
for x in items:
    heap.push(x)
    if heap.size > k: heap.pop() // evict the weakest of the k+1
return heap                     // root = kth largest`,
java:R`int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();     // min-heap
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}

int[] topKFrequent(int[] nums, int k) {                     // bucket sort: O(n)
    Map<Integer, Integer> freq = new HashMap<>();
    for (int x : nums) freq.merge(x, 1, Integer::sum);
    List<Integer>[] bucket = new List[nums.length + 1];     // index = frequency
    for (Map.Entry<Integer, Integer> e : freq.entrySet()) {
        int f = e.getValue();
        if (bucket[f] == null) bucket[f] = new ArrayList<>();
        bucket[f].add(e.getKey());
    }
    int[] res = new int[k];
    int i = 0;
    for (int f = nums.length; f >= 1 && i < k; f--)
        if (bucket[f] != null) for (int x : bucket[f]) if (i < k) res[i++] = x;
    return res;
}

int[][] kClosest(int[][] pts, int k) {                      // max-heap by distance, size k
    PriorityQueue<int[]> heap = new PriorityQueue<>(
        (a, b) -> Long.compare((long) b[0] * b[0] + (long) b[1] * b[1],
                               (long) a[0] * a[0] + (long) a[1] * a[1]));
    for (int[] p : pts) {
        heap.offer(p);
        if (heap.size() > k) heap.poll();
    }
    return heap.toArray(new int[0][]);
}`,
tc:"O(n log k)",sc:"O(k)",
why:"n pushes and up to n pops on a heap that never exceeds k + 1 elements, each O(log k). Bucket sort for frequencies is O(n): frequencies range only from 1 to n.",
traps:["Min-heap for largest (and max-heap for smallest) feels backwards; say why out loud.","Comparator `(a, b) -> b - a` overflows: use Integer.compare(b, a) or Collections.reverseOrder().","Iterating a PriorityQueue is NOT sorted order; poll repeatedly if order matters."],
lc:[[215,"Kth Largest Element in an Array","M","min-heap of size k"],[703,"Kth Largest Element in a Stream","E","persistent size-k heap"],[347,"Top K Frequent Elements","M","heap or bucket sort"],[973,"K Closest Points to Origin","M","max-heap by distance"],[692,"Top K Frequent Words","M","tie-break by word"]]},

{id:"quickselect",s:6,c:"Heap",n:"Quickselect",g:"Partition, then recurse into one side only: O(n) average",pri:"High",
use:["Kth smallest or largest in an unsorted array, once","Top k without needing them in order","The interviewer asks for better than O(n log k)"],
not:"Streaming input, or a guaranteed worst case is required (heap, or median-of-medians).",
idea:"Partition around a random pivot as in quicksort; the pivot lands at its final sorted index p. If p is the target index you are done; otherwise only one side can contain it, so continue on that side alone. Expected work n + n/2 + n/4 + … ≈ 2n.",
inv:"The target index always lies in [lo, hi], and everything outside is on its correct side of it.",
ps:R`target = n - k                       // kth largest = index n-k in ascending order
lo = 0, hi = n - 1
loop:
    p = partition(lo, hi, random pivot)  // pivot ends at its sorted index p
    if p == target: return a[p]
    if p < target: lo = p + 1
    else:          hi = p - 1`,
java:R`int quickselectKthLargest(int[] a, int k) {
    int target = a.length - k, lo = 0, hi = a.length - 1;
    Random rnd = new Random();
    while (true) {
        int p = partition(a, lo, hi, lo + rnd.nextInt(hi - lo + 1));
        if (p == target) return a[p];
        if (p < target) lo = p + 1; else hi = p - 1;
    }
}

int partition(int[] a, int lo, int hi, int pivotIdx) {   // Lomuto
    int pivot = a[pivotIdx];
    swapQ(a, pivotIdx, hi);                               // park pivot at the end
    int store = lo;
    for (int i = lo; i < hi; i++)
        if (a[i] < pivot) swapQ(a, store++, i);           // a[lo..store-1] < pivot
    swapQ(a, store, hi);                                  // pivot to its final place
    return store;
}

void swapQ(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`,
tc:"O(n) average · O(n²) worst",sc:"O(1) iterative",
why:"With a random pivot the range shrinks by a constant fraction in expectation: n + n/2 + n/4 + … < 2n. Worst case (always picking an extreme pivot) is n + (n−1) + … = O(n²), which is vanishingly unlikely with random pivots.",
traps:["A fixed pivot (first or last) hits O(n²) on sorted input.","Many duplicates make Lomuto degrade: use a 3-way partition (Dutch flag).","The array is reordered: copy it if the caller needs the original."],
lc:[[215,"Kth Largest Element in an Array","M","target index n − k"],[973,"K Closest Points to Origin","M","select by distance"],[347,"Top K Frequent Elements","M","quickselect on unique values by frequency"]]},

{id:"kway",s:6,c:"Heap",n:"K-way merge",g:"Heap holds one frontier element per list",pri:"Core",
use:["Merge k sorted lists or arrays","Kth smallest across sorted rows","Smallest range covering k lists, k smallest pair sums"],
not:"Only two lists: a two-pointer merge is enough.",
idea:"The next smallest overall must be the head of one of the k lists. Keep exactly one candidate per list in a min-heap; pop the smallest, then push its successor from the same list. The heap never holds more than k items.",
inv:"The heap contains the smallest not-yet-output element of every non-exhausted list.",
ps:R`heap = min-heap of (value, list i, position j)
for each list i: push (list[i][0], i, 0)
while heap not empty:
    (v, i, j) = pop()
    output v
    if j + 1 < len(list i): push (list[i][j+1], i, j+1)`,
java:R`ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> heap = new PriorityQueue<>((a, b) -> Integer.compare(a.val, b.val));
    for (ListNode n : lists) if (n != null) heap.offer(n);
    ListNode dummy = new ListNode(0), tail = dummy;
    while (!heap.isEmpty()) {
        ListNode n = heap.poll();
        tail = tail.next = n;
        if (n.next != null) heap.offer(n.next);       // successor from the same list
    }
    return dummy.next;
}

int kthSmallest(int[][] m, int k) {                  // rows are sorted lists
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    for (int r = 0; r < Math.min(m.length, k); r++) heap.offer(new int[]{m[r][0], r, 0});
    while (--k > 0) {
        int[] e = heap.poll();
        if (e[2] + 1 < m[0].length) heap.offer(new int[]{m[e[1]][e[2] + 1], e[1], e[2] + 1});
    }
    return heap.peek()[0];
}`,
tc:"O(N log k)",sc:"O(k)",
why:"N total elements, each pushed and popped once on a heap of size ≤ k: O(log k) each. The divide-and-conquer alternative (merge pairs) has the same O(N log k).",
traps:["Pushing null list heads.","Comparator `a.val - b.val` can overflow for extreme values.","Kth in matrix: seed only min(rows, k) rows."],
lc:[[23,"Merge k Sorted Lists","H","one head per list"],[378,"Kth Smallest Element in a Sorted Matrix","M","rows as lists, pop k−1"],[373,"Find K Pairs with Smallest Sums","M","(i, 0) seeds, advance j"],[632,"Smallest Range Covering Elements from K Lists","H","track the current max too"]]},

{id:"two-heaps",s:6,c:"Heap",n:"Two heaps (running median)",g:"Max-heap of the low half, min-heap of the high half",pri:"Core",
use:["Median of a stream","Sliding window median","Splitting into ‘affordable now’ vs ‘best value’ (IPO)"],
not:"Static data: sort once, or quickselect the middle.",
idea:"Keep the smaller half in a max-heap (lo) and the larger half in a min-heap (hi). Their tops sit on either side of the middle. Every insert goes through lo and then moves lo’s max to hi, which keeps the ordering; then rebalance so lo has the same size or one more.",
inv:"max(lo) ≤ min(hi), and size(lo) − size(hi) ∈ {0, 1}.",
ps:R`addNum(x):
    lo.push(x)
    hi.push(lo.pop())                  // largest of the low half moves up
    if hi.size > lo.size: lo.push(hi.pop())
findMedian():
    if lo.size > hi.size: return lo.top
    return (lo.top + hi.top) / 2`,
java:R`class MedianFinder {
    private final PriorityQueue<Integer> lo = new PriorityQueue<>(Collections.reverseOrder()); // max-heap
    private final PriorityQueue<Integer> hi = new PriorityQueue<>();                          // min-heap

    void addNum(int x) {
        lo.offer(x);
        hi.offer(lo.poll());                 // keeps max(lo) <= min(hi)
        if (hi.size() > lo.size()) lo.offer(hi.poll());
    }

    double findMedian() {
        if (lo.size() > hi.size()) return lo.peek();
        return ((long) lo.peek() + hi.peek()) / 2.0;   // long: avoid overflow
    }
}`,
tc:"O(log n) add · O(1) median",sc:"O(n)",
why:"Each add does a constant number of heap operations (≤ 3 pushes and pops), each O(log n). The median is read from the tops.",
traps:["Pushing straight to one heap by size alone breaks the ordering between the halves.","Integer overflow when averaging two large ints.","Sliding window median: removal from a PriorityQueue is O(k); use lazy deletion or two TreeMaps."],
lc:[[295,"Find Median from Data Stream","H","the template"],[480,"Sliding Window Median","H","plus removals"],[502,"IPO","H","capital min-heap + profit max-heap"]]},

{id:"heap-schedule",s:6,c:"Heap",n:"Heap scheduling",g:"Sort by start, heap of end times or ready tasks",pri:"High",
use:["Minimum meeting rooms or servers","Task scheduling with cooldowns, a CPU with a ready queue","Reorganize so equal items aren’t adjacent"],
not:"You only need the peak overlap count: the sweep line is simpler.",
idea:"Process items in start order. A min-heap of end times tells you when the earliest resource frees up. If it is free by the next start, reuse it (pop); otherwise allocate a new one. The heap size is the number of resources in use. For ‘most frequent first’ problems, use a max-heap by remaining count.",
inv:"The heap holds the end times of meetings currently occupying a room.",
ps:R`sort intervals by start
heap = min-heap of end times
for (start, end) in intervals:
    if heap not empty and heap.top <= start: heap.pop()   // reuse that room
    heap.push(end)
return heap.size                                          // rooms needed`,
java:R`int minMeetingRooms(int[][] iv) {
    Arrays.sort(iv, (a, b) -> Integer.compare(a[0], b[0]));
    PriorityQueue<Integer> ends = new PriorityQueue<>();
    for (int[] m : iv) {
        if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();   // freed in time
        ends.offer(m[1]);
    }
    return ends.size();
}

int leastInterval(char[] tasks, int n) {            // Task Scheduler: counting argument
    int[] cnt = new int[26];
    for (char t : tasks) cnt[t - 'A']++;
    int maxF = 0, numMax = 0;
    for (int c : cnt) {
        if (c > maxF) { maxF = c; numMax = 1; }
        else if (c == maxF) numMax++;
    }
    int framed = (maxF - 1) * (n + 1) + numMax;     // frames of the most frequent task
    return Math.max(tasks.length, framed);          // enough variety -> no idle at all
}

String reorganizeString(String s) {
    int[] cnt = new int[26];
    for (char c : s.toCharArray()) cnt[c - 'a']++;
    PriorityQueue<Integer> pq = new PriorityQueue<>((a, b) -> cnt[b] - cnt[a]); // counts <= 500
    for (int i = 0; i < 26; i++) if (cnt[i] > 0) pq.offer(i);
    StringBuilder sb = new StringBuilder();
    while (pq.size() >= 2) {
        int a = pq.poll(), b = pq.poll();            // two most frequent, different letters
        sb.append((char) ('a' + a)).append((char) ('a' + b));
        if (--cnt[a] > 0) pq.offer(a);
        if (--cnt[b] > 0) pq.offer(b);
    }
    if (!pq.isEmpty()) {
        int a = pq.poll();
        if (cnt[a] > 1) return "";
        sb.append((char) ('a' + a));
    }
    return sb.toString();
}`,
tc:"O(n log n)",sc:"O(n)",
why:"Sorting is O(n log n); each interval does at most one push and one pop on a heap of size ≤ n. Task scheduler’s formula is O(n) after counting.",
traps:["Touching ends: an end time equal to a start usually frees the room (≤). Confirm with the interviewer.","Popping all finished meetings instead of one is fine, but one pop per start is enough for the count.","reorganizeString: the comparator reads counts that change, so always poll before updating, then re-offer."],
lc:[[253,"Meeting Rooms II","M","min-heap of end times"],[621,"Task Scheduler","M","frames of the most frequent"],[767,"Reorganize String","M","two most frequent each round"],[1834,"Single-Threaded CPU","M","sorted arrivals + ready heap"],[2402,"Meeting Rooms III","H","free rooms heap + busy heap"]]},

{id:"int-merge",s:6,c:"Intervals",n:"Merge intervals",g:"Sort by start; extend the last interval or start a new one",pri:"Core",
use:["Merge overlapping ranges","Total covered length, free time between meetings","Intersections of two sorted interval lists"],
not:"You need the maximum number overlapping at once: sweep line or heap.",
idea:"After sorting by start, an interval can only overlap the most recent merged interval, not any earlier one, because that one ended even sooner. So compare with the last merged interval: overlap extends its end; otherwise append.",
inv:"`merged` is sorted, non-overlapping, and covers exactly the intervals processed so far.",
ps:R`sort by start
merged = []
for [s, e] in intervals:
    if merged empty or s > merged.last.end:     // gap: new interval
        merged.append([s, e])
    else:
        merged.last.end = max(merged.last.end, e) // overlap: extend`,
java:R`int[][] merge(int[][] iv) {
    Arrays.sort(iv, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] cur : iv) {
        if (out.isEmpty() || cur[0] > out.get(out.size() - 1)[1]) out.add(cur);  // ADAPT: >= if touching ≠ overlap
        else out.get(out.size() - 1)[1] = Math.max(out.get(out.size() - 1)[1], cur[1]);
    }
    return out.toArray(new int[0][]);
}

int[][] intervalIntersection(int[][] A, int[][] B) {     // two sorted lists: two pointers
    List<int[]> out = new ArrayList<>();
    int i = 0, j = 0;
    while (i < A.length && j < B.length) {
        int lo = Math.max(A[i][0], B[j][0]), hi = Math.min(A[i][1], B[j][1]);
        if (lo <= hi) out.add(new int[]{lo, hi});
        if (A[i][1] < B[j][1]) i++; else j++;              // drop the one that ends first
    }
    return out.toArray(new int[0][]);
}`,
tc:"O(n log n)",sc:"O(n)",
why:"Sorting dominates; the merge pass is O(n). The output can hold n intervals. Intersection of two sorted lists is O(m + n).",
traps:["Using max(end) is essential: [1,10] then [2,3] must stay [1,10].","Is [1,2] + [2,3] one interval? Clarify touching endpoints.","Mutating input rows while merging: fine in LC, mention it in a design context."],
lc:[[56,"Merge Intervals","M","the template"],[252,"Meeting Rooms","E","any overlap after sorting"],[986,"Interval List Intersections","M","two pointers"],[759,"Employee Free Time","H","merge all, then gaps"]]},

{id:"int-insert",s:6,c:"Intervals",n:"Insert interval",g:"Three phases: before, overlapping (absorb), after",pri:"High",
use:["Add one interval to a sorted, non-overlapping list","Remove or cut out an interval"],
not:"The input isn’t sorted: merge everything instead.",
idea:"The list is already sorted and disjoint, so the new interval touches one contiguous block. Copy intervals that end before it; absorb every interval that overlaps by stretching the new one; copy the rest.",
inv:"Phase 2 keeps `cur` as the union of the new interval and everything absorbed so far.",
ps:R`i = 0; out = []
while i < n and iv[i].end < new.start: out.add(iv[i]); i += 1   // before
while i < n and iv[i].start <= new.end:                         // overlap
    new.start = min(new.start, iv[i].start)
    new.end   = max(new.end, iv[i].end)
    i += 1
out.add(new)
while i < n: out.add(iv[i]); i += 1                             // after`,
java:R`int[][] insert(int[][] iv, int[] add) {
    List<int[]> out = new ArrayList<>();
    int i = 0, n = iv.length;
    int s = add[0], e = add[1];
    while (i < n && iv[i][1] < s) out.add(iv[i++]);
    while (i < n && iv[i][0] <= e) {
        s = Math.min(s, iv[i][0]);
        e = Math.max(e, iv[i][1]);
        i++;
    }
    out.add(new int[]{s, e});
    while (i < n) out.add(iv[i++]);
    return out.toArray(new int[0][]);
}`,
tc:"O(n)",sc:"O(n)",
why:"Each existing interval is copied or absorbed once. No sort is needed because the input is already sorted.",
traps:["Strict versus non-strict comparisons decide whether touching intervals merge.","Binary search can find the overlap block in O(log n), but copying the output is still O(n)."],
lc:[[57,"Insert Interval","M","three phases"],[1272,"Remove Interval","M","keep the parts outside"],[352,"Data Stream as Disjoint Intervals","H","TreeMap floor/ceiling"]]},

{id:"sweep",s:6,c:"Intervals",n:"Sweep line (events)",g:"Turn intervals into +1/−1 events, sort, keep a running count",pri:"Core",
use:["Maximum overlap at any moment: rooms, platforms, flowers blooming","Capacity checks over time","Skyline-style problems: heights change at event points"],
not:"You need to know WHICH rooms are used: heap scheduling.",
idea:"Only start and end points change the overlap count. Replace each interval with a +1 event at its start and a −1 at its end, sort the events, and sweep. The running sum is the number of active intervals; its maximum is the answer. Two sorted arrays of starts and ends do the same with two pointers.",
inv:"After processing all events with time ≤ t, `cur` = number of intervals active at t.",
ps:R`events = [(start, +1), (end, -1) for each interval]
sort by time; on ties, put -1 first if ends are exclusive
cur = 0, best = 0
for (t, d) in events:
    cur += d
    best = max(best, cur)`,
java:R`int minPlatforms(int[] arr, int[] dep) {      // also Meeting Rooms II
    Arrays.sort(arr);
    Arrays.sort(dep);
    int i = 0, j = 0, cur = 0, best = 0;
    while (i < arr.length) {
        if (arr[i] < dep[j]) { cur++; i++; }   // ADAPT: <= if a train leaving at t blocks arrival at t
        else { cur--; j++; }
        best = Math.max(best, cur);
    }
    return best;
}

class MyCalendarThree {                       // ordered map of deltas
    private final TreeMap<Integer, Integer> delta = new TreeMap<>();
    int book(int start, int end) {
        delta.merge(start, 1, Integer::sum);
        delta.merge(end, -1, Integer::sum);
        int cur = 0, best = 0;
        for (int d : delta.values()) best = Math.max(best, cur += d);
        return best;
    }
}`,
tc:"O(n log n)",sc:"O(n)",
why:"Sorting 2n events dominates; the sweep is linear. MyCalendarThree re-sweeps the map per booking: O(n) per call, O(n²) total, acceptable at n = 400 (a segment tree gives O(log n)).",
traps:["Tie handling decides whether touching intervals count as overlapping.","Running the sweep over raw time instead of events can be huge (10⁹ time units).","Skyline needs a max-heap or TreeMap of active heights, not just a count."],
lc:[[253,"Meeting Rooms II","M","peak active count"],[1094,"Car Pooling","M","weighted events"],[2251,"Number of Flowers in Full Bloom","H","starts ≤ t minus ends < t (binary search)"],[732,"My Calendar III","H","TreeMap deltas"],[218,"The Skyline Problem","H","events + max-heap of heights"]]},

/* ================= STAGE 7 — GRAPHS ================= */
{id:"g-dfs",s:7,c:"Graph",n:"Graph DFS & connected components",g:"Adjacency list + visited set; one DFS per component",pri:"Core",
use:["Count components, provinces or friend groups","Reachability: can I get from A to B?","Clone or explore a graph, collect a component"],
not:"Shortest path in edges: BFS. Repeated connectivity queries while edges are added: union-find.",
idea:"Build an adjacency list. Start a DFS from every unvisited node; each start discovers one whole component, so the number of starts is the component count. Mark a node visited the moment you reach it, or cycles make the search revisit nodes forever.",
inv:"A node is marked visited exactly once; when dfs(u) returns, everything reachable from u is visited.",
ps:R`build adj from edges (both directions if undirected)
visited = set()
components = 0
for v in 0 .. n-1:
    if v not in visited:
        components += 1
        dfs(v)
dfs(u):
    visited.add(u)
    for w in adj[u]:
        if w not in visited: dfs(w)`,
java:R`int countComponents(int n, int[][] edges) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
    boolean[] seen = new boolean[n];
    int comps = 0;
    for (int v = 0; v < n; v++) {
        if (seen[v]) continue;
        comps++;
        Deque<Integer> st = new ArrayDeque<>();       // iterative: no stack overflow
        st.push(v);
        seen[v] = true;
        while (!st.isEmpty()) {
            int u = st.pop();
            for (int w : adj.get(u)) {
                if (!seen[w]) { seen[w] = true; st.push(w); }   // mark when pushed
            }
        }
    }
    return comps;
}`,
tc:"O(V + E)",sc:"O(V + E)",
why:"Each vertex is pushed and popped once, and each adjacency list is scanned once: Σ deg(v) = 2E for undirected graphs. The adjacency list itself stores V lists and 2E entries.",
traps:["Undirected edges must be added in both directions.","Marking visited when popping (not pushing) lets a node enter the stack many times.","Recursive DFS on 10⁵ nodes in a line can overflow Java’s stack.","Undirected cycle detection: skip the edge back to the parent."],
lc:[[547,"Number of Provinces","M","adjacency matrix DFS"],[323,"Number of Connected Components in an Undirected Graph","M","count DFS starts"],[841,"Keys and Rooms","M","reach everything from room 0"],[133,"Clone Graph","M","DFS + old → new map"],[1971,"Find if Path Exists in Graph","E","reachability"]]},

{id:"g-bfs",s:7,c:"Graph",n:"BFS shortest path (unweighted)",g:"Explore in rings; the first arrival is the shortest",pri:"Core",
use:["Fewest moves, steps, mutations or transformations","Every edge has the same cost","State-space search: locks, word ladder, puzzles"],
not:"Edges have different weights: Dijkstra (or 0-1 BFS for weights 0 and 1).",
idea:"BFS visits nodes in increasing order of distance: everything at distance d is dequeued before anything at d+1. So the first time a node is discovered, that is via a shortest path. Mark it visited at enqueue time so no node is queued twice.",
inv:"The queue holds nodes at distance d followed by nodes at distance d+1, never more than two consecutive distances.",
ps:R`dist[src] = 0; queue = [src]; visited = {src}
while queue not empty:
    u = queue.poll()
    if u == target: return dist[u]
    for v in neighbors(u):
        if v not in visited:
            visited.add(v)               // mark on ENQUEUE
            dist[v] = dist[u] + 1
            queue.offer(v)
return -1`,
java:R`int ladderLength(String begin, String end, List<String> words) {
    Set<String> dict = new HashSet<>(words);
    if (!dict.contains(end)) return 0;
    Queue<String> q = new ArrayDeque<>();
    q.offer(begin);
    dict.remove(begin);                              // dict doubles as "unvisited"
    for (int steps = 1; !q.isEmpty(); steps++) {
        for (int size = q.size(); size > 0; size--) {
            char[] w = q.poll().toCharArray();
            for (int i = 0; i < w.length; i++) {
                char orig = w[i];
                for (char c = 'a'; c <= 'z'; c++) {   // ADAPT: neighbor generation
                    if (c == orig) continue;
                    w[i] = c;
                    String nxt = new String(w);
                    if (nxt.equals(end)) return steps + 1;
                    if (dict.remove(nxt)) q.offer(nxt);   // remove = mark visited
                }
                w[i] = orig;
            }
        }
    }
    return 0;
}`,
tc:"O(V + E) · word ladder O(N·L·26)",sc:"O(V)",
why:"Each node is enqueued once and each edge examined once. In word ladder the graph is implicit: N words × L positions × 26 letters generate neighbours, each costing O(L) to build a string, O(N·L²·26) strictly.",
traps:["Marking visited on dequeue lets the same node be queued many times (exponential blow-up in grids).","Counting levels: freeze q.size() per round, or store distance per node.","Bidirectional BFS cuts the explored area dramatically when both ends are known."],
lc:[[127,"Word Ladder","H","implicit neighbours"],[1091,"Shortest Path in Binary Matrix","M","8-direction grid BFS"],[752,"Open the Lock","M","state = 4-digit string"],[433,"Minimum Genetic Mutation","M","word ladder with 4 letters"]]},

{id:"g-grid",s:7,c:"Graph",n:"Grid traversal (islands)",g:"Cells are nodes, 4 directions are edges; flood fill",pri:"Core",
use:["Count islands or regions, measure their area","Flood fill, surrounded regions, border-connected regions","Any 2D board with connectivity"],
not:"Shortest distance on the grid: BFS (single or multi-source).",
idea:"Treat each cell as a node with up to four neighbours. Every time you find an unvisited land cell, flood-fill its island, marking cells visited (often by overwriting them), and count one island. For ‘regions touching the border’, flood from the border first and keep what wasn’t reached.",
inv:"Every land cell is flooded exactly once.",
ps:R`dirs = [(1,0), (-1,0), (0,1), (0,-1)]
count = 0
for each cell (r, c):
    if grid[r][c] == LAND:
        count += 1
        flood(r, c)
flood(r, c):
    if out of bounds or grid[r][c] != LAND: return
    grid[r][c] = VISITED
    for (dr, dc) in dirs: flood(r + dr, c + dc)`,
java:R`int[][] DIRS = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

int numIslands(char[][] g) {
    int count = 0;
    for (int r = 0; r < g.length; r++)
        for (int c = 0; c < g[0].length; c++)
            if (g[r][c] == '1') { count++; flood(g, r, c); }
    return count;
}

void flood(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';                                     // mark before recursing
    for (int[] d : DIRS) flood(g, r + d[0], c + d[1]);
}

int maxAreaOfIsland(int[][] g) {                       // iterative BFS variant
    int best = 0, R = g.length, C = g[0].length;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] != 1) continue;
            int area = 0;
            Deque<int[]> q = new ArrayDeque<>();
            q.offer(new int[]{r, c});
            g[r][c] = 0;
            while (!q.isEmpty()) {
                int[] p = q.poll();
                area++;
                for (int[] d : DIRS) {
                    int nr = p[0] + d[0], nc = p[1] + d[1];
                    if (nr >= 0 && nc >= 0 && nr < R && nc < C && g[nr][nc] == 1) {
                        g[nr][nc] = 0;
                        q.offer(new int[]{nr, nc});
                    }
                }
            }
            best = Math.max(best, area);
        }
    return best;
}`,
tc:"O(m·n)",sc:"O(m·n) worst-case recursion / queue",
why:"Each cell is marked once and checks four neighbours: O(4mn). A grid that is all land can make recursion depth m·n, which is why the iterative version matters for large grids.",
traps:["Mutating the input: ask, or keep a separate visited array.","Bounds check must come before reading g[r][c].","Recursion depth on a 1000×1000 all-land grid overflows the stack."],
lc:[[200,"Number of Islands","M","count flood fills"],[695,"Max Area of Island","M","size of each fill"],[130,"Surrounded Regions","M","flood from the border first"],[417,"Pacific Atlantic Water Flow","M","reverse flow from both oceans"],[1905,"Count Sub Islands","M","fill grid2 islands, check grid1"]]},

{id:"g-multisource",s:7,c:"Graph",n:"Multi-source BFS",g:"Seed the queue with every source at distance 0",pri:"Core",
use:["Distance from each cell to the NEAREST source (gate, zero, rotten orange)","Simultaneous spreading over time","Minimum minutes until everything is infected or filled"],
not:"Distances from one specific source to all targets: ordinary BFS.",
idea:"Pretend there is a virtual super-source connected to every real source with an edge of 0. Putting all real sources in the queue at distance 0 is exactly that. BFS then expands all fronts together, and each cell’s first visit gives its distance to the nearest source.",
inv:"When a cell is dequeued, its distance equals the distance to its nearest source.",
ps:R`queue = all sources; dist[source] = 0; others = unvisited
while queue not empty:
    (r, c) = queue.poll()
    for each neighbor (nr, nc):
        if unvisited:
            dist[nr][nc] = dist[r][c] + 1
            queue.offer((nr, nc))`,
java:R`int orangesRotting(int[][] g) {
    int R = g.length, C = g[0].length, fresh = 0, minutes = 0;
    Deque<int[]> q = new ArrayDeque<>();
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (g[r][c] == 2) q.offer(new int[]{r, c});   // every source at time 0
            else if (g[r][c] == 1) fresh++;
        }
    int[][] dirs = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
    while (!q.isEmpty() && fresh > 0) {
        for (int size = q.size(); size > 0; size--) {     // one minute per level
            int[] p = q.poll();
            for (int[] d : dirs) {
                int nr = p[0] + d[0], nc = p[1] + d[1];
                if (nr < 0 || nc < 0 || nr >= R || nc >= C || g[nr][nc] != 1) continue;
                g[nr][nc] = 2;
                fresh--;
                q.offer(new int[]{nr, nc});
            }
        }
        minutes++;
    }
    return fresh == 0 ? minutes : -1;
}`,
tc:"O(m·n)",sc:"O(m·n)",
why:"Every cell enters the queue at most once and checks four neighbours. Running a separate BFS from each source would be O(k·m·n).",
traps:["Running one BFS per source: correct, but O(k·mn).","Counting a final minute after the last orange rots: stop when fresh reaches 0.","Return −1 when some cell is unreachable."],
lc:[[994,"Rotting Oranges","M","level = minute"],[542,"01 Matrix","M","all zeros as sources"],[286,"Walls and Gates","M","all gates as sources"],[1765,"Map of Highest Peak","M","water cells as sources"],[934,"Shortest Bridge","M","flood one island, BFS from all of it"]]},

{id:"g-topo-kahn",s:7,c:"Graph",n:"Topological sort (Kahn’s BFS)",g:"Repeatedly take nodes with no remaining prerequisites",pri:"Core",
use:["Ordering with prerequisites or dependencies (courses, builds, tasks)","Detect whether a directed graph has a cycle","Peel a graph layer by layer: leaves first, semesters, minimum height trees"],
not:"The graph is undirected and you need connectivity: DFS or union-find.",
idea:"A node with in-degree 0 has no unmet prerequisites, so it can go next. Remove it and decrement its neighbours’ in-degrees; any that reach 0 become available. If some nodes are never processed, they sit on a cycle. Processing round by round (freeze the queue size) gives layers: semesters, or leaves peeled from the outside in.",
inv:"Every node in the queue has all of its prerequisites already in the output.",
ps:R`indeg[v] = number of incoming edges
queue = all v with indeg[v] == 0
order = []
while queue not empty:
    u = queue.poll(); order.append(u)
    for v in adj[u]:
        indeg[v] -= 1
        if indeg[v] == 0: queue.offer(v)
if len(order) < n: CYCLE (no valid order)
return order`,
java:R`int[] findOrder(int n, int[][] prereq) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    int[] indeg = new int[n];
    for (int[] p : prereq) { adj.get(p[1]).add(p[0]); indeg[p[0]]++; }   // p[1] -> p[0]
    Deque<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    int[] order = new int[n];
    int k = 0;
    while (!q.isEmpty()) {
        int u = q.poll();
        order[k++] = u;
        for (int v : adj.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return k == n ? order : new int[0];                // k < n -> cycle
}

List<Integer> findMinHeightTrees(int n, int[][] edges) {   // undirected leaf peeling
    if (n == 1) return List.of(0);
    List<Set<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new HashSet<>());
    for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
    List<Integer> leaves = new ArrayList<>();
    for (int i = 0; i < n; i++) if (adj.get(i).size() == 1) leaves.add(i);
    int remaining = n;
    while (remaining > 2) {                            // peel one layer per round
        remaining -= leaves.size();
        List<Integer> next = new ArrayList<>();
        for (int leaf : leaves) {
            int nb = adj.get(leaf).iterator().next();
            adj.get(nb).remove(leaf);
            if (adj.get(nb).size() == 1) next.add(nb);
        }
        leaves = next;
    }
    return leaves;
}`,
tc:"O(V + E)",sc:"O(V + E)",
why:"Every node is enqueued once and every edge decrements one in-degree once. Leaf peeling removes each edge once.",
traps:["Edge direction: [a, b] in Course Schedule means b → a (take b first).","AND vs OR: in-degree counting means a node needs ALL its prerequisites. If ANY single parent unlocks a node, don’t count in-degree; enqueue it on first discovery (plain BFS).","Return an empty result on a cycle, not a partial order.","Alien Dictionary: a longer word before its own prefix is invalid input."],
lc:[[207,"Course Schedule","M","processed count == n"],[210,"Course Schedule II","M","return the order"],[310,"Minimum Height Trees","M","peel leaves layer by layer"],[366,"Find Leaves of Binary Tree","M","layer = height from bottom"],[1136,"Parallel Courses","M","number of BFS layers"],[269,"Alien Dictionary","H","edges from adjacent word pairs"]]},

{id:"g-topo-dfs",s:7,c:"Graph",n:"DFS cycle detection (3 colours)",g:"White / gray / black: a gray neighbour means a back edge",pri:"High",
use:["Detect a cycle in a directed graph","Topological order as reverse postorder","Find nodes that can’t reach a cycle (eventual safe states)"],
not:"Undirected graphs: track the parent instead, or use union-find.",
idea:"Colour nodes: 0 = unvisited, 1 = on the current DFS path, 2 = finished. Reaching a node that is still 1 means an edge back into the current path: a cycle. Reaching a 2 is harmless; it was fully explored with no cycle. Appending nodes when they finish and reversing gives a topological order.",
inv:"State-1 nodes are exactly the nodes on the current recursion path.",
ps:R`state = [0] * n
dfs(u):
    state[u] = 1                     // on the path
    for v in adj[u]:
        if state[v] == 1: return CYCLE
        if state[v] == 0 and dfs(v) == CYCLE: return CYCLE
    state[u] = 2                     // done
    postorder.append(u)
for u in 0 .. n-1: if state[u] == 0: dfs(u)
topo order = reverse(postorder)`,
java:R`int[] state;
List<List<Integer>> g;

boolean canFinish(int n, int[][] prereq) {
    g = new ArrayList<>();
    for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    for (int[] p : prereq) g.get(p[1]).add(p[0]);
    state = new int[n];
    for (int u = 0; u < n; u++) if (state[u] == 0 && hasCycle(u)) return false;
    return true;
}

boolean hasCycle(int u) {
    state[u] = 1;
    for (int v : g.get(u)) {
        if (state[v] == 1) return true;                  // back edge
        if (state[v] == 0 && hasCycle(v)) return true;
    }
    state[u] = 2;
    return false;
}

List<Integer> eventualSafeNodes(int[][] graph) {         // safe = can't reach a cycle
    int n = graph.length;
    int[] color = new int[n];
    List<Integer> safe = new ArrayList<>();
    for (int i = 0; i < n; i++) if (isSafe(graph, i, color)) safe.add(i);
    return safe;
}

boolean isSafe(int[][] graph, int u, int[] color) {
    if (color[u] != 0) return color[u] == 2;
    color[u] = 1;
    for (int v : graph[u]) if (!isSafe(graph, v, color)) return false;   // stays 1 = unsafe
    color[u] = 2;
    return true;
}`,
tc:"O(V + E)",sc:"O(V) recursion + states",
why:"Each node becomes 1 and then 2 once; each edge is examined once from its source.",
traps:["A single boolean visited[] can’t tell ‘on my path’ (cycle) from ‘finished earlier’ (fine).","Undirected graphs need parent tracking, or every edge looks like a cycle.","Recursion depth on long chains: Kahn’s BFS avoids it."],
lc:[[207,"Course Schedule","M","gray neighbour = cycle"],[802,"Find Eventual Safe States","M","nodes left gray are unsafe"],[2360,"Longest Cycle in a Graph","H","out-degree ≤ 1, timestamps"],[684,"Redundant Connection","M","undirected → union-find instead"]]},

{id:"uf",s:7,c:"Graph",n:"Union-Find (DSU)",g:"Near-O(1) merge and same-group checks",pri:"Core",
use:["Dynamic connectivity as edges arrive","Count components; detect the edge that closes a cycle in an undirected graph","Group equivalent items (accounts, equations, similar strings)","Kruskal’s MST"],
not:"You need actual paths or distances, or edges get deleted.",
idea:"Each group is a tree identified by its root. find() climbs to the root and compresses the path so later climbs are short. union() attaches the smaller tree under the larger root. Together these make each operation effectively constant: amortized α(n), the inverse Ackermann function, ≤ 4 for any realistic n.",
inv:"Two items are in the same group exactly when find() returns the same root.",
ps:R`parent[i] = i, size[i] = 1
find(x):
    while parent[x] != x:
        parent[x] = parent[parent[x]]   // path halving
        x = parent[x]
    return x
union(a, b):
    ra = find(a), rb = find(b)
    if ra == rb: return false           // already connected -> this edge makes a cycle
    attach smaller root under larger; update size
    components -= 1
    return true`,
java:R`class DSU {
    private final int[] parent, size;
    int components;

    DSU(int n) {
        parent = new int[n];
        size = new int[n];
        components = n;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }

    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];   // path halving
            x = parent[x];
        }
        return x;
    }

    boolean union(int a, int b) {
        int ra = find(a), rb = find(b);
        if (ra == rb) return false;
        if (size[ra] < size[rb]) { int t = ra; ra = rb; rb = t; }
        parent[rb] = ra;                     // smaller under larger
        size[ra] += size[rb];
        components--;
        return true;
    }
}

int[] findRedundantConnection(int[][] edges) {
    DSU dsu = new DSU(edges.length + 1);     // nodes are 1..n
    for (int[] e : edges) if (!dsu.union(e[0], e[1])) return e;
    return new int[0];
}`,
tc:"O(α(n)) amortized per operation",sc:"O(n)",
why:"With union by size alone, trees have height O(log n). Adding path compression brings the amortized cost to α(n), which grows so slowly it is below 5 for any input that fits in memory. m operations cost O(m·α(n)).",
traps:["Comparing parent[a] == parent[b] instead of find(a) == find(b).","Union without find: you must link ROOTS, not the nodes themselves.","1-indexed node labels need size n + 1.","Accounts Merge: union by email, then group emails by root."],
lc:[[684,"Redundant Connection","M","first failed union"],[547,"Number of Provinces","M","components counter"],[721,"Accounts Merge","M","union emails, group by root"],[990,"Satisfiability of Equality Equations","M","union ==, check !="],[1584,"Min Cost to Connect All Points","M","Kruskal"]]},

{id:"dijkstra",s:7,c:"Graph",n:"Dijkstra’s algorithm",g:"Min-heap by distance; skip stale entries",pri:"Core",
use:["Shortest path with non-negative weights","Minimise time, cost or effort along a path","‘Minimise the maximum edge on a path’ (change the relaxation rule)"],
not:"Negative edge weights (Bellman-Ford), all weights equal (BFS), or a limit on the number of edges (Bellman-Ford with k rounds or state BFS).",
idea:"Always expand the unsettled node with the smallest known distance. With non-negative weights no later path can make it cheaper, so its distance is final when it is popped. Java’s PriorityQueue has no decrease-key, so push a new entry on every improvement and skip entries that are out of date when they come off the heap.",
inv:"When a node is popped with d == dist[node], dist[node] is its true shortest distance.",
ps:R`dist = [inf] * n; dist[src] = 0
heap = [(0, src)]
while heap not empty:
    (d, u) = heap.pop()
    if d > dist[u]: continue             // stale entry
    for (v, w) in adj[u]:
        if dist[u] + w < dist[v]:
            dist[v] = dist[u] + w
            heap.push((dist[v], v))`,
java:R`int networkDelayTime(int[][] times, int n, int k) {
    List<List<int[]>> adj = new ArrayList<>();
    for (int i = 0; i <= n; i++) adj.add(new ArrayList<>());
    for (int[] t : times) adj.get(t[0]).add(new int[]{t[1], t[2]});
    int[] dist = new int[n + 1];
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[k] = 0;
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[0], b[0]));
    pq.offer(new int[]{0, k});
    while (!pq.isEmpty()) {
        int[] top = pq.poll();
        int d = top[0], u = top[1];
        if (d > dist[u]) continue;                       // stale
        for (int[] e : adj.get(u)) {
            int v = e[0], nd = d + e[1];                 // ADAPT: max(d, w) for min-max paths
            if (nd < dist[v]) { dist[v] = nd; pq.offer(new int[]{nd, v}); }
        }
    }
    int best = 0;
    for (int i = 1; i <= n; i++) {
        if (dist[i] == Integer.MAX_VALUE) return -1;
        best = Math.max(best, dist[i]);
    }
    return best;
}`,
tc:"O((V + E) log V)",sc:"O(V + E)",
why:"Every relaxation pushes at most one heap entry, so the heap sees O(E) pushes and pops, each O(log E) = O(log V²) = O(log V). Plus O(V) to initialize.",
traps:["Negative weights break the ‘popped = final’ argument.","Adding the weight to MAX_VALUE overflows; check for infinity or use long.","Marking visited at push time (as in BFS) is wrong: a cheaper path may still arrive.","Min-max path (1631): the relaxed value is max(d, edgeCost), still with a min-heap."],
lc:[[743,"Network Delay Time","M","the template"],[1631,"Path With Minimum Effort","M","relax with max()"],[778,"Swim in Rising Water","H","min-max on a grid"],[1514,"Path with Maximum Probability","M","max-heap of products"],[1976,"Number of Ways to Arrive at Destination","M","count ties, long distances"]]},

{id:"bellman",s:7,c:"Graph",n:"Bellman-Ford (at most k edges)",g:"Relax every edge, round by round, from a snapshot",pri:"High",
use:["Shortest path with a limit on edges or stops","Negative edge weights, or detecting negative cycles","Small graphs where O(V·E) is fine"],
not:"Non-negative weights and no hop limit: Dijkstra is faster.",
idea:"After round i, dist holds the best cost using at most i edges. Each round relaxes every edge once. Relaxing from a copy of the previous round’s distances stops one round from chaining several edges, which is exactly what a ‘k stops’ limit needs. V−1 rounds always suffice; an improvement in round V proves a negative cycle.",
inv:"After round i (using the snapshot), dist[v] = cheapest cost from the source to v with at most i edges.",
ps:R`dist = [inf] * n; dist[src] = 0
repeat k + 1 times:                    // k stops = k+1 edges
    prev = copy(dist)
    for (u, v, w) in edges:
        if prev[u] != inf and prev[u] + w < dist[v]:
            dist[v] = prev[u] + w
return dist[dst] (or -1)`,
java:R`int findCheapestPrice(int n, int[][] flights, int src, int dst, int k) {
    int INF = Integer.MAX_VALUE;
    int[] dist = new int[n];
    Arrays.fill(dist, INF);
    dist[src] = 0;
    for (int round = 0; round <= k; round++) {
        int[] prev = dist.clone();                     // snapshot: one more edge per round
        for (int[] f : flights) {
            int u = f[0], v = f[1], w = f[2];
            if (prev[u] != INF && prev[u] + w < dist[v]) dist[v] = prev[u] + w;
        }
    }
    return dist[dst] == INF ? -1 : dist[dst];
}`,
tc:"O(k·E) · O(V·E) full",sc:"O(V)",
why:"Each round scans all E edges and there are k + 1 rounds (V − 1 for unrestricted shortest paths).",
traps:["Relaxing from `dist` instead of the snapshot lets one round use several edges, breaking the stop limit.","k stops means k + 1 edges.","Plain Dijkstra fails on 787: a cheaper path with too many stops can block a valid one."],
lc:[[787,"Cheapest Flights Within K Stops","M","k + 1 snapshot rounds"],[743,"Network Delay Time","M","works, slower than Dijkstra"],[1334,"Find the City With the Smallest Number of Neighbors at a Threshold Distance","M","all pairs → Floyd–Warshall"]]},

{id:"mst",s:7,c:"Graph",n:"Minimum spanning tree (Kruskal / Prim)",g:"Cheapest edges that connect everything without a cycle",pri:"High",
use:["Connect all points or cities at minimum total cost","Cluster by removing the most expensive MST edges"],
not:"Shortest path between two nodes: an MST does not minimise individual paths.",
idea:"Kruskal: sort edges by weight and add each one unless it joins two nodes already connected (checked with union-find). Prim: grow one tree, always adding the cheapest edge leaving it. Both rely on the cut property: the lightest edge crossing any cut is safe to take.",
inv:"The chosen edges always form a forest that is part of some minimum spanning tree.",
ps:R`// Kruskal
sort edges by weight
dsu = DSU(n); total = 0; used = 0
for (u, v, w) in edges:
    if dsu.union(u, v): total += w; used += 1
    if used == n - 1: break

// Prim, dense graph (complete graph of points)
best[v] = inf; best[0] = 0; inTree = {}
repeat n times:
    u = cheapest v not in tree
    add u; total += best[u]
    for v not in tree: best[v] = min(best[v], cost(u, v))`,
java:R`int minCostConnectPoints(int[][] p) {                 // Prim, O(n^2): best for complete graphs
    int n = p.length, total = 0;
    int[] best = new int[n];
    Arrays.fill(best, Integer.MAX_VALUE);
    best[0] = 0;
    boolean[] in = new boolean[n];
    for (int iter = 0; iter < n; iter++) {
        int u = -1;
        for (int v = 0; v < n; v++) if (!in[v] && (u == -1 || best[v] < best[u])) u = v;
        in[u] = true;
        total += best[u];
        for (int v = 0; v < n; v++) {
            if (in[v]) continue;
            int d = Math.abs(p[u][0] - p[v][0]) + Math.abs(p[u][1] - p[v][1]);
            if (d < best[v]) best[v] = d;
        }
    }
    return total;
}

int kruskal(int n, int[][] edges) {                    // edges: {u, v, w}
    Arrays.sort(edges, (a, b) -> Integer.compare(a[2], b[2]));
    int[] parent = new int[n];
    for (int i = 0; i < n; i++) parent[i] = i;
    int total = 0, used = 0;
    for (int[] e : edges) {
        int ra = root(parent, e[0]), rb = root(parent, e[1]);
        if (ra == rb) continue;                        // would close a cycle
        parent[ra] = rb;
        total += e[2];
        if (++used == n - 1) break;
    }
    return used == n - 1 ? total : -1;                 // -1: graph not connected
}

int root(int[] parent, int x) {
    while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
}`,
tc:"Kruskal O(E log E) · Prim O(V²) dense",sc:"O(V + E)",
why:"Kruskal is dominated by sorting E edges; the DSU work is near-linear. Array-based Prim does V rounds of an O(V) scan, which beats building all V² edges for a complete graph.",
traps:["Building all n² edges for Kruskal on 1000 points: half a million edges, fine but slower than Prim.","Checking connectivity: fewer than n − 1 edges used means no spanning tree exists.","Prim with a heap is O(E log V), better for sparse graphs."],
lc:[[1584,"Min Cost to Connect All Points","M","dense: array Prim"],[1135,"Connecting Cities With Minimum Cost","M","Kruskal, check connectivity"],[1168,"Optimize Water Distribution in a Village","H","virtual node 0 = wells"],[1489,"Find Critical and Pseudo-Critical Edges in Minimum Spanning Tree","H","rerun Kruskal per edge"]]},

{id:"bipartite",s:7,c:"Graph",n:"Bipartite check (2-colouring)",g:"Colour neighbours opposite; a same-colour edge fails",pri:"High",
use:["Split into two groups so no edge stays inside a group","‘Possible bipartition’, two teams of people who dislike each other","Detect odd-length cycles"],
not:"More than two groups: general colouring is NP-hard (only small cases or greedy heuristics).",
idea:"Colour any uncoloured node 0, then BFS: every neighbour must get the opposite colour. If an edge connects two nodes of the same colour, an odd cycle exists and no split is possible. Run it from every uncoloured node because the graph may be disconnected.",
inv:"Every edge whose endpoints are both coloured joins different colours (until a conflict is found).",
ps:R`color = [-1] * n
for s in 0 .. n-1:
    if color[s] != -1: continue
    color[s] = 0; queue = [s]
    while queue not empty:
        u = queue.poll()
        for v in adj[u]:
            if color[v] == -1: color[v] = 1 - color[u]; queue.offer(v)
            elif color[v] == color[u]: return false
return true`,
java:R`boolean isBipartite(int[][] graph) {
    int n = graph.length;
    int[] color = new int[n];
    Arrays.fill(color, -1);
    for (int s = 0; s < n; s++) {
        if (color[s] != -1) continue;               // every component
        color[s] = 0;
        Deque<Integer> q = new ArrayDeque<>();
        q.offer(s);
        while (!q.isEmpty()) {
            int u = q.poll();
            for (int v : graph[u]) {
                if (color[v] == -1) { color[v] = 1 - color[u]; q.offer(v); }
                else if (color[v] == color[u]) return false;
            }
        }
    }
    return true;
}`,
tc:"O(V + E)",sc:"O(V)",
why:"A standard BFS over every component: each node is coloured once and each edge checked from both ends.",
traps:["Only starting from node 0 misses other components.","Possible Bipartition gives 1-indexed edge lists: build the adjacency list first."],
lc:[[785,"Is Graph Bipartite?","M","BFS colouring"],[886,"Possible Bipartition","M","build graph from dislikes"]]}
);}
