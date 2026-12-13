{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 4 — LINKED LISTS, STACKS, QUEUES ================= */
{id:"ll-reverse",s:4,c:"Linked list",n:"Reverse a linked list",g:"prev / cur / next: flip one pointer per step",pri:"Core",
use:["Reverse all or part of a list","Compare a list with its mirror (palindrome)","Reorder list / twin sums: reverse the second half"],
not:"You only need to read the list backwards once: a stack or recursion may be simpler to explain.",
idea:"Walk the list once and point each node back at its predecessor. Save `next` before overwriting `cur.next`, otherwise the rest of the list is lost. When cur becomes null, prev is the new head.",
inv:"prev heads the reversed part (nodes already visited); cur heads the untouched remainder.",
ps:R`prev = null, cur = head
while cur != null:
    next = cur.next      // 1. save the rest
    cur.next = prev      // 2. flip the pointer
    prev = cur           // 3. advance prev
    cur = next           // 4. advance cur
return prev`,
java:R`ListNode reverseList(ListNode head) {
    ListNode prev = null, cur = head;
    while (cur != null) {
        ListNode next = cur.next;
        cur.next = prev;
        prev = cur;
        cur = next;
    }
    return prev;
}

ListNode reverseRecursive(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode newHead = reverseRecursive(head.next);   // rest reversed; head.next is its tail
    head.next.next = head;                             // hang head after that tail
    head.next = null;
    return newHead;
}`,
tc:"O(n)",sc:"O(1) iterative · O(n) recursive",
why:"Each node is visited once with four pointer assignments. The recursive version keeps one stack frame per node, so n frames.",
traps:["Overwriting cur.next before saving it drops the rest of the list.","Returning head instead of prev.","Recursive: forgetting `head.next = null` leaves a 2-cycle at the old head."],
lc:[[206,"Reverse Linked List","E","the template"],[234,"Palindrome Linked List","E","middle + reverse second half"],[143,"Reorder List","M","middle, reverse, weave"],[2130,"Maximum Twin Sum of a Linked List","M","reverse second half, pair up"]]},

{id:"ll-reverse-sub",s:4,c:"Linked list",n:"Reverse a sublist / k-group",g:"Dummy + head-insertion reverses any segment in place",pri:"Core",
use:["Reverse positions left..right","Reverse every k nodes, swap pairs","Rotate list"],
not:"The whole list is reversed: the plain template is shorter.",
idea:"Stop at `pre`, the node just before the segment. The first node of the segment (`cur`) will end up as its tail. Repeatedly take the node after cur and move it to the front of the segment, right after pre. A dummy node makes reversing from the head the same as anywhere else.",
inv:"After t moves, the first t+1 nodes of the segment are reversed and still sit between pre and the rest.",
ps:R`dummy.next = head; pre = dummy
repeat left-1 times: pre = pre.next     // node before the segment
cur = pre.next                           // becomes the segment's tail
repeat (right - left) times:
    move = cur.next
    cur.next = move.next                 // unlink move
    move.next = pre.next                 // insert move at the front
    pre.next = move
return dummy.next`,
java:R`ListNode reverseBetween(ListNode head, int left, int right) {
    ListNode dummy = new ListNode(0, head), pre = dummy;
    for (int i = 1; i < left; i++) pre = pre.next;
    ListNode cur = pre.next;
    for (int i = 0; i < right - left; i++) {
        ListNode move = cur.next;
        cur.next = move.next;
        move.next = pre.next;
        pre.next = move;
    }
    return dummy.next;
}

ListNode reverseKGroup(ListNode head, int k) {
    ListNode dummy = new ListNode(0, head), pre = dummy;
    while (true) {
        ListNode check = pre;
        for (int i = 0; i < k; i++) {               // are there k nodes left?
            check = check.next;
            if (check == null) return dummy.next;   // fewer than k: leave as is
        }
        ListNode cur = pre.next;
        for (int i = 0; i < k - 1; i++) {           // k-1 head insertions
            ListNode move = cur.next;
            cur.next = move.next;
            move.next = pre.next;
            pre.next = move;
        }
        pre = cur;                                  // old first node is the new group tail
    }
}`,
tc:"O(n)",sc:"O(1)",
why:"Each node is moved at most once. In k-group, the look-ahead check visits each node once more, so the total is O(2n) = O(n).",
traps:["Without a dummy, left = 1 needs special-case code.","Off-by-one: the segment has right − left + 1 nodes but needs only right − left moves.","k-group: after reversing, the next `pre` is the original first node of the group (now its tail)."],
lc:[[92,"Reverse Linked List II","M","head insertion between left and right"],[25,"Reverse Nodes in k-Group","H","check k ahead, k−1 insertions"],[24,"Swap Nodes in Pairs","M","k-group with k = 2"],[61,"Rotate List","M","close the ring, cut at n − k"]]},

{id:"ll-fast-slow",s:4,c:"Linked list",n:"Fast & slow pointers",g:"Speed 1 vs speed 2: middle node and cycle test",pri:"Core",
use:["Middle of a list in one pass","Does a cycle exist? (list or any next-state function)","Split a list in half for merge sort or palindrome checks"],
not:"You need the cycle’s start: continue with Floyd phase 2.",
idea:"Fast moves two steps for every one step of slow. When fast reaches the end, slow has covered half the distance: the middle. If there is a cycle, fast enters it and gains one node per step on slow, so it must land on slow; it can’t jump over it.",
inv:"After t steps, slow is at node t and fast at node 2t.",
ps:R`slow = head, fast = head
while fast != null and fast.next != null:
    slow = slow.next
    fast = fast.next.next
    if slow == fast: return CYCLE        // cycle version
return slow                              // middle (2nd middle if even length)`,
java:R`ListNode middleNode(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {   // fast = head.next gives the FIRST middle
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}

boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;            // compare references, not values
    }
    return false;
}

boolean isHappy(int n) {                          // same idea on next(x) = sum of squared digits
    int slow = n, fast = next(n);
    while (fast != 1 && slow != fast) {
        slow = next(slow);
        fast = next(next(fast));
    }
    return fast == 1;
}

int next(int x) { int s = 0; while (x > 0) { int d = x % 10; s += d * d; x /= 10; } return s; }`,
tc:"O(n)",sc:"O(1)",
why:"Without a cycle, fast reaches null after n/2 steps. With a cycle of length L, once both are inside, the gap closes by one per step, so they meet within L more steps. Total O(n).",
traps:["Checking only `fast.next != null` throws NullPointerException when fast itself is null.","Comparing node values instead of references gives false positives.","Which middle? Start fast at head for the second middle, at head.next for the first."],
lc:[[876,"Middle of the Linked List","E","fast reaches end"],[141,"Linked List Cycle","E","pointers meet"],[202,"Happy Number","E","cycle in a number sequence"],[2095,"Delete the Middle Node of a Linked List","M","stop one before middle"],[234,"Palindrome Linked List","E","middle + reverse"]]},

{id:"ll-cycle-start",s:4,c:"Linked list",n:"Cycle start (Floyd phase 2)",g:"After meeting, restart one pointer from head",pri:"High",
use:["Where does the cycle begin?","Find the duplicate in an array of n+1 values in 1..n without modifying it (i → nums[i] is a list)","Intersection of two lists (related pointer-switching trick)"],
not:"Extra space is allowed: a HashSet of visited nodes is simpler.",
idea:"Let a = distance from head to the cycle start, b = start to meeting point, L = cycle length. Slow walked a + b, fast walked 2(a + b), and the difference is a whole number of laps: a + b = kL. So a = kL − b: walking a steps from the meeting point lands exactly on the cycle start. Move one pointer back to head and step both by one; they meet at the start.",
inv:"In phase 2, both pointers are always the same distance (a − t) from the cycle start.",
ps:R`// phase 1: meet inside the cycle
slow = fast = head
do: slow = slow.next; fast = fast.next.next
until slow == fast (or fast hits null → no cycle)
// phase 2: find the entrance
slow = head
while slow != fast:
    slow = slow.next; fast = fast.next
return slow`,
java:R`ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            slow = head;                          // phase 2
            while (slow != fast) { slow = slow.next; fast = fast.next; }
            return slow;
        }
    }
    return null;
}

int findDuplicate(int[] nums) {                   // index -> nums[index] is a linked list
    int slow = nums[0], fast = nums[0];
    do { slow = nums[slow]; fast = nums[nums[fast]]; } while (slow != fast);
    slow = nums[0];
    while (slow != fast) { slow = nums[slow]; fast = nums[fast]; }
    return slow;                                  // entrance = the duplicate value
}`,
tc:"O(n)",sc:"O(1)",
why:"Phase 1 is O(n) as shown in fast & slow. Phase 2 walks a ≤ n steps.",
traps:["Moving fast two steps in phase 2: both must move one step.","findDuplicate: start both at nums[0] (or index 0), not at different nodes.","Intersection (LC 160) is a different trick: switch heads at the end so both walk a + b + c."],
lc:[[142,"Linked List Cycle II","M","phase 2 from head"],[287,"Find the Duplicate Number","M","array as a functional graph"],[160,"Intersection of Two Linked Lists","E","switch heads at null"]]},

{id:"ll-merge",s:4,c:"Linked list",n:"Merge two sorted lists (dummy node)",g:"Dummy head + tail pointer: always append the smaller",pri:"Core",
use:["Merge sorted lists, or merge sort on a list","Build a result list node by node (add two numbers)","Any operation where the head might change"],
not:"Merging k lists: use a heap or pairwise divide and conquer.",
idea:"A dummy node removes the ‘is the result still empty?’ case: tail always points at the last node of the result. Append the smaller head, advance it, and when one list runs out attach the other in O(1).",
inv:"dummy.next..tail is the sorted merge of everything consumed so far.",
ps:R`dummy = new node; tail = dummy
while a != null and b != null:
    if a.val <= b.val: tail.next = a; a = a.next    // <= keeps it stable
    else:              tail.next = b; b = b.next
    tail = tail.next
tail.next = (a != null) ? a : b                     // attach the leftover
return dummy.next`,
java:R`ListNode mergeTwoLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = (a != null) ? a : b;
    return dummy.next;
}

ListNode addTwoNumbers(ListNode a, ListNode b) {      // dummy + carry
    ListNode dummy = new ListNode(0), tail = dummy;
    int carry = 0;
    while (a != null || b != null || carry != 0) {
        int s = carry + (a != null ? a.val : 0) + (b != null ? b.val : 0);
        carry = s / 10;
        tail = tail.next = new ListNode(s % 10);
        if (a != null) a = a.next;
        if (b != null) b = b.next;
    }
    return dummy.next;
}`,
tc:"O(m + n)",sc:"O(1) (splices existing nodes)",
why:"Each node is attached exactly once. No new nodes are created for the merge, only pointers.",
traps:["Returning dummy instead of dummy.next.","Looping until both lists are null node by node: unnecessary, attach the leftover.","Add Two Numbers: a final carry still needs a node."],
lc:[[21,"Merge Two Sorted Lists","E","the template"],[2,"Add Two Numbers","M","dummy + carry"],[148,"Sort List","M","middle split + merge"],[23,"Merge k Sorted Lists","H","heap or pairwise merge"]]},

{id:"ll-gap",s:4,c:"Linked list",n:"Dummy node + gap pointers",g:"Keep two pointers n apart; land before the target",pri:"Core",
use:["Remove the nth node from the end in one pass","Delete or partition nodes where the head may be removed","Split a list into two lists by a predicate"],
not:"Length is known and two passes are fine: count first, then walk.",
idea:"To delete a node you need the node before it. Start both pointers at a dummy, move fast n + 1 steps ahead, then move both until fast falls off. slow now sits exactly before the nth node from the end. The dummy handles deleting the head.",
inv:"There are always exactly n nodes strictly between slow and fast.",
ps:R`dummy.next = head
slow = fast = dummy
repeat n + 1 times: fast = fast.next     // gap of n nodes
while fast != null:
    slow = slow.next; fast = fast.next
slow.next = slow.next.next               // slow is BEFORE the target
return dummy.next`,
java:R`ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
    for (int i = 0; i <= n; i++) fast = fast.next;       // n + 1 steps
    while (fast != null) { slow = slow.next; fast = fast.next; }
    slow.next = slow.next.next;
    return dummy.next;
}

ListNode partition(ListNode head, int x) {               // two dummies, then join
    ListNode lessD = new ListNode(0), moreD = new ListNode(0), less = lessD, more = moreD;
    for (ListNode cur = head; cur != null; cur = cur.next) {
        if (cur.val < x) less = less.next = cur;
        else more = more.next = cur;
    }
    more.next = null;                                    // cut the old tail
    less.next = moreD.next;
    return lessD.next;
}`,
tc:"O(n)",sc:"O(1)",
why:"fast travels the list once and slow follows; each node is visited at most twice.",
traps:["Moving fast n steps (not n + 1) puts slow ON the target instead of before it.","Without a dummy, removing the head (n = length) needs a special case.","Partition: forgetting `more.next = null` leaves a cycle."],
lc:[[19,"Remove Nth Node From End of List","M","gap of n"],[86,"Partition List","M","two dummies"],[82,"Remove Duplicates from Sorted List II","M","dummy, skip whole runs"],[203,"Remove Linked List Elements","E","dummy handles the head"]]},

{id:"lru",s:4,c:"Linked list",n:"LRU cache (hash map + doubly linked list)",g:"O(1) get/put: map finds the node, list keeps recency",pri:"Core",
use:["Design a cache with eviction by recency","Any ‘O(1) lookup plus O(1) reorder’ requirement","Follow-ups: LFU, TTL, thread safety"],
not:"In production Java, LinkedHashMap with accessOrder = true does this. Interviewers usually want it built by hand.",
idea:"The map gives O(1) access to a node; the doubly linked list keeps nodes in recency order, with O(1) unlink and insert because each node knows both neighbours. Sentinel head and tail nodes remove every null check. On get, move the node to the front; on put over capacity, evict tail.prev.",
inv:"The list order is most recent (after head) → least recent (before tail), and the map holds exactly the list’s nodes.",
ps:R`get(key):
    if key not in map: return -1
    node = map[key]; unlink(node); addFront(node)
    return node.val
put(key, val):
    if key in map: update value, move to front; return
    if size == capacity:
        lru = tail.prev; unlink(lru); delete map[lru.key]
    node = new Node(key, val); addFront(node); map[key] = node`,
java:R`class LRUCache {
    private static class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);   // sentinels
    private final int cap;

    LRUCache(int capacity) { cap = capacity; head.next = tail; tail.prev = head; }

    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n); addFront(n);
        return n.val;
    }

    void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) { n.val = value; unlink(n); addFront(n); return; }
        if (map.size() == cap) {
            Node lru = tail.prev;
            unlink(lru);
            map.remove(lru.key);                  // why nodes store their key
        }
        n = new Node(key, value);
        addFront(n);
        map.put(key, n);
    }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
}`,
tc:"O(1) per operation",sc:"O(capacity)",
why:"A hash lookup plus a constant number of pointer updates per call. At most `capacity` nodes and map entries exist.",
traps:["Not storing the key in the node: on eviction you can’t remove it from the map.","Updating an existing key must also refresh its recency.","Thread safety follow-up: wrap get/put in one lock (get mutates order too), or stripe locks per segment."],
lc:[[146,"LRU Cache","M","map + DLL"],[460,"LFU Cache","H","freq → DLL, track minFreq"],[432,"All O`one Data Structure","H","DLL of count buckets"]]},

{id:"paren",s:4,c:"Stack",n:"Parentheses matching",g:"Push openers, pop on closers, must match",pri:"Core",
use:["Validate brackets or nesting","Minimum insertions or removals to make a string valid","Nested decoding like k[abc]"],
not:"Only one bracket type and you need a count: a balance counter is enough, no stack.",
idea:"The most recently opened bracket must close first: last in, first out, so a stack. For a single type, the stack only ever holds ‘(’, so a counter replaces it.",
inv:"The stack holds the unmatched openers of the processed prefix, innermost on top.",
ps:R`stack = empty
for ch in s:
    if ch is an opener: push(ch)
    else:
        if stack empty or top doesn't match ch: return false
        pop()
return stack is empty            // leftover openers are unmatched`,
java:R`boolean isValid(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') st.push(')');               // push the EXPECTED closer
        else if (c == '[') st.push(']');
        else if (c == '{') st.push('}');
        else if (st.isEmpty() || st.pop() != c) return false;
    }
    return st.isEmpty();
}

int minAddToMakeValid(String s) {                 // one type: counter instead of stack
    int open = 0, add = 0;
    for (char c : s.toCharArray()) {
        if (c == '(') open++;
        else if (open > 0) open--;
        else add++;                               // unmatched ')'
    }
    return add + open;                            // + unmatched '('
}

String decodeString(String s) {                   // "3[a2[c]]" -> "accaccacc"
    Deque<Integer> counts = new ArrayDeque<>();
    Deque<StringBuilder> outer = new ArrayDeque<>();
    StringBuilder cur = new StringBuilder();
    int k = 0;
    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) k = k * 10 + (c - '0');
        else if (c == '[') { counts.push(k); outer.push(cur); cur = new StringBuilder(); k = 0; }
        else if (c == ']') { String inner = cur.toString(); cur = outer.pop(); cur.append(inner.repeat(counts.pop())); }
        else cur.append(c);
    }
    return cur.toString();
}`,
tc:"O(n)",sc:"O(n)",
why:"Each character is pushed and popped at most once. In the worst case (all openers) the stack holds n items. decodeString’s cost is linear in the output size.",
traps:["Not checking for an empty stack before popping.","Returning true without checking for leftover openers.","Use ArrayDeque, not the legacy synchronized Stack class."],
lc:[[20,"Valid Parentheses","E","push the expected closer"],[921,"Minimum Add to Make Parentheses Valid","M","counter"],[1249,"Minimum Remove to Make Valid Parentheses","M","stack of indices to drop"],[394,"Decode String","M","stack of (count, prefix)"],[32,"Longest Valid Parentheses","H","stack of indices, base −1"]]},

{id:"mono-next",s:4,c:"Stack",n:"Monotonic stack: next greater element",g:"Unresolved indices wait on a stack; a bigger value resolves them",pri:"Core",
use:["Next / previous greater or smaller element","‘How many days until a warmer day?’","Stock span, sum of subarray minimums"],
not:"You need the max of a sliding window: you also have to evict from the front, so use a monotonic deque.",
idea:"Keep indices whose next greater element hasn’t appeared yet. Their values are decreasing from bottom to top; if they weren’t, the bigger one would already have resolved the smaller. When a[i] arrives, it is the answer for every smaller value on top: pop them and record i.",
inv:"Stack values are strictly decreasing bottom → top, and none of them has found its next greater yet.",
ps:R`ans = [-1] * n
stack = empty                          // indices
for i in 0 .. n-1:
    while stack not empty and a[stack.top] < a[i]:
        ans[stack.pop()] = i           // a[i] is the next greater of the popped index
    stack.push(i)

// next smaller:      pop while a[top] > a[i]
// previous greater:  after popping (with <=), top is the answer for i
// circular array:    loop i over 0 .. 2n-1 using a[i % n], push only i < n`,
java:R`int[] dailyTemperatures(int[] t) {
    int[] ans = new int[t.length];
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < t.length; i++) {
        while (!st.isEmpty() && t[st.peek()] < t[i]) {    // ADAPT: < greater, > smaller
            int j = st.pop();
            ans[j] = i - j;                               // distance, not value
        }
        st.push(i);
    }
    return ans;
}

int[] nextGreaterCircular(int[] a) {
    int n = a.length;
    int[] ans = new int[n];
    Arrays.fill(ans, -1);
    Deque<Integer> st = new ArrayDeque<>();
    for (int i = 0; i < 2 * n; i++) {                     // second lap resolves wrap-around
        while (!st.isEmpty() && a[st.peek()] < a[i % n]) ans[st.pop()] = a[i % n];
        if (i < n) st.push(i);
    }
    return ans;
}`,
tc:"O(n)",sc:"O(n)",
why:"Each index is pushed once and popped at most once, so the inner while runs at most n times in total across the whole loop (amortized O(1) per element).",
traps:["Pushing values instead of indices loses distance information.","Strict vs non-strict comparison changes how equal values behave: think about duplicates.","Circular: push only in the first lap, or indices get resolved twice."],
lc:[[739,"Daily Temperatures","M","next greater, distance"],[496,"Next Greater Element I","E","map value → next greater"],[503,"Next Greater Element II","M","circular, two laps"],[901,"Online Stock Span","M","previous greater, store spans"],[907,"Sum of Subarray Minimums","M","previous and next smaller per element"]]},

{id:"mono-area",s:4,c:"Stack",n:"Monotonic stack: largest rectangle",g:"Each bar’s width ends at its nearest smaller neighbours",pri:"High",
use:["Largest rectangle in a histogram or a binary matrix","Each element’s span as the minimum (or maximum)","Remove k digits / smallest subsequence (greedy increasing stack)"],
not:"Small n where O(n²) expansion is acceptable.",
idea:"A rectangle of height a[j] extends left and right until it hits a strictly smaller bar. Keep an increasing stack. When a[i] is smaller than the top, the top bar’s right limit is i and its left limit is the new top after popping. Compute its area then. A sentinel height 0 at i = n flushes the stack.",
inv:"Stack heights are non-decreasing bottom → top; for each index, the one below it is its previous smaller element.",
ps:R`stack = empty; best = 0
for i in 0 .. n:                          // i == n is a sentinel of height 0
    h = (i == n) ? 0 : a[i]
    while stack not empty and a[stack.top] >= h:
        height = a[stack.pop()]
        left = stack empty ? -1 : stack.top     // previous smaller
        width = i - left - 1                    // i is the next smaller
        best = max(best, height * width)
    stack.push(i)
return best`,
java:R`int largestRectangleArea(int[] a) {
    Deque<Integer> st = new ArrayDeque<>();
    int best = 0, n = a.length;
    for (int i = 0; i <= n; i++) {
        int h = (i == n) ? 0 : a[i];
        while (!st.isEmpty() && a[st.peek()] >= h) {
            int height = a[st.pop()];
            int left = st.isEmpty() ? -1 : st.peek();
            best = Math.max(best, height * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}

int maximalRectangle(char[][] m) {                 // histogram per row
    int[] heights = new int[m[0].length];
    int best = 0;
    for (char[] row : m) {
        for (int j = 0; j < row.length; j++) heights[j] = row[j] == '1' ? heights[j] + 1 : 0;
        best = Math.max(best, largestRectangleArea(heights));
    }
    return best;
}`,
tc:"O(n) · O(rows·cols) for matrix",sc:"O(n)",
why:"Each index is pushed and popped once, so the area of each bar is computed exactly once. The matrix version runs one O(cols) histogram per row.",
traps:["Forgetting the sentinel leaves bars on the stack that are never measured.","Width uses the NEW top after popping, not the popped index.","Overflow in height × width when values are large: use long."],
lc:[[84,"Largest Rectangle in Histogram","H","the template"],[85,"Maximal Rectangle","H","row histograms"],[42,"Trapping Rain Water","H","stack version: fill between walls"],[402,"Remove K Digits","M","increasing stack, greedy pops"],[316,"Remove Duplicate Letters","M","increasing stack + last occurrence"]]},

{id:"min-stack",s:4,c:"Stack",n:"Min stack",g:"Store the running minimum with every element",pri:"High",
use:["Stack with O(1) getMin (or getMax)","Any stack that must answer an aggregate over its current contents"],
not:"You need min over a sliding window (front removals): use a monotonic deque.",
idea:"The minimum only changes on push and pop. Store, with each element, the minimum of the stack at the moment it was pushed. When you pop it, the previous minimum is restored automatically.",
inv:"Each stack entry stores the minimum of itself and everything below it.",
ps:R`push(x):  stack.push( (x, min(x, stack.top.min if not empty else x)) )
pop():    stack.pop()
top():    stack.top.value
getMin(): stack.top.min`,
java:R`class MinStack {
    private final Deque<int[]> st = new ArrayDeque<>();   // {value, minSoFar}

    void push(int x) {
        int m = st.isEmpty() ? x : Math.min(x, st.peek()[1]);
        st.push(new int[]{x, m});
    }
    void pop()   { st.pop(); }
    int top()    { return st.peek()[0]; }
    int getMin() { return st.peek()[1]; }
}`,
tc:"O(1) per operation",sc:"O(n)",
why:"Each operation touches only the top entry. Every element stores one extra int.",
traps:["A single global min variable can’t be restored after popping the minimum.","The two-stack variant (push to the min stack only on ≤) must use ≤, or duplicate minimums break."],
lc:[[155,"Min Stack","M","pair per entry"],[716,"Max Stack","H","popMax needs a TreeMap + DLL"]]},

{id:"queue-stacks",s:4,c:"Queue",n:"Queue using two stacks",g:"In-stack for push, out-stack for pop; amortized O(1)",pri:"High",
use:["Implement FIFO with LIFO building blocks","Amortized-analysis discussion"],
not:"Real code: just use ArrayDeque.",
idea:"Push onto `in`. To pop, take from `out`; if it is empty, pour everything from `in` into `out`, which reverses the order so the oldest is on top. Each element is moved at most once.",
inv:"Front of the queue = top of `out` if it isn’t empty, otherwise the bottom of `in`.",
ps:R`push(x): in.push(x)
pop():   if out empty: while in not empty: out.push(in.pop())
         return out.pop()
peek():  same transfer, return out.top`,
java:R`class MyQueue {
    private final Deque<Integer> in = new ArrayDeque<>(), out = new ArrayDeque<>();

    void push(int x) { in.push(x); }
    int pop()  { peek(); return out.pop(); }
    int peek() {
        if (out.isEmpty()) while (!in.isEmpty()) out.push(in.pop());   // transfer only when empty
        return out.peek();
    }
    boolean empty() { return in.isEmpty() && out.isEmpty(); }
}`,
tc:"O(1) amortized",sc:"O(n)",
why:"Every element is pushed to `in` once, moved to `out` once and popped once: 3 operations per element over its lifetime, even though a single pop can cost O(n).",
traps:["Transferring when `out` still has elements breaks FIFO order.","Worst case for one call is O(n); say ‘amortized’ explicitly."],
lc:[[232,"Implement Queue using Stacks","E","lazy transfer"],[225,"Implement Stack using Queues","E","rotate on push"]]},

{id:"mono-deque",s:4,c:"Queue",n:"Monotonic deque (sliding window max)",g:"Deque of candidates: evict expired at front, dominated at back",pri:"Core",
use:["Max or min of every window of size k","Longest window whose max − min ≤ limit","DP over a sliding range (jump game VI, shortest subarray with sum ≥ K)"],
not:"The window never shrinks from the left: a monotonic stack is enough.",
idea:"An element smaller than a newer element can never be a window maximum again: the newer one is bigger and stays longer. Drop such elements from the back. Values in the deque are then decreasing, so the front is the max. Remove the front once its index leaves the window.",
inv:"Indices in the deque are in the window, increasing; their values are decreasing, so the front holds the window maximum.",
ps:R`dq = empty deque of indices
for i in 0 .. n-1:
    if dq not empty and dq.front <= i - k: dq.popFront()     // expired
    while dq not empty and a[dq.back] <= a[i]: dq.popBack()  // dominated
    dq.pushBack(i)
    if i >= k - 1: output a[dq.front]`,
java:R`int[] maxSlidingWindow(int[] a, int k) {
    int n = a.length;
    int[] out = new int[n - k + 1];
    Deque<Integer> dq = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
        while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();   // ADAPT: >= for min
        dq.offerLast(i);
        if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];
    }
    return out;
}`,
tc:"O(n)",sc:"O(k)",
why:"Each index enters the deque once and leaves once (from the front or the back), so total deque work is O(n). The deque never holds more than k indices.",
traps:["Storing values instead of indices: you can’t tell when the front has expired.","Evicting expired elements after reading the front.","Using a PriorityQueue: O(n log n), and lazy deletion is needed anyway."],
lc:[[239,"Sliding Window Maximum","H","the template"],[1438,"Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit","M","max deque + min deque"],[1696,"Jump Game VI","M","window max over dp values"],[862,"Shortest Subarray with Sum at Least K","H","increasing deque of prefix sums"]]},

{id:"expr-eval",s:4,c:"Stack",n:"Expression evaluation (calculator)",g:"Stack of signed terms; apply × ÷ immediately",pri:"High",
use:["Evaluate + − × ÷ with precedence, with or without parentheses","Reverse Polish notation"],
not:"A general parser is required: shunting-yard or recursive descent.",
idea:"Hold the previous operator. When a number ends, apply that operator: + pushes it, − pushes its negative, × and ÷ combine with the top immediately (higher precedence). At the end, sum the stack. Parentheses: recurse, or push the current result and sign onto a stack at ‘(’.",
inv:"The stack holds additive terms whose sum is the value of the processed prefix (excluding the number being read).",
ps:R`num = 0, op = '+', stack = empty
for each char c (plus a sentinel at the end):
    if digit: num = num * 10 + digit
    if c is an operator or end:
        if op == '+': push(num)
        if op == '-': push(-num)
        if op == '*': push(pop() * num)
        if op == '/': push(pop() / num)     // truncates toward zero
        op = c; num = 0
return sum(stack)`,
java:R`int calculate(String s) {                    // LC 227: + - * / and spaces
    Deque<Integer> st = new ArrayDeque<>();
    int num = 0;
    char op = '+';
    for (int i = 0; i < s.length(); i++) {
        char c = s.charAt(i);
        if (Character.isDigit(c)) num = num * 10 + (c - '0');
        if ((!Character.isDigit(c) && c != ' ') || i == s.length() - 1) {
            switch (op) {
                case '+': st.push(num); break;
                case '-': st.push(-num); break;
                case '*': st.push(st.pop() * num); break;
                case '/': st.push(st.pop() / num); break;
            }
            op = c;
            num = 0;
        }
    }
    int sum = 0;
    for (int x : st) sum += x;
    return sum;
}

int evalRPN(String[] tokens) {
    Deque<Integer> st = new ArrayDeque<>();
    for (String t : tokens) {
        switch (t) {
            case "+": st.push(st.pop() + st.pop()); break;
            case "-": { int b = st.pop(), a = st.pop(); st.push(a - b); break; }   // order matters
            case "*": st.push(st.pop() * st.pop()); break;
            case "/": { int b = st.pop(), a = st.pop(); st.push(a / b); break; }
            default: st.push(Integer.parseInt(t));
        }
    }
    return st.pop();
}`,
tc:"O(n)",sc:"O(n)",
why:"Each character is read once; each number is pushed and popped at most once.",
traps:["Operand order for − and ÷ in RPN: the first pop is the RIGHT operand.","Skipping the last number: trigger evaluation on the final index too.","Java integer division truncates toward zero, which is what LC expects."],
lc:[[150,"Evaluate Reverse Polish Notation","M","operand stack"],[227,"Basic Calculator II","M","previous operator"],[224,"Basic Calculator","H","stack of (result, sign) at '('"],[772,"Basic Calculator III","H","recursion per parenthesis"]]}
);}
