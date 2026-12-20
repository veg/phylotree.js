/**
 * Compute midpoint of a phylogenetic tree
 *
 * The midpoint is the point halfway along the longest path between two tips
 * (the tree's diameter). That path does not have to pass through the current
 * root, so it is found on the unrooted tree: the tip farthest from any tip is
 * one end of a longest path, and the tip farthest from it is the other end.
 *
 * @param {Object} tree -- the phylotree.js tree object
 * @return {Object} the calculated midpoint to root on: the node whose branch
 *  (to its parent) holds the midpoint, and where on that branch it is, as a
 *  fraction of the branch measured from the node, the form reroot() takes;
 *  { location: root_node, breakpoint: 0 } when the root is the midpoint
 *
 */
export function computeMidpoint(tree) {
  if (!tree.hasBranchLengths()) {
    throw "Center of tree calculation cannot be performed on trees that do not have fully specified branch lengths";
  }

  var bl = tree.branch_length_accessor;
  var root_node = tree.getRootNode();
  var tips = tree.getTips();

  if (tips.length < 2) {
    return { location: root_node, breakpoint: 0 };
  }

  // length of the branch between a node and its parent
  function edge(node) {
    var l = bl(node);
    return Number.isFinite(l) ? l : 0;
  }

  // distances from `start` to every node, walking the tree as an undirected
  // graph; returns [farthest tip, distance map]
  function farthestTip(start) {
    var dist = new Map([[start, 0]]),
      stack = [start],
      best = start;
    while (stack.length) {
      var n = stack.pop(),
        d = dist.get(n),
        next = (n.children || []).map(function(c) {
          return [c, d + edge(c)];
        });
      if (n.parent) {
        next.push([n.parent, d + edge(n)]);
      }
      next.forEach(function(p) {
        if (!dist.has(p[0])) {
          dist.set(p[0], p[1]);
          stack.push(p[0]);
        }
      });
      if (!n.children && dist.get(n) > dist.get(best)) {
        best = n;
      }
    }
    return [best, dist];
  }

  var u = farthestTip(tips[0])[0];
  var found = farthestTip(u),
    v = found[0],
    diameter = found[1].get(v);

  if (!(diameter > 0)) {
    return { location: root_node, breakpoint: 0 };
  }

  // path u -> lca -> v
  var up_from_u = u.ancestors(),
    on_u_path = new Set(up_from_u),
    lca = v.ancestors().find(function(n) {
      return on_u_path.has(n);
    });

  var remaining = diameter / 2;

  // up from u to the lca: the midpoint is `remaining` above the lower node
  for (var x = u; x !== lca; x = x.parent) {
    var lx = edge(x);
    if (remaining <= lx) {
      if (remaining === lx && x.parent === root_node) {
        return { location: root_node, breakpoint: 0 };
      }
      return { location: x, breakpoint: lx > 0 ? remaining / lx : 0 };
    }
    remaining -= lx;
  }

  // down from the lca to v: walk the edges in order from the lca
  var down = [];
  for (var y = v; y !== lca; y = y.parent) {
    down.unshift(y);
  }
  for (var i = 0; i < down.length; i++) {
    var ly = edge(down[i]);
    if (remaining <= ly) {
      if (remaining === 0 && down[i].parent === root_node) {
        return { location: root_node, breakpoint: 0 };
      }
      return {
        location: down[i],
        breakpoint: ly > 0 ? (ly - remaining) / ly : 0
      };
    }
    remaining -= ly;
  }

  return { location: root_node, breakpoint: 0 };
}
