// Regression tests for high-severity defects found in 2.7.1. computeMidpoint,
// clusterPicker and phylopart are covered in metrics-test.js and
// clustering-fixes-test.js.
const tape = require("tape"),
  phylotree = require("../dist/phylotree");

const Phylotree = phylotree.phylotree;

// patristic distance between every pair of tips
function tipDistances(tree) {
  const bl = tree.branch_length_accessor;
  const tips = tree.getTips();
  const out = {};
  tips.forEach(a => {
    const up = new Map();
    let d = 0;
    for (let x = a; x; x = x.parent) {
      up.set(x, d);
      if (x.parent) d += bl(x);
    }
    tips.forEach(b => {
      if (a.data.name >= b.data.name) return;
      let e = 0;
      for (let x = b; x; x = x.parent) {
        if (up.has(x)) {
          out[a.data.name + "-" + b.data.name] = +(up.get(x) + e).toFixed(9);
          break;
        }
        if (x.parent) e += bl(x);
      }
    });
  });
  return out;
}

tape("reroot keeps every tip-to-tip distance", function(test) {
  [
    ["((A:1,B:2):3,(C:4,D:5):6);", "A"],
    ["((A:1,B:2):3,(C:4,D:5):6);", "D"],
    ["(A:1,B:2,(C:4,D:5):6);", "C"],
    ["(((A:1,B:1)X:1,C:1)Y:1,(D:1,E:1)Z:1);", "A"],
    ["((A:1,B:2)AB:3,(C:4,D:5)CD:6);", "CD"]
  ].forEach(function([newick, at]) {
    const tree = new Phylotree(newick);
    const before = tipDistances(tree);
    tree.reroot(tree.getNodeByName(at));
    test.deepEqual(tipDistances(tree), before, newick + " rerooted on " + at);
  });

  // with a fraction other than 0.5
  const tree = new Phylotree("(((A:1,B:1)X:1,C:1)Y:1,(D:1,E:1)Z:1);");
  const before = tipDistances(tree);
  tree.reroot(tree.getNodeByName("C"), 0.25);
  test.deepEqual(tipDistances(tree), before, "fraction 0.25");
  test.end();
});
