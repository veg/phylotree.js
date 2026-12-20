import * as _ from "underscore";

/*
 *Implements a linear time / space version of the Phylopart algorithm
 *Nature Communications volume 2, Article number: 321 (2011)
 *
 *@param tree                 -- the tree object 
 *
 *@param bootstrap_thresold -- value in [0,1] that sets the stringency of bootstrap support
 *
 *@param percentile threshold -- a value in 0-1, which is used to delineate how clusters
 *                               are defined; the actual criterion used is 
 *        [approximate] median pairwise distance in a cluster <= %-le of tree-wide distribution 
 *                               
 *@param missing_bootstrap_value -- if a branch is missing bootstrap support value, use this value instead
 *                    (1.0 by default)
 *                    
 *@param resolution -- the width of the bin for the histogram; by default is set to be the   
 *                     minimum of 0.001, branch length range / 100,
 *                     however, the maximum number of histogram bins is capped at 500 for 
 *                     performance reasons
 *                                 
 *@return an array of clusters, where cluster = 
 *{
 *    'root'              : [root node of cluster]
 *    'members'           : [list of leaf. nodes]
 *    'median'            : approximate median cluster distance,
 *    'bootstrap'         : bootstrap support at the root node
 *}                        
 */

import { default as pairwise_distances } from "../metrics/pairwise-distances";

