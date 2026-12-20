// Regression tests for high-severity defects found in 2.7.1. computeMidpoint,
// clusterPicker and phylopart are covered in metrics-test.js and
// clustering-fixes-test.js.
const tape = require("tape"),
  { JSDOM } = require("jsdom"),
  fs = require("fs"),
  os = require("os"),
  path = require("path"),
  { execFileSync } = require("child_process"),
  phylotree = require("../dist/phylotree");

const Phylotree = phylotree.phylotree;

function setupDom() {
  const dom = new JSDOM('<!DOCTYPE html><div id="tree"></div>');
  const saved = {};
  ["window", "document", "CustomEvent"].forEach(function(name) {
    saved[name] = Object.getOwnPropertyDescriptor(global, name);
    Object.defineProperty(global, name, {
      value: name === "window" ? dom.window : dom.window[name],
      configurable: true,
      writable: true
    });
  });
  const proto = dom.window.SVGElement.prototype;
  proto.getBBox = function() {
    return { x: 0, y: 0, width: (this.textContent || "").length * 6, height: 10 };
  };
  proto.getComputedTextLength = function() {
    return (this.textContent || "").length * 6;
  };
  return function restore() {
    Object.keys(saved).forEach(function(name) {
      if (saved[name]) Object.defineProperty(global, name, saved[name]);
      else delete global[name];
    });
    dom.window.close();
  };
}

function render(tree, options) {
  const display = tree.render(
    Object.assign({ container: "#tree", brush: false, "show-menu": false }, options)
  );
  document.querySelector("#tree").appendChild(display.show());
  return display;
}

function click(element) {
  element.dispatchEvent(
    new window.MouseEvent("click", { bubbles: true, cancelable: true })
  );
}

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

tape("reroot keeps the display's listeners, stylers and settings", function(test) {
  const restore = setupDom();
  const tree = new Phylotree("((A:1,B:2):3,(C:4,D:5):6);");
  const display = render(tree, {});
  let rerooted = 0,
    clicks = 0;
  display.on("rerooted", () => rerooted++);
  display.on("nodeClick", () => clicks++);
  display.style_nodes(el => el.attr("data-styled", "yes"));
  display.nodeLabel(n => (n.data.name ? "L_" + n.data.name : ""));
  display.spacing_x(30);

  tree.reroot(tree.getNodeByName("A"));

  test.notEqual(tree.display, display, "a new display");
  test.equal(rerooted, 1, "rerooted is delivered");
  const label = document.querySelector("#tree g.node text");
  test.equal(label.textContent.slice(0, 2), "L_", "nodeLabel kept");
  test.equal(document.querySelector("#tree g.node").getAttribute("data-styled"), "yes", "style_nodes kept");
  test.equal(tree.display.spacing_x(), 30, "spacing kept");
  click(label);
  test.equal(clicks, 1, "nodeClick listener kept");
  restore();
  test.end();
});

tape("the menu's reroot does not redraw the detached display", function(test) {
  const restore = setupDom();
  const tree = new Phylotree("((A:1,B:2):3,(C:4,D:5):6);");
  const display = render(tree, { "show-menu": true });
  let oldUpdates = 0;
  const update = display.update.bind(display);
  display.update = function(...args) {
    oldUpdates++;
    return update(...args);
  };
  const label = [...document.querySelectorAll("#tree g.node text")].find(t => t.textContent === "A");
  click(label);
  const item = [...document.querySelectorAll("#tree a")].find(a => a.textContent === "Reroot on this node");
  click(item);
  test.notEqual(tree.display, display, "rerooted");
  test.equal(oldUpdates, 0, "no update() on the old display");
  restore();
  test.end();
});

// 48 tips at four depths, in a radial fit-to-size layout of 500 x 500
function renderRadialFitToSize() {
  const newick =
    "(" + Array.from({ length: 48 }, (_, i) => `t${i}:${(0.2 + (i % 4) * 0.1).toFixed(1)}`).join(",") + ");";
  const tree = new Phylotree(newick);
  const display = render(tree, {
    "is-radial": true,
    "align-tips": true,
    "top-bottom-spacing": "fit-to-size",
    "left-right-spacing": "fit-to-size",
    width: 500,
    height: 500
  });
  return { tree, display };
}

