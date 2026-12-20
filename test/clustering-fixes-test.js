var fs = require("fs");

var tape = require("tape"),
  phylotree = require("../dist/phylotree");

tape("clusterPicker honors setBranchLength", function(test) {
  let tree = new phylotree.phylotree("((A:1,B:1)0.95:1,(C:1,D:1)0.95:1);");
  test.ok(phylotree.clusterPicker(tree, 0.9, 2.5).length > 0);
  tree.setBranchLength(function() {
    return 100;
  });
  test.equal(phylotree.clusterPicker(tree, 0.9, 2.5).length, 0);
  test.end();
});

tape("clusterPicker treats unlabeled support as missing", function(test) {
  let tree = new phylotree.phylotree("((A:1,B:1):1,(C:1,D:1):1);");
  let clusters = phylotree.clusterPicker(tree, 0.9, 2.5);
  test.ok(clusters.length > 0);
  clusters.forEach(function(c) {
    test.equal(c.bootstrap, 1);
  });
  test.equal(phylotree.clusterPicker(tree, 0.9, 2.5, null, 0).length, 0);
  test.end();
});

tape("clusterPicker validates thresholds", function(test) {
  let tree = new phylotree.phylotree("((A:1,B:1):1,(C:1,D:1):1);");
  test.throws(function() {
    phylotree.clusterPicker(tree, {
      bootstrap_threshold: 0.9,
      distance_threshold: 0.045
    });
  });
  test.throws(function() {
    phylotree.clusterPicker(tree, 0.9, "wide");
  });
  test.doesNotThrow(function() {
    phylotree.clusterPicker(tree, "0.9", "0.5"); // numeric strings are coerced
  });
  test.throws(function() {
    phylotree.clusterPicker(tree, 0.9, -1);
  });
  test.throws(function() {
    phylotree.clusterPicker(tree, NaN, 1);
  });
  test.end();
});

tape("phylopart median stays finite", function(test) {
  let tree = new phylotree.phylotree(
    "((A:1,B:1):0.01,((C:5,D:5):1,(E:5,F:5):1):0.01,G:1);"
  );
  let clusters = phylotree.phylopart(tree, 0.5, 0.5);
  test.ok(clusters.length > 0);
  clusters.forEach(function(c) {
    test.ok(isFinite(c.median), "median is finite");
  });
  test.end();
});

tape("phylopart includes all root path segments", function(test) {
  let eu = new phylotree.phylotree(
    String(fs.readFileSync(__dirname + "/data/EU3031.txt"))
  );
  // 300 with sums of distances to each node instead of pairwise distances
  test.equal(phylotree.phylopart(eu, 0.9, 0.045).length, 288);
  test.end();
});

tape("phylopart bins pairwise distances, not distances summed through the node", function(test) {
  // X = ((A,B,C,D):5,E): the six pairs inside (A,B,C,D) are 2 apart, the four
  // pairs with E are 7 apart, so X's median pairwise distance is 2. Summing
  // the distances from X counted the inner pairs as 6 + 6 = 12.
  let tree = new phylotree.phylotree(
    "(((A:1,B:1,C:1,D:1)90:5,E:1)95:1,((F:20,G:20)90:1,H:20)90:1);"
  );
  // the unlabelled root counts as unsupported (missing value 0)
  let clusters = phylotree.phylopart(tree, 0.5, 0.5, 0, 0.01);
  let x = clusters.find(c => c.members.length === 5);
  test.ok(x, "X is a cluster");
  // within one histogram bin (500 bins over the 40-unit range: 0.08)
  test.ok(x && Math.abs(x.median - 2) <= 0.1, "median " + (x && x.median));
  test.end();
});

tape("clusterPicker finds the diameter inside one child and at polytomies", function(test) {
  // (A,B) are 20 apart: the clade ((A,B),C) is not a cluster under 15
  let t1 = new phylotree.phylotree("(((A:10,B:10)90:0.1,C:0.1)95:1,D:30);");
  test.notOk(
    phylotree.clusterPicker(t1, 0, 15).some(c => c.members.length === 3),
    "((A,B),C) rejected"
  );
  // a polytomy of three 1-length tips has diameter 2, not 3
  let t2 = new phylotree.phylotree("((A:1,B:1,C:1)99:5,D:20);");
  let c2 = phylotree.clusterPicker(t2, 0, 2.5);
  test.ok(c2.some(c => c.members.length === 3 && c.diameter === 2), "polytomy accepted");
  test.end();
});

tape("clusterPicker accepts an unbounded diameter", function(test) {
  let tree = new phylotree.phylotree("((A:1,B:1):1,(C:1,D:1):1);");
  test.doesNotThrow(function() {
    phylotree.clusterPicker(tree, 0, Infinity);
  });
  test.end();
});