function phylopart(
  tree,
  bootstrap_threshold,
  percentile_threshold,
  missing_bootstrap_value,
  resolution
) {
  // (the SLKP 20180817 TODO, pairwise distances computed as sums of
  // distances to the node, is addressed in the histogram pass below)
  missing_bootstrap_value = _.isNumber(missing_bootstrap_value)
    ? missing_bootstrap_value
    : 1;

  var leaf_count = pairwise_distances(tree);

  /** first, decide on the domain of branch lengths **/

  var core_node = tree.getRootNode().children[0];

  var min_bl = Number.MAX_VALUE,
    min_bl2 = Number.MAX_VALUE;

  if (!(percentile_threshold > 0 && percentile_threshold < 1)) {
    throw "Invalid percentile threshold in perform_phylopart";
  }

  tree.traverse_and_compute(function(n) {
    if (tree.isLeafNode(n)) {
      if (n.cot_computed_length < min_bl) {
        if (min_bl < min_bl2) {
          min_bl2 = min_bl;
        }
        min_bl = n.cot_computed_length;
      } else {
        if (n.cot_computed_length < min_bl2) {
          min_bl2 = n.cot_computed_length;
        }
      }
    }
  });

  min_bl += min_bl2;

  // pairwise distances are bounded below by the sum of two shortest terminal branches

  // compute the upper bound: the longest leaf-to-leaf distance. The longest
  // path through the first root child's branch, used before, can be shorter,
  // and every distance above it was clamped into the last bin.
  var max_path_length = 0;
  tree.traverse_and_compute(function(n) {
    if (tree.isLeafNode(n) && n.parent) {
      _.each(n.cot_path_to_leaves_above, function(v) {
        if (v + n.cot_computed_length > max_path_length) {
          max_path_length = v + n.cot_computed_length;
        }
      });
    }
  });
  if (!(max_path_length > 0)) {
    max_path_length =
      _.reduce(core_node.cot_path_to_leaves_below, function(c, n) { return n > c ? n : c; }, 0) +
      _.reduce(core_node.cot_path_to_leaves_above, function(c, n) { return n > c ? n : c; }, 0) +
      core_node.cot_computed_length;
  }

  var domain = max_path_length - min_bl;

  if (_.isUndefined(resolution)) {
    resolution = Math.min(1e-3, domain / 100);
  }

  var number_of_bins = ((domain / resolution) >> 0) + 1;
  if (number_of_bins > 500) {
    number_of_bins = 500;
    resolution = domain / number_of_bins;
  }

  var root_node = tree.getRootNode();

  /**
        for each internal node, a histogram of the pairwise distances between
        the leaves of its subtree.

        It used to add up d(n, a) + d(n, b) for every pair of leaves below n,
        which is their distance only when n is their most recent common
        ancestor; for two leaves of the same child it counted the path up to
        n and back down twice (the SLKP 20180817 TODO). Each pair is now
        binned once, at its MRCA, and a node's histogram is the sum of its
        children's histograms plus the pairs whose MRCA it is. That is also
        faster: every pair is visited once instead of once per ancestor.
    */

  var binOf = function(sum) {
    // clamp so that sums outside of [min_bl, max_path_length] stay in range
    return Math.min(
      Math.max(((sum - min_bl) / resolution) >> 0, 0),
      number_of_bins - 1
    );
  };

  tree.traverse_and_compute(function(n) {
    if (tree.isLeafNode(n)) {
      return;
    }
    n.histogram = new Array(number_of_bins);
    for (var i = 0; i < number_of_bins; i++) {
      n.histogram[i] = 0;
    }

    // distances from n to the leaves of each child
    var groups = n.children.map(function(c) {
      if (!tree.isLeafNode(c)) {
        for (var b = 0; b < number_of_bins; b++) {
          n.histogram[b] += c.histogram[b];
        }
      }
      return _.keys(c.cot_path_to_leaves_below).map(function(idx) {
        return n.cot_path_to_leaves_below[idx];
      });
    });

    for (var g1 = 0; g1 < groups.length; g1++) {
      for (var g2 = g1 + 1; g2 < groups.length; g2++) {
        for (var a = 0; a < groups[g1].length; a++) {
          for (var z = 0; z < groups[g2].length; z++) {
            n.histogram[binOf(groups[g1][a] + groups[g2][z])]++;
          }
        }
      }
    }

    n.leaf_count = _.reduce(groups, function(s, g) { return s + g.length; }, 0);
  });

  tree.traverse_and_compute(function(n) {
    delete n.cot_path_to_leaves_above;
    delete n.cot_path_to_leaves_below;
  });

  // compute the percentile distance cutoff

  var total_comparisons =
    (leaf_count - 1) * leaf_count / 2 * percentile_threshold;
  var bin_i = 0;
  for (
    ;
    bin_i < number_of_bins - 1 &&
    total_comparisons > root_node.histogram[bin_i];
    bin_i++
  ) {
    total_comparisons -= root_node.histogram[bin_i];
  }

  var median_threshold =
    min_bl +
    (bin_i +
      // the share of bin_i needed to reach the cutoff (this was
      // (h - total) / h, which mirrored the estimate inside the bin)
      total_comparisons /
        root_node.histogram[bin_i]) *
      resolution;

  var clusters = [];

  tree.traverse_and_compute(_.noop, "pre-order", null, function(n) {
    if (!tree.isLeafNode(n)) {
      var bs = _.isString(n.data.bootstrap_values)
        ? +n.data.bootstrap_values
        : NaN;
      // unlabeled ('' or NaN) support is treated as missing
      if (n.data.bootstrap_values === "" || _.isNaN(bs)) {
        bs = missing_bootstrap_value;
      }
      if (bs >= bootstrap_threshold) {
        var total_comparisons = n.leaf_count * (n.leaf_count - 1) * 0.25;

        var bin_i = 0;
        for (
          ;
          bin_i < number_of_bins - 1 && total_comparisons > n.histogram[bin_i];
          bin_i++
        ) {
          total_comparisons -= n.histogram[bin_i];
        }

        var my_median =
          min_bl +
          (bin_i +
            total_comparisons / n.histogram[bin_i]) *
            resolution;

        if (my_median <= median_threshold) {
          clusters.push({ root: n, median: my_median, bootstrap: bs });
          return true;
        }
      }
    }
    return false;
  });

  tree.traverse_and_compute(function(n) {
    if (!tree.isLeafNode(n)) {
      if ("histogram" in n) {
        delete n.histogram;
        delete n.leaf_count;
      }
    }
  });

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

export default phylopart;