tape("radial fit-to-size: labels are rotated to their tip's angle", function(test) {
  const restore = setupDom();
  const { tree } = renderRadialFitToSize();
  let worst = 0;
  tree.getTips().forEach(t => {
    const fromLabel = t.text_angle - (t.text_align === "end" ? 180 : 0);
    const gap = Math.abs((((fromLabel - (t.angle * 180) / Math.PI) % 360) + 540) % 360 - 180);
    worst = Math.max(worst, gap);
  });
  test.ok(worst < 1e-6, "label rotation matches the tip's angle (worst gap " + worst + " degrees)");
  const angles = tree.getTips().map(t => (t.angle * 180) / Math.PI);
  test.ok(Math.max(...angles) - Math.min(...angles) > 340, "the tips go round the whole circle");
  restore();
  test.end();
});

tape("radial fit-to-size: update() keeps the size", function(test) {
  const restore = setupDom();
  const { display } = renderRadialFitToSize();
  const radius = display.radius;
  for (let i = 0; i < 4; i++) display.update();
  test.equal(display.radius, radius, "radius unchanged after 4 updates");
  restore();
  test.end();
});

tape("adding many nodes to a set redraws once", function(test) {
  const restore = setupDom();
  let k = 0;
  const balanced = d => (d === 0 ? `t${k++}:1` : `(${balanced(d - 1)},${balanced(d - 1)}):1`);
  const tree = new Phylotree(balanced(6) + ";");
  const display = render(tree, {
    "selection-mode": "multi-set",
    "selection-sets": [{ name: "FG", color: "red" }]
  });
  let updates = 0;
  display.on("rendered", () => updates++);
  display.addToSet(tree.selectAllDescendants(tree.getRootNode(), true, true), "FG");
  test.equal(updates, 1, "one update");
  test.equal(display.getSetMembers("FG").length, 126, "every node added");
  display.addToSet("t0", "FG");
  test.equal(updates, 2, "a single node still redraws");
  restore();
  test.end();
});

tape("initial-sets are applied with one redraw", function(test) {
  const restore = setupDom();
  const tree = new Phylotree("((A:1,B:2):1,(C:1,D:1):1);");
  const display = render(tree, {
    "selection-mode": "multi-set",
    "selection-sets": [{ name: "FG", color: "red" }],
    "initial-sets": { FG: ["A", "B", "C"] }
  });
  test.deepEqual(display.getSetMembers("FG").map(n => n.data.name).sort(), ["A", "B", "C"]);
  restore();
  test.end();
});

tape("NEXUS: [&...] comments with commas do not split nodes", function(test) {
  const nexus = `#NEXUS
begin trees;
  tree TREE1 = [&R] ((A[&height=1,height_95%_HPD={0.5,1.5}]:1,B[&height=1]:1)[&height=2,posterior=1]:1,C[&height=1]:2);
end;`;
  const tree = new Phylotree(nexus, { type: "nexus" });
  test.deepEqual(tree.getTips().map(n => n.data.name).sort(), ["A", "B", "C"]);
  test.equal(tree.branch_length_accessor(tree.getNodeByName("C")), 2, "lengths kept");

  // a quoted label may still contain [ ... ]
  const quoted = new Phylotree(
    "#NEXUS\nbegin trees;\n  tree T = ('A [x]':1,B:1);\nend;",
    { type: "nexus" }
  );
  test.deepEqual(quoted.getTips().map(n => n.data.name).sort(), ["A [x]", "B"]);
  test.end();
});

tape("tag-branches -s all: a node is tagged only when all its leaves are", function(test) {
  const file = path.join(os.tmpdir(), "phylotree-tag-all-" + process.pid + ".nwk");
  fs.writeFileSync(file, "(((FG_a:1,FG_b:1):1,bg_c:1):1,(bg_d:1,bg_e:1):1);");
  try {
    const out = execFileSync(
      process.execPath,
      [path.join(__dirname, "../bin/phylotree-tag.js"), file, "-p", "FG", "-t", "Foreground", "-s", "all"],
      { encoding: "utf8" }
    ).trim();
    test.ok(/\(FG_a\{Foreground\}:1,FG_b\{Foreground\}:1\)\{Foreground\}/.test(out), "(FG_a,FG_b) tagged: " + out);
    test.ok(/bg_c:1\):1/.test(out), "((FG_a,FG_b),bg_c) not tagged: " + out);
  } finally {
    fs.unlinkSync(file);
  }
  test.end();
});
