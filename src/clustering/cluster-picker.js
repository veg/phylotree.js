import * as _ from "underscore";

/**
 * Implements a linear time / space version of the Cluster picker algorithm
 * 
 * @param tree -- the tree object 
 * @param bootstrap_thresold -- value in [0,1] that sets the stringency of bootstrap support
 * @param diameter_threshold -- value >=0 that defines the maximum allowable pairwise distance in a cluster
 * @param root_node -- if specified, traverse the tree starting here (useful for only looking at parts of the tree),
 * tree root by default
 * @param missing_bootstrap_value -- if a branch is missing bootstrap support value, use this value instead
 *                   (1.0 by default)
 *                                 
 * @return an array of clusters, where cluster = 
 * \{
 *    'root'   : [root node of cluster],
 *    'members' : [list of leaf. nodes],
 *    'diameter' : max distance in the cluster,
 *    'bootstrap' : bootstrap support at the root node
 * \}                        
 */
function clusterPicker(
  tree,
  bootstrap_threshold,
  diameter_threshold,
  root_node,
  missing_bootstrap_value
) {
  // numeric strings are accepted, as before
  bootstrap_threshold = +bootstrap_threshold;
  diameter_threshold = +diameter_threshold;

  // Infinity is a valid "no limit" diameter
  if (Number.isNaN(bootstrap_threshold)) {
    throw "clusterPicker requires a numeric bootstrap threshold";
  }
  if (Number.isNaN(diameter_threshold) || diameter_threshold < 0) {
    throw "clusterPicker requires a numeric diameter threshold >= 0";
  }

  root_node = root_node || tree.getRootNode();
  missing_bootstrap_value = _.isNumber(missing_bootstrap_value)
    ? missing_bootstrap_value
    : 1;

  // perform a bottom-up pass of the tree where each node receives
  //   max_path_length: the longest path from the node down to a leaf
  //   _diameter: the largest distance between two leaves of its subtree.
  // The diameter is either inside one child's subtree, or the sum of the two
  // longest child paths (child path + child branch). Summing the paths of
  // all children overstated it at polytomies, and looking only at paths
  // through the node missed long pairs inside one child.
  let bl = tree.branch_length_accessor;

  // initialize member variables
  tree.traverse_and_compute(function(n) {
    if (n.parent) {
      n._computed_length = bl(n);
      if (!_.isNumber(n._computed_length)) {
        throw "clusterPicker cannot be run on trees with missing branch lengths";
      }
    }
    n.max_path_length = 0;
    n._diameter = 0;
  });

  tree.traverse_and_compute(function(n) {
    if (!n.children) return;
    let first = -Infinity,
      second = -Infinity,
      inner = 0;
    n.children.forEach(function(c) {
      const down = c.max_path_length + c._computed_length;
      if (down > first) {
        second = first;
        first = down;
      } else if (down > second) {
        second = down;
      }
      inner = Math.max(inner, c._diameter);
    });
    n.max_path_length = Math.max(0, first);
    // a single child adds no new pair of leaves
    n._diameter = second > -Infinity ? Math.max(inner, first + second) : inner;
  });

  var clusters = [];

  tree.traverse_and_compute(_.noop, "pre-order", root_node, function(n) {
    if (!tree.isLeafNode(n)) {
      var bs = _.isString(n.data.bootstrap_values)
        ? +n.data.bootstrap_values
        : NaN;
      // unlabeled ('' or NaN) support is treated as missing
      if (n.data.bootstrap_values === "" || _.isNaN(bs)) {
        bs = missing_bootstrap_value;
      }

      if (bs >= bootstrap_threshold) {
        var my_diameter = n._diameter;

        if (my_diameter <= diameter_threshold) {
          clusters.push({ root: n, diameter: my_diameter, bootstrap: bs });
          return true;
        }
      }
    }

    return false;
  });

  // clean up member variables
  tree.traverse_and_compute(
    function(n) {
      delete n._computed_length;
      delete n.max_path_length;
      delete n._diameter;
    },
    "post-order"
  );

  _.each(clusters, function(cluster) {
    cluster["members"] = [];
    tree.traverse_and_compute(
      function(n) {
        if (tree.isLeafNode(n)) {
          cluster["members"].push(n);
        }
      },
      "post-order",
      cluster["root"]
    );
  });

  return clusters;
}

export default clusterPicker;
