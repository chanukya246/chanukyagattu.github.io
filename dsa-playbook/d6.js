{const R=String.raw;(window.P=window.P||[]).push(
/* ================= STAGE 8 — BACKTRACKING ================= */
{id:"bt-subsets",s:8,c:"Backtracking",n:"Subsets",g:"Every node of the choice tree is an answer",pri:"Core",
use:["‘all subsets / power set’","Choose or skip each element","Subsets with duplicates in the input (no duplicate subsets)"],
not:"Only the count or the best subset is needed: DP or bitmask enumeration, not listing.",
idea:"Build subsets in index order: at each level, choose the next element from position `start` onward, so each subset is generated in exactly one order. Record the path at every node, not only at leaves. With duplicates, sort first and skip a value equal to its left neighbour at the same depth: picking either copy first would produce the same branch.",
inv:"`path` is a strictly increasing choice of indices; every recursive call records a distinct subset.",
ps:R`sort a                                   // only needed for the duplicates variant
backtrack(start, path):
    record copy(path)                    // every node is a subset
    for i in start .. n-1:
        if i > start and a[i] == a[i-1]: continue   // dup at the same depth
        path.add(a[i])
        backtrack(i + 1, path)           // i + 1: each element used once
        path.removeLast()                // undo the choice`,
java:R`List<List<Integer>> subsetsWithDup(int[] a) {
    Arrays.sort(a);
    List<List<Integer>> res = new ArrayList<>();
    subsetsBT(a, 0, new ArrayList<>(), res);
    return res;
}

void subsetsBT(int[] a, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));                      // copy, never the live list
    for (int i = start; i < a.length; i++) {
        if (i > start && a[i] == a[i - 1]) continue;     // remove for distinct input (LC 78)
        path.add(a[i]);
        subsetsBT(a, i + 1, path, res);
        path.remove(path.size() - 1);
    }
}

List<List<Integer>> subsetsBitmask(int[] a) {            // iterative: mask bits = chosen
    List<List<Integer>> res = new ArrayList<>();
    for (int mask = 0; mask < (1 << a.length); mask++) {
        List<Integer> s = new ArrayList<>();
        for (int i = 0; i < a.length; i++) if ((mask >> i & 1) == 1) s.add(a[i]);
        res.add(s);
    }
    return res;
}`,
tc:"O(n · 2ⁿ)",sc:"O(n) recursion (output excluded)",
why:"There are 2ⁿ subsets (each element in or out) and copying each costs up to n. Recursion depth is at most n.",
traps:["Adding `path` instead of a copy: every entry ends up as the same empty list.","The duplicate skip is `i > start`, not `i > 0`: it should only skip at the same depth.","Forgetting to sort before the duplicate skip."],
lc:[[78,"Subsets","M","record at every node"],[90,"Subsets II","M","sort + skip same depth"],[784,"Letter Case Permutation","M","branch only on letters"],[1863,"Sum of All Subset XOR Totals","E","include / exclude"]]},

{id:"bt-perm",s:8,c:"Backtracking",n:"Permutations",g:"used[] marks what’s taken; record at full length",pri:"Core",
use:["‘all orderings / arrangements’","Permutations with duplicate values"],
not:"Only the next permutation in order: the O(n) next-permutation algorithm.",
idea:"At every position any unused element can go next, so loop over all indices and skip the used ones. For duplicates: sort, and use a copy only if its identical left neighbour is already used. That forces identical values to appear in left-to-right order, so each distinct arrangement is generated exactly once.",
inv:"`path` holds distinct indices; used[i] is true exactly for the indices in path.",
ps:R`sort a
backtrack(path):
    if len(path) == n: record copy(path); return
    for i in 0 .. n-1:
        if used[i]: continue
        if i > 0 and a[i] == a[i-1] and not used[i-1]: continue   // dup rule
        used[i] = true; path.add(a[i])
        backtrack(path)
        path.removeLast(); used[i] = false`,
java:R`List<List<Integer>> permuteUnique(int[] a) {
    Arrays.sort(a);
    List<List<Integer>> res = new ArrayList<>();
    permBT(a, new boolean[a.length], new ArrayList<>(), res);
    return res;
}

void permBT(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == a.length) { res.add(new ArrayList<>(path)); return; }
    for (int i = 0; i < a.length; i++) {
        if (used[i]) continue;
        if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;   // drop for distinct input
        used[i] = true;
        path.add(a[i]);
        permBT(a, used, path, res);
        path.remove(path.size() - 1);
        used[i] = false;
    }
}

void nextPermutation(int[] a) {                     // LC 31: in place, O(n)
    int i = a.length - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;         // first drop from the right
    if (i >= 0) {
        int j = a.length - 1;
        while (a[j] <= a[i]) j--;                   // smallest bigger value on the right
        int t = a[i]; a[i] = a[j]; a[j] = t;
    }
    for (int l = i + 1, r = a.length - 1; l < r; l++, r--) { int t = a[l]; a[l] = a[r]; a[r] = t; }
}`,
tc:"O(n · n!)",sc:"O(n)",
why:"There are n! permutations, each copied in O(n). The recursion tree has about e·n! nodes, so building is O(n·n!) as well.",
traps:["Forgetting to reset used[i] after the call.","The duplicate rule needs `!used[i − 1]`; using `used[i − 1]` also works but explores far more dead branches.","n! grows fast: n = 10 already gives 3.6 million results."],
lc:[[46,"Permutations","M","used[] array"],[47,"Permutations II","M","sorted dup rule"],[31,"Next Permutation","M","not backtracking: in-place step"],[60,"Permutation Sequence","H","factorial number system"]]},

{id:"bt-comb",s:8,c:"Backtracking",n:"Combinations & combination sum",g:"start index + remaining target; i to reuse, i+1 for once",pri:"Core",
use:["Choose k of n","Combinations that sum to a target, with or without reusing elements","Letter combinations of a phone number"],
not:"Count only: knapsack DP is far faster than listing.",
idea:"Same skeleton as subsets, with a stop condition. Recursing with `i` lets the same element be picked again (unbounded); `i + 1` uses each once. After sorting, once a[i] exceeds the remaining target, every later value does too, so `break` prunes the rest of the loop.",
inv:"`remain` = target − sum(path), and path is non-decreasing in index.",
ps:R`sort a
backtrack(start, remain, path):
    if remain == 0: record copy(path); return
    for i in start .. n-1:
        if a[i] > remain: break                    // sorted: nothing later fits
        if i > start and a[i] == a[i-1]: continue  // only when each element is used once
        path.add(a[i])
        backtrack(i, remain - a[i], path)          // i: reuse allowed; i + 1: once
        path.removeLast()`,
java:R`List<List<Integer>> combinationSum(int[] a, int target) {      // reuse allowed (LC 39)
    Arrays.sort(a);
    List<List<Integer>> res = new ArrayList<>();
    combBT(a, 0, target, new ArrayList<>(), res);
    return res;
}

void combBT(int[] a, int start, int remain, List<Integer> path, List<List<Integer>> res) {
    if (remain == 0) { res.add(new ArrayList<>(path)); return; }
    for (int i = start; i < a.length; i++) {
        if (a[i] > remain) break;                            // pruning
        path.add(a[i]);
        combBT(a, i, remain - a[i], path, res);              // ADAPT: i + 1 + dup skip for LC 40
        path.remove(path.size() - 1);
    }
}

List<List<Integer>> combine(int n, int k) {                  // choose k of 1..n
    List<List<Integer>> res = new ArrayList<>();
    chooseBT(1, n, k, new ArrayList<>(), res);
    return res;
}

void chooseBT(int start, int n, int k, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == k) { res.add(new ArrayList<>(path)); return; }
    for (int i = start; i <= n - (k - path.size()) + 1; i++) {   // leave room for the rest
        path.add(i);
        chooseBT(i + 1, n, k, path, res);
        path.remove(path.size() - 1);
    }
}`,
tc:"O(k · C(n, k)) · exponential for sums",sc:"O(target / min) or O(k) depth",
why:"Combinations: C(n, k) results, each copied in O(k). Combination sum has no tight closed form: the tree depth is at most target / min(a) and branching up to n, so it is exponential; pruning on sorted input cuts it heavily in practice.",
traps:["Mixing up `i` and `i + 1` silently changes ‘reuse’ semantics.","`continue` instead of `break` for the pruning check wastes the benefit of sorting.","Starting the loop at 0 instead of `start` produces permutations of the same combination."],
lc:[[77,"Combinations","M","upper bound leaves room"],[39,"Combination Sum","M","recurse with i"],[40,"Combination Sum II","M","i + 1, skip dups"],[216,"Combination Sum III","M","k numbers from 1..9"],[17,"Letter Combinations of a Phone Number","M","one level per digit"]]},

{id:"bt-paren",s:8,c:"Backtracking",n:"Generate parentheses (constraint counting)",g:"Branch only while counts keep the string valid",pri:"High",
use:["Generate every valid string under counting rules","Restore IP addresses, remove invalid parentheses"],
not:"Only the count: Catalan numbers or DP.",
idea:"Don’t generate everything and filter. Add ‘(’ only while open < n, and ‘)’ only while close < open. Every leaf you reach is then valid, so no work is wasted on invalid strings.",
inv:"At every node, close ≤ open ≤ n.",
ps:R`backtrack(path, open, close):
    if len(path) == 2n: record path; return
    if open < n:     backtrack(path + "(", open + 1, close)
    if close < open: backtrack(path + ")", open, close + 1)`,
java:R`List<String> generateParenthesis(int n) {
    List<String> res = new ArrayList<>();
    genBT(new StringBuilder(), 0, 0, n, res);
    return res;
}

void genBT(StringBuilder sb, int open, int close, int n, List<String> res) {
    if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
    if (open < n) {
        sb.append('(');
        genBT(sb, open + 1, close, n, res);
        sb.deleteCharAt(sb.length() - 1);            // undo
    }
    if (close < open) {
        sb.append(')');
        genBT(sb, open, close + 1, n, res);
        sb.deleteCharAt(sb.length() - 1);
    }
}`,
tc:"O(4ⁿ / √n)",sc:"O(n)",
why:"The number of valid strings is the nth Catalan number, about 4ⁿ / (n^1.5 · √π), and each costs O(n) to build and copy, giving about 4ⁿ/√n.",
traps:["`close < n` instead of `close < open` produces invalid strings such as ‘())(’.","Using String concatenation is fine but allocates on every call; StringBuilder + undo avoids that."],
lc:[[22,"Generate Parentheses","M","open / close counters"],[93,"Restore IP Addresses","M","4 parts, each 0..255, no leading zeros"],[301,"Remove Invalid Parentheses","H","BFS by removals, or DFS with counts"]]},

{id:"bt-grid",s:8,c:"Backtracking",n:"Grid backtracking (word search)",g:"Mark the cell, explore 4 ways, unmark on the way back",pri:"Core",
use:["Find a word or path in a grid without reusing cells","Paths that must visit cells under constraints","Collect gold, unique paths visiting every cell"],
not:"Shortest path or reachability: BFS, where cells don’t need to be unmarked.",
idea:"Unlike flood fill, a cell used on one path may be needed by a different path, so it must be freed again. Mark the cell when you step onto it, explore the neighbours, then restore it. Stop a branch as soon as the next letter doesn’t match.",
inv:"Marked cells are exactly the cells on the current path.",
ps:R`exists(r, c, k):                     // matching word[k] at (r, c)
    if out of bounds or grid[r][c] != word[k]: return false
    if k == len(word) - 1: return true
    tmp = grid[r][c]; grid[r][c] = '#'   // mark
    found = any exists(nr, nc, k + 1) for 4 neighbours
    grid[r][c] = tmp                     // unmark
    return found`,
java:R`boolean exist(char[][] board, String word) {
    for (int r = 0; r < board.length; r++)
        for (int c = 0; c < board[0].length; c++)
            if (wsDfs(board, word, r, c, 0)) return true;
    return false;
}

boolean wsDfs(char[][] b, String w, int r, int c, int k) {
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length || b[r][c] != w.charAt(k)) return false;
    if (k == w.length() - 1) return true;
    char tmp = b[r][c];
    b[r][c] = '#';                                          // mark as used on this path
    boolean found = wsDfs(b, w, r + 1, c, k + 1) || wsDfs(b, w, r - 1, c, k + 1)
                 || wsDfs(b, w, r, c + 1, k + 1) || wsDfs(b, w, r, c - 1, k + 1);
    b[r][c] = tmp;                                          // always restore
    return found;
}`,
tc:"O(m·n·3ᴸ)",sc:"O(L)",
why:"Up to m·n starting cells; from each, the first step has 4 options and every later step at most 3 (you can’t go back), for a word of length L. Recursion depth is L.",
traps:["Returning before restoring the cell leaves the board corrupted (return after unmarking).","A separate visited array works too but costs O(mn) memory.","Word Search II: run one DFS with a trie of all words instead of one search per word."],
lc:[[79,"Word Search","M","mark / unmark"],[212,"Word Search II","H","trie-guided DFS"],[1219,"Path with Maximum Gold","M","max over all paths"],[980,"Unique Paths III","H","must visit every empty cell"]]},

{id:"nqueens",s:8,c:"Backtracking",n:"N-Queens (constraint sets & pruning)",g:"O(1) conflict checks with column and diagonal sets",pri:"High",
use:["Placement puzzles with attack or conflict rules","Sudoku solving","Any search where cheap constraint checks prune early"],
not:"Only one solution is needed and a construction is known.",
idea:"Place one queen per row, so rows never conflict. A queen at (r, c) blocks column c, diagonal r − c and anti-diagonal r + c. Keeping three boolean arrays makes the safety check O(1), and invalid branches are cut the moment a conflict appears.",
inv:"Rows 0..r−1 each hold one queen, and no two queens share a column or diagonal.",
ps:R`place(r):
    if r == n: record board; return
    for c in 0 .. n-1:
        if col[c] or diag[r - c + n - 1] or anti[r + c]: continue
        set all three; board[r][c] = 'Q'
        place(r + 1)
        unset all three; board[r][c] = '.'`,
java:R`List<List<String>> solveNQueens(int n) {
    List<List<String>> res = new ArrayList<>();
    char[][] b = new char[n][n];
    for (char[] row : b) Arrays.fill(row, '.');
    placeQ(0, n, b, new boolean[n], new boolean[2 * n - 1], new boolean[2 * n - 1], res);
    return res;
}

void placeQ(int r, int n, char[][] b, boolean[] col, boolean[] diag, boolean[] anti,
            List<List<String>> res) {
    if (r == n) {
        List<String> snap = new ArrayList<>();
        for (char[] row : b) snap.add(new String(row));
        res.add(snap);
        return;
    }
    for (int c = 0; c < n; c++) {
        int d = r - c + n - 1, a = r + c;            // shift r - c into 0..2n-2
        if (col[c] || diag[d] || anti[a]) continue;
        col[c] = diag[d] = anti[a] = true;
        b[r][c] = 'Q';
        placeQ(r + 1, n, b, col, diag, anti, res);
        b[r][c] = '.';
        col[c] = diag[d] = anti[a] = false;
    }
}`,
tc:"O(n!) upper bound",sc:"O(n²) board · O(n) sets",
why:"Row 0 has n choices, row 1 at most n − 1 safe columns, and so on, so the search tree is bounded by n!. Pruning makes the real count much smaller (n = 8 explores about 2,000 nodes).",
traps:["r − c is negative without the + n − 1 offset.","Copying the board at every node instead of only at solutions.","Sudoku: the box index is (r / 3) * 3 + c / 3."],
lc:[[51,"N-Queens","H","three constraint arrays"],[52,"N-Queens II","H","count only"],[37,"Sudoku Solver","H","row / col / box sets"]]},

{id:"bt-memo",s:8,c:"Backtracking",n:"Backtracking + memoization",g:"Same subproblem twice? Cache by its state (top-down DP)",pri:"Core",
use:["The recursion revisits the same state (index, remaining) from different paths","Word break: can s[i:] be segmented?","Target sum, decode ways, any choice tree with overlapping states"],
not:"Every path is a distinct answer you must list, and states don’t repeat (permutations): memoizing gains nothing.",
idea:"Backtracking explores a tree of choices. If the future from a node depends only on a small state (an index, a remaining amount), many branches lead to identical subtrees. Cache the result per state and each subtree is solved once. This is top-down dynamic programming: the step from exponential to polynomial.",
inv:"memo[state], once set, is the final answer for that state.",
ps:R`memo = {}
solve(state):
    if state is a base case: return base
    if state in memo: return memo[state]
    res = combine over choices c: solve(next(state, c))
    memo[state] = res
    return res`,
java:R`boolean wordBreak(String s, List<String> words) {
    return canBreak(s, 0, new HashSet<>(words), new Boolean[s.length() + 1]);
}

boolean canBreak(String s, int i, Set<String> dict, Boolean[] memo) {
    if (i == s.length()) return true;
    if (memo[i] != null) return memo[i];                 // Boolean[]: null = not computed
    for (int j = i + 1; j <= s.length(); j++) {
        if (dict.contains(s.substring(i, j)) && canBreak(s, j, dict, memo)) return memo[i] = true;
    }
    return memo[i] = false;
}

List<String> wordBreakII(String s, List<String> words) {  // list all sentences, memo by index
    return sentences(s, 0, new HashSet<>(words), new HashMap<>());
}

List<String> sentences(String s, int i, Set<String> dict, Map<Integer, List<String>> memo) {
    if (memo.containsKey(i)) return memo.get(i);
    List<String> res = new ArrayList<>();
    if (i == s.length()) { res.add(""); return res; }
    for (int j = i + 1; j <= s.length(); j++) {
        String w = s.substring(i, j);
        if (!dict.contains(w)) continue;
        for (String rest : sentences(s, j, dict, memo)) res.add(rest.isEmpty() ? w : w + " " + rest);
    }
    memo.put(i, res);
    return res;
}

int findTargetSumWays(int[] a, int target) {             // memo key = (index, sum)
    return ways(a, 0, 0, target, new HashMap<>());
}

int ways(int[] a, int i, int sum, int target, Map<String, Integer> memo) {
    if (i == a.length) return sum == target ? 1 : 0;
    String key = i + ":" + sum;
    Integer cached = memo.get(key);
    if (cached != null) return cached;
    int res = ways(a, i + 1, sum + a[i], target, memo) + ways(a, i + 1, sum - a[i], target, memo);
    memo.put(key, res);
    return res;
}`,
tc:"O(states × work per state)",sc:"O(states)",
why:"Word Break: n + 1 states, each trying up to n end points with an O(n) substring: O(n³) (O(n²) with a length cap or a trie). Target Sum: n × (2·Σ + 1) states, O(1) each. Without memoization both are exponential (2ⁿ).",
traps:["Memo key must include EVERYTHING the future depends on.","boolean[] can’t distinguish ‘false’ from ‘not computed’: use Boolean[] or a separate visited array.","Word Break II output can be exponential; memoization only removes repeated subproblem work."],
lc:[[139,"Word Break","M","memo by index"],[140,"Word Break II","H","memo lists per index"],[494,"Target Sum","M","memo by (i, sum)"],[91,"Decode Ways","M","memo by index"],[472,"Concatenated Words","H","word break per word"]]}
);}
