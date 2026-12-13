{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 5 — TREES & BST ================= */
{id:"tree-dfs",s:5,c:"Binary tree",n:"Recursive DFS (pre / in / post order)",g:"Solve for children, combine at the node",pri:"Core",
use:["Almost every binary tree question starts here","Depth, size, mirror, same-tree, subtree checks","You can define the answer for a node from the answers of its subtrees"],
not:"You need things level by level (nearest, right side view, depth-wise): use BFS.",
idea:"Trust the recursion: assume dfs(child) returns the correct answer for that subtree, and write only the combine step plus the null base case. Where the work goes decides the order: before the children (preorder, passes info down), between them (inorder, sorted order on a BST), after them (postorder, aggregates info up).",
inv:"dfs(node) returns the correct answer for the subtree rooted at node.",
ps:R`dfs(node):
    if node == null: return BASE            // e.g. 0, true, null
    // PREORDER work here (top-down: uses info from the parent)
    L = dfs(node.left)
    // INORDER work here (BST: nodes arrive in sorted order)
    R = dfs(node.right)
    // POSTORDER work here (bottom-up: combine the children)
    return combine(node, L, R)`,
java:R`int maxDepth(TreeNode node) {
    if (node == null) return 0;
    return 1 + Math.max(maxDepth(node.left), maxDepth(node.right));
}

boolean isSameTree(TreeNode p, TreeNode q) {
    if (p == null || q == null) return p == q;             // both null -> true
    return p.val == q.val && isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}

TreeNode invertTree(TreeNode node) {
    if (node == null) return null;
    TreeNode l = invertTree(node.left), r = invertTree(node.right);
    node.left = r;
    node.right = l;
    return node;
}

void preorder(TreeNode node, List<Integer> out) {
    if (node == null) return;
    out.add(node.val);                                     // move this line for in/post order
    preorder(node.left, out);
    preorder(node.right, out);
}`,
tc:"O(n)",sc:"O(h): O(log n) balanced, O(n) skewed",
why:"Each node is visited once with O(1) work besides the recursive calls. The call stack holds one frame per level of the current path, so space is the tree height h.",
traps:["Missing or wrong null base case.","A skewed tree with 10⁵ nodes can overflow the Java stack: mention the iterative version.","Same-tree checks must compare structure as well as values."],
lc:[[104,"Maximum Depth of Binary Tree","E","1 + max(L, R)"],[226,"Invert Binary Tree","E","swap children"],[100,"Same Tree","E","parallel recursion"],[101,"Symmetric Tree","E","compare left.left with right.right"],[572,"Subtree of Another Tree","E","sameTree at every node"]]},

{id:"tree-iter",s:5,c:"Binary tree",n:"Iterative traversals (explicit stack)",g:"Simulate the call stack: inorder walks left first",pri:"High",
use:["Deep trees where recursion could overflow the stack","An iterator that yields one node at a time (BST iterator)","The interviewer asks for no recursion"],
not:"Plain recursion is acceptable and clearer.",
idea:"Inorder: push nodes going left as far as possible; pop one, visit it, then switch to its right subtree. Preorder: pop, visit, push right then left (left is processed first). Postorder: do a root-right-left preorder and reverse it.",
inv:"Inorder: the stack holds the ancestors whose left subtree is in progress and who are not visited yet.",
ps:R`// inorder
stack = empty; cur = root
while cur != null or stack not empty:
    while cur != null: stack.push(cur); cur = cur.left
    cur = stack.pop()
    visit(cur)
    cur = cur.right

// preorder
stack = [root]
while stack not empty:
    node = stack.pop(); visit(node)
    push node.right, then node.left        // left on top`,
java:R`List<Integer> inorder(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !st.isEmpty()) {
        while (cur != null) { st.push(cur); cur = cur.left; }
        cur = st.pop();
        out.add(cur.val);
        cur = cur.right;
    }
    return out;
}

List<Integer> postorder(TreeNode root) {           // root-right-left, then reverse
    LinkedList<Integer> out = new LinkedList<>();
    Deque<TreeNode> st = new ArrayDeque<>();
    if (root != null) st.push(root);
    while (!st.isEmpty()) {
        TreeNode node = st.pop();
        out.addFirst(node.val);                    // prepend = reverse
        if (node.left != null) st.push(node.left);
        if (node.right != null) st.push(node.right);
    }
    return out;
}`,
tc:"O(n)",sc:"O(h)",
why:"Every node is pushed and popped once. The inorder stack holds at most one path from the root (h nodes).",
traps:["Preorder: pushing left before right visits right first.","ArrayDeque refuses null: check before pushing.","Inorder loop condition needs `cur != null ||`, or the right subtrees are skipped."],
lc:[[94,"Binary Tree Inorder Traversal","E","left-chain stack"],[144,"Binary Tree Preorder Traversal","E","push right, then left"],[145,"Binary Tree Postorder Traversal","E","reverse of root-right-left"],[173,"Binary Search Tree Iterator","M","inorder paused between calls"]]},

{id:"tree-bfs",s:5,c:"Binary tree",n:"BFS / level-order traversal",g:"Queue, freeze the size, process one level per loop",pri:"Core",
use:["Anything per level: averages, right side view, zigzag","Minimum depth (the first leaf found is the shallowest)","Width, connecting next pointers"],
not:"The answer needs subtree aggregates (heights, sums): DFS is shorter.",
idea:"A queue visits nodes in order of distance from the root. Reading queue.size() at the start of each round tells you exactly how many nodes belong to the current level, even while their children are being added behind them.",
inv:"At the start of each round, the queue holds exactly the nodes of one level, left to right.",
ps:R`queue = [root]
while queue not empty:
    size = queue.size          // freeze: nodes of THIS level
    for 1 .. size:
        node = queue.poll()
        process(node)
        enqueue node.left, node.right if not null
    finish level`,
java:R`List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();                       // must be read before the loop
        List<Integer> level = new ArrayList<>(size);
        for (int i = 0; i < size; i++) {
            TreeNode node = q.poll();
            level.add(node.val);                   // ADAPT: right view -> keep i == size - 1
            if (node.left != null) q.offer(node.left);
            if (node.right != null) q.offer(node.right);
        }
        res.add(level);
    }
    return res;
}

int widthOfBinaryTree(TreeNode root) {            // heap-style indices per level
    Deque<Object[]> q = new ArrayDeque<>();
    q.offer(new Object[]{root, 0L});
    long best = 0;
    while (!q.isEmpty()) {
        int size = q.size();
        long first = (long) q.peekFirst()[1], last = first;
        for (int i = 0; i < size; i++) {
            Object[] e = q.poll();
            TreeNode n = (TreeNode) e[0];
            long idx = (long) e[1] - first;        // re-base each level: stops overflow
            last = idx + first;
            if (n.left != null) q.offer(new Object[]{n.left, 2 * idx});
            if (n.right != null) q.offer(new Object[]{n.right, 2 * idx + 1});
        }
        best = Math.max(best, last - first + 1);
    }
    return (int) best;
}`,
tc:"O(n)",sc:"O(w) — up to n/2 on the last level",
why:"Each node is enqueued and dequeued once. The queue holds at most one full level plus some of the next, which for a complete tree is about n/2 nodes.",
traps:["Calling q.size() inside the for condition changes as children are added.","Zigzag: build each level normally and reverse every other one (or addFirst into a LinkedList).","Width indices double per level and overflow quickly without re-basing."],
lc:[[102,"Binary Tree Level Order Traversal","M","the template"],[199,"Binary Tree Right Side View","M","last node of each level"],[103,"Binary Tree Zigzag Level Order Traversal","M","alternate direction"],[111,"Minimum Depth of Binary Tree","E","first leaf wins"],[662,"Maximum Width of Binary Tree","M","positional indices"]]},

{id:"tree-bottomup",s:5,c:"Binary tree",n:"Bottom-up: return one thing, record another",g:"Return the one-sided best; update a global with the two-sided",pri:"Core",
use:["Diameter, maximum path sum, longest univalue path","Balanced check, subtree sums, ‘does this subtree contain …’","The path may bend at any node"],
not:"Every path starts at the root: top-down passing state is simpler.",
idea:"A path that bends at a node uses both children, but a parent can only extend a path that goes through ONE child. So each call returns the best one-sided value to its parent, while updating a global best with the two-sided value through itself. Negative branches are dropped (max with 0).",
inv:"gain(node) = best sum of a downward path starting at node; `best` = best bent path seen anywhere so far.",
ps:R`best = -inf
gain(node):
    if node == null: return 0
    L = max(0, gain(node.left))        // drop negative branches
    R = max(0, gain(node.right))
    best = max(best, node.val + L + R) // path bending HERE (both sides)
    return node.val + max(L, R)        // parent may extend only ONE side`,
java:R`int best;

int maxPathSum(TreeNode root) {
    best = Integer.MIN_VALUE;
    gain(root);
    return best;
}

int gain(TreeNode n) {
    if (n == null) return 0;
    int L = Math.max(0, gain(n.left));
    int R = Math.max(0, gain(n.right));
    best = Math.max(best, n.val + L + R);
    return n.val + Math.max(L, R);
}

int diameter;

int diameterOfBinaryTree(TreeNode root) { diameter = 0; height(root); return diameter; }

int height(TreeNode n) {                       // returns height in nodes
    if (n == null) return 0;
    int L = height(n.left), R = height(n.right);
    diameter = Math.max(diameter, L + R);      // edges through n
    return 1 + Math.max(L, R);
}

boolean isBalanced(TreeNode root) { return check(root) != -1; }

int check(TreeNode n) {                        // -1 = unbalanced, short-circuits upward
    if (n == null) return 0;
    int L = check(n.left);
    if (L == -1) return -1;
    int R = check(n.right);
    if (R == -1 || Math.abs(L - R) > 1) return -1;
    return 1 + Math.max(L, R);
}`,
tc:"O(n)",sc:"O(h)",
why:"One postorder pass; each node does O(1) work after its children return. Recomputing height at every node instead would be O(n²) on a skewed tree.",
traps:["Initializing best to 0: an all-negative tree has a negative answer.","Returning L + R to the parent: a path can’t fork upward.","Diameter is counted in edges (L + R), height in nodes; be explicit."],
lc:[[543,"Diameter of Binary Tree","E","L + R edges"],[124,"Binary Tree Maximum Path Sum","H","drop negatives"],[110,"Balanced Binary Tree","E","−1 sentinel"],[687,"Longest Univalue Path","M","extend only through equal values"],[2246,"Longest Path With Different Adjacent Characters","H","same idea on an n-ary tree"]]},

{id:"tree-topdown",s:5,c:"Binary tree",n:"Top-down: pass state to children",g:"Carry the path state down; check at leaves; undo on return",pri:"Core",
use:["Root-to-leaf paths: sums, numbers, path lists","‘Good’ nodes relative to their ancestors (max so far)","Any path that starts at the root, or starts anywhere going down (with a prefix map)"],
not:"The answer for a node depends on its subtree: use bottom-up.",
idea:"Each call receives what its ancestors know (running sum, max so far, current path). Immutable state (ints) is passed by value. A mutable list must be undone after the children return: that is backtracking on a tree. For paths that may start anywhere, keep a prefix-sum map of the current root path.",
inv:"When dfs(node, state) is called, state describes exactly the path root → parent.",
ps:R`dfs(node, state):
    if node == null: return
    state' = update(state, node)
    if node is a leaf: check(state')
    dfs(node.left, state')
    dfs(node.right, state')
    // mutable state (path list / map): undo the update here`,
java:R`List<List<Integer>> pathSum(TreeNode root, int target) {
    List<List<Integer>> res = new ArrayList<>();
    collect(root, target, new ArrayList<>(), res);
    return res;
}

void collect(TreeNode n, int remain, List<Integer> path, List<List<Integer>> res) {
    if (n == null) return;
    path.add(n.val);
    if (n.left == null && n.right == null && remain == n.val) res.add(new ArrayList<>(path)); // copy!
    collect(n.left, remain - n.val, path, res);
    collect(n.right, remain - n.val, path, res);
    path.remove(path.size() - 1);                       // undo
}

int goodNodes(TreeNode n, int maxSoFar) {               // call with Integer.MIN_VALUE
    if (n == null) return 0;
    int good = n.val >= maxSoFar ? 1 : 0;
    int m = Math.max(maxSoFar, n.val);
    return good + goodNodes(n.left, m) + goodNodes(n.right, m);
}

int pathSumIII(TreeNode root, int k) {                  // paths may start anywhere (downward)
    Map<Long, Integer> pre = new HashMap<>();
    pre.put(0L, 1);
    return count(root, 0L, k, pre);
}

int count(TreeNode n, long cur, int k, Map<Long, Integer> pre) {
    if (n == null) return 0;
    cur += n.val;
    int res = pre.getOrDefault(cur - k, 0);
    pre.merge(cur, 1, Integer::sum);
    res += count(n.left, cur, k, pre) + count(n.right, cur, k, pre);
    pre.merge(cur, -1, Integer::sum);                   // undo: leave this root path
    return res;
}`,
tc:"O(n) · O(n·h) when copying paths",sc:"O(h)",
why:"Each node is visited once. Copying a path at a leaf costs O(h), so collecting all paths is O(n·h) in the worst case. The prefix map holds at most h entries (one per ancestor).",
traps:["Adding `path` itself to the result instead of a copy: later undos empty it.","Checking the target at a null child counts each leaf twice (once per null child).","Path Sum III: sums of 10⁹ values overflow int, so key the map on long."],
lc:[[112,"Path Sum","E","remaining sum at a leaf"],[113,"Path Sum II","M","path list + undo"],[129,"Sum Root to Leaf Numbers","M","num * 10 + val downward"],[1448,"Count Good Nodes in Binary Tree","M","max so far"],[437,"Path Sum III","M","prefix map on the root path"]]},

{id:"bst-ops",s:5,c:"BST",n:"BST search, insert, delete, validate",g:"Use ordering to walk one path; validate with bounds",pri:"Core",
use:["Any operation on a BST: search, insert, delete, floor or ceiling","Validate the BST property","Build a balanced BST from a sorted array"],
not:"The tree is a plain binary tree: no ordering to exploit.",
idea:"Every comparison sends you left or right, so operations cost the height, not n. Validity is a property of whole subtrees, not of parent and child: every node must lie in the (low, high) range inherited from its ancestors. Delete with two children: replace the value with the inorder successor’s, then delete the successor.",
inv:"Validate: every node in the subtree of dfs(node, lo, hi) must satisfy lo < val < hi.",
ps:R`valid(node, lo, hi):
    if node == null: return true
    if not (lo < node.val < hi): return false
    return valid(node.left, lo, node.val) and valid(node.right, node.val, hi)

delete(node, key):
    if node == null: return null
    if key < node.val: node.left = delete(node.left, key)
    elif key > node.val: node.right = delete(node.right, key)
    else:
        if one child is null: return the other child
        succ = min node of node.right
        node.val = succ.val
        node.right = delete(node.right, succ.val)
    return node`,
java:R`boolean isValidBST(TreeNode root) { return valid(root, Long.MIN_VALUE, Long.MAX_VALUE); }

boolean valid(TreeNode n, long lo, long hi) {               // long: values may equal int bounds
    if (n == null) return true;
    if (n.val <= lo || n.val >= hi) return false;
    return valid(n.left, lo, n.val) && valid(n.right, n.val, hi);
}

TreeNode searchBST(TreeNode n, int val) {
    while (n != null && n.val != val) n = val < n.val ? n.left : n.right;
    return n;
}

TreeNode insertIntoBST(TreeNode n, int val) {
    if (n == null) return new TreeNode(val);
    if (val < n.val) n.left = insertIntoBST(n.left, val);
    else n.right = insertIntoBST(n.right, val);
    return n;
}

TreeNode deleteNode(TreeNode n, int key) {
    if (n == null) return null;
    if (key < n.val) n.left = deleteNode(n.left, key);
    else if (key > n.val) n.right = deleteNode(n.right, key);
    else {
        if (n.left == null) return n.right;
        if (n.right == null) return n.left;
        TreeNode s = n.right;
        while (s.left != null) s = s.left;                   // inorder successor
        n.val = s.val;
        n.right = deleteNode(n.right, s.val);
    }
    return n;
}

TreeNode sortedArrayToBST(int[] a, int lo, int hi) {         // [lo, hi], middle as root
    if (lo > hi) return null;
    int mid = lo + (hi - lo) / 2;
    TreeNode n = new TreeNode(a[mid]);
    n.left = sortedArrayToBST(a, lo, mid - 1);
    n.right = sortedArrayToBST(a, mid + 1, hi);
    return n;
}`,
tc:"O(h) per operation · O(n) validate",sc:"O(h)",
why:"Search, insert and delete follow one root-to-leaf path: O(log n) when balanced, O(n) when skewed. Validation must check every node.",
traps:["Comparing only with direct children misses violations deeper down (a right-subtree grandchild smaller than the root).","int bounds fail when a node equals Integer.MIN_VALUE or MAX_VALUE: use long or nullable bounds.","Clarify duplicates: are equal keys allowed, and on which side?"],
lc:[[98,"Validate Binary Search Tree","M","inherited bounds"],[700,"Search in a Binary Search Tree","E","walk one path"],[701,"Insert into a Binary Search Tree","M","attach at null"],[450,"Delete Node in a BST","M","successor swap"],[108,"Convert Sorted Array to Binary Search Tree","E","middle as root"]]},

{id:"bst-inorder",s:5,c:"BST",n:"BST inorder = sorted order",g:"Kth smallest, iterator, min gap: walk inorder",pri:"Core",
use:["Kth smallest or largest in a BST","An iterator over a BST in sorted order","Minimum difference, mode, or two swapped nodes"],
not:"Repeated kth queries on a changing tree: store subtree sizes in the nodes (order-statistic tree).",
idea:"An inorder traversal of a BST visits values in ascending order. Questions about sorted order become ‘walk inorder and look at the previous value’. The iterative form can stop early at the kth node.",
inv:"Nodes are visited in strictly increasing order; `prev` holds the last visited value.",
ps:R`cur = root; stack = empty; count = 0
while cur != null or stack not empty:
    while cur != null: stack.push(cur); cur = cur.left
    cur = stack.pop()
    count += 1
    if count == k: return cur.val           // early exit
    cur = cur.right`,
java:R`int kthSmallest(TreeNode root, int k) {
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !st.isEmpty()) {
        while (cur != null) { st.push(cur); cur = cur.left; }
        cur = st.pop();
        if (--k == 0) return cur.val;
        cur = cur.right;
    }
    return -1;
}

class BSTIterator {                                     // O(h) memory, O(1) amortized next
    private final Deque<TreeNode> st = new ArrayDeque<>();
    BSTIterator(TreeNode root) { pushLeft(root); }
    int next() { TreeNode n = st.pop(); pushLeft(n.right); return n.val; }
    boolean hasNext() { return !st.isEmpty(); }
    private void pushLeft(TreeNode n) { while (n != null) { st.push(n); n = n.left; } }
}

Integer prev = null;
int minGap = Integer.MAX_VALUE;

void minDiffInorder(TreeNode n) {                       // recursive inorder with prev
    if (n == null) return;
    minDiffInorder(n.left);
    if (prev != null) minGap = Math.min(minGap, n.val - prev);
    prev = n.val;
    minDiffInorder(n.right);
}`,
tc:"O(h + k) kth · O(n) full walk",sc:"O(h)",
why:"Reaching the smallest node costs h, then each of the k visits is amortized O(1). The iterator’s stack holds one left chain at a time.",
traps:["Collecting the whole inorder list into an array costs O(n) space when early exit is possible.","Recover BST (99): the swapped pair is the first `prev` of the first inversion and the current node of the last one."],
lc:[[230,"Kth Smallest Element in a BST","M","inorder with early exit"],[173,"Binary Search Tree Iterator","M","left-chain stack"],[530,"Minimum Absolute Difference in BST","E","adjacent inorder values"],[501,"Find Mode in Binary Search Tree","E","run lengths in inorder"],[99,"Recover Binary Search Tree","M","two inversions"]]},

{id:"lca",s:5,c:"Binary tree",n:"Lowest common ancestor",g:"Return the node found; where both sides report, that’s the LCA",pri:"Core",
use:["Lowest common ancestor of two nodes","Distance between two nodes (depths minus twice the LCA depth)","LCA of the deepest leaves"],
not:"Many LCA queries on a static tree: binary lifting precomputation, O(log n) per query.",
idea:"Ask each subtree: did you find p or q? If the left and right subtrees both report a node, p and q split at this node, so it is the LCA. If only one side reports, pass that result up. If the current node is p or q, return it: the other node is either below it (it’s the LCA) or elsewhere (a higher node will see both sides). On a BST, walk down until p and q fall on different sides.",
inv:"lca(node) returns null if neither p nor q is in the subtree, the LCA if both are, otherwise whichever one is.",
ps:R`lca(node, p, q):
    if node == null or node == p or node == q: return node
    L = lca(node.left, p, q)
    R = lca(node.right, p, q)
    if L != null and R != null: return node      // split point
    return L != null ? L : R

// BST version
while true:
    if p.val < node.val and q.val < node.val: node = node.left
    elif p.val > node.val and q.val > node.val: node = node.right
    else: return node`,
java:R`TreeNode lowestCommonAncestor(TreeNode node, TreeNode p, TreeNode q) {
    if (node == null || node == p || node == q) return node;
    TreeNode L = lowestCommonAncestor(node.left, p, q);
    TreeNode R = lowestCommonAncestor(node.right, p, q);
    if (L != null && R != null) return node;
    return L != null ? L : R;
}

TreeNode lcaBST(TreeNode node, TreeNode p, TreeNode q) {
    while (node != null) {
        if (p.val < node.val && q.val < node.val) node = node.left;
        else if (p.val > node.val && q.val > node.val) node = node.right;
        else return node;                          // split, or node is p or q
    }
    return null;
}`,
tc:"O(n) · O(h) for BST",sc:"O(h) · O(1) BST iterative",
why:"The general version may visit every node once. The BST version follows one path, so it costs the height.",
traps:["The template assumes both p and q exist. If not guaranteed, count how many were actually found.","Comparing values instead of references fails when values repeat.","With parent pointers (1650), it is the linked-list intersection trick."],
lc:[[236,"Lowest Common Ancestor of a Binary Tree","M","split point"],[235,"Lowest Common Ancestor of a Binary Search Tree","M","walk by value"],[1650,"Lowest Common Ancestor of a Binary Tree III","M","parent pointers, switch heads"],[1123,"Lowest Common Ancestor of Deepest Leaves","M","return (depth, lca) pairs"]]},

{id:"tree-build",s:5,c:"Binary tree",n:"Build & serialize trees",g:"Preorder gives the root; inorder splits left/right",pri:"High",
use:["Construct a tree from two traversals","Serialize to a string and back","Build a BST from its preorder"],
not:"Preorder + postorder only: the tree isn’t unique without more constraints.",
idea:"Preorder’s next element is always the root of the current subtree. Its position in inorder splits the remaining values: everything left of it is the left subtree. A value → index map makes each split O(1). For serialization, preorder with explicit null markers is enough to rebuild the shape on its own.",
inv:"build(lo, hi) consumes exactly hi − lo + 1 values from the preorder stream and returns that subtree.",
ps:R`pos = map inorder value -> index; pre = 0
build(lo, hi):                          // inorder range
    if lo > hi: return null
    root = new node(preorder[pre++])
    mid = pos[root.val]
    root.left = build(lo, mid - 1)      // LEFT first: matches preorder
    root.right = build(mid + 1, hi)
    return root`,
java:R`int preIdx;
Map<Integer, Integer> pos;

TreeNode buildTree(int[] preorder, int[] inorder) {
    pos = new HashMap<>();
    for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
    preIdx = 0;
    return build(preorder, 0, inorder.length - 1);
}

TreeNode build(int[] pre, int lo, int hi) {
    if (lo > hi) return null;
    TreeNode root = new TreeNode(pre[preIdx++]);
    int mid = pos.get(root.val);
    root.left = build(pre, lo, mid - 1);
    root.right = build(pre, mid + 1, hi);
    return root;
}

String serialize(TreeNode root) {
    StringBuilder sb = new StringBuilder();
    ser(root, sb);
    return sb.toString();
}

void ser(TreeNode n, StringBuilder sb) {
    if (n == null) { sb.append("#,"); return; }
    sb.append(n.val).append(',');
    ser(n.left, sb);
    ser(n.right, sb);
}

TreeNode deserialize(String data) {
    Deque<String> q = new ArrayDeque<>(Arrays.asList(data.split(",")));
    return des(q);
}

TreeNode des(Deque<String> q) {
    String v = q.poll();
    if (v.equals("#")) return null;
    TreeNode n = new TreeNode(Integer.parseInt(v));
    n.left = des(q);
    n.right = des(q);
    return n;
}`,
tc:"O(n)",sc:"O(n)",
why:"Each node is created once; the map gives O(1) split lookups. Without the map, scanning inorder for each root is O(n²) on skewed trees.",
traps:["Building the right subtree before the left breaks the preorder stream (from postorder you go right first).","Duplicate values break the value → index map.","Serialization without null markers can’t tell shapes apart."],
lc:[[105,"Construct Binary Tree from Preorder and Inorder Traversal","M","index map"],[106,"Construct Binary Tree from Inorder and Postorder Traversal","M","postorder from the end, right first"],[297,"Serialize and Deserialize Binary Tree","H","preorder with # markers"],[449,"Serialize and Deserialize BST","M","preorder + bounds, no markers"],[1008,"Construct Binary Search Tree from Preorder Traversal","M","bounds, O(n)"]]}
);}
