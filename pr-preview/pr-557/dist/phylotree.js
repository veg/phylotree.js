(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports, require('underscore')) :
  typeof define === 'function' && define.amd ? define(['exports', 'underscore'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.phylotree = global.phylotree || {}, global._));
})(this, (function (exports, _) { 'use strict';

  function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
      Object.keys(e).forEach(function (k) {
        if (k !== 'default') {
          var d = Object.getOwnPropertyDescriptor(e, k);
          Object.defineProperty(n, k, d.get ? d : {
            enumerable: true,
            get: function () { return e[k]; }
          });
        }
      });
    }
    n.default = e;
    return Object.freeze(n);
  }

  var ___namespace = /*#__PURE__*/_interopNamespaceDefault(_);

  // https://d3js.org/d3-array/ v3.2.5 Copyright 2010-2026 Mike Bostock
  function ascending$1(a, b) {
    return a == null || b == null ? NaN : a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
  }

  function descending(a, b) {
    return a == null || b == null ? NaN
      : b < a ? -1
      : b > a ? 1
      : b >= a ? 0
      : NaN;
  }

  function bisector(f) {
    let compare1, compare2, delta;

    // If an accessor is specified, promote it to a comparator. In this case we
    // can test whether the search value is (self-) comparable. We can’t do this
    // for a comparator (except for specific, known comparators) because we can’t
    // tell if the comparator is symmetric, and an asymmetric comparator can’t be
    // used to test whether a single value is comparable.
    if (f.length !== 2) {
      compare1 = ascending$1;
      compare2 = (d, x) => ascending$1(f(d), x);
      delta = (d, x) => f(d) - x;
    } else {
      compare1 = f === ascending$1 || f === descending ? f : zero$1;
      compare2 = f;
      delta = f;
    }

    function left(a, x, lo = 0, hi = a.length) {
      if (lo < hi) {
        if (compare1(x, x) !== 0) return hi;
        do {
          const mid = (lo + hi) >>> 1;
          if (compare2(a[mid], x) < 0) lo = mid + 1;
          else hi = mid;
        } while (lo < hi);
      }
      return lo;
    }

    function right(a, x, lo = 0, hi = a.length) {
      if (lo < hi) {
        if (compare1(x, x) !== 0) return hi;
        do {
          const mid = (lo + hi) >>> 1;
          if (compare2(a[mid], x) <= 0) lo = mid + 1;
          else hi = mid;
        } while (lo < hi);
      }
      return lo;
    }

    function center(a, x, lo = 0, hi = a.length) {
      const i = left(a, x, lo, hi - 1);
      return i > lo && delta(a[i - 1], x) > -delta(a[i], x) ? i - 1 : i;
    }

    return {left, center, right};
  }

  function zero$1() {
    return 0;
  }

  function number$3(x) {
    return x === null ? NaN : +x;
  }

  const ascendingBisect = bisector(ascending$1);
  const bisectRight = ascendingBisect.right;
  bisector(number$3).center;

  const e10 = Math.sqrt(50),
      e5 = Math.sqrt(10),
      e2 = Math.sqrt(2);

  function tickSpec(start, stop, count) {
    const step = (stop - start) / Math.max(0, count),
        power = Math.floor(Math.log10(step)),
        error = step / Math.pow(10, power),
        factor = error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1;
    let i1, i2, inc;
    if (power < 0) {
      inc = Math.pow(10, -power) / factor;
      i1 = Math.round(start * inc);
      i2 = Math.round(stop * inc);
      if (i1 / inc < start) ++i1;
      if (i2 / inc > stop) --i2;
      inc = -inc;
    } else {
      inc = Math.pow(10, power) * factor;
      i1 = Math.round(start / inc);
      i2 = Math.round(stop / inc);
      if (i1 * inc < start) ++i1;
      if (i2 * inc > stop) --i2;
    }
    if (i2 < i1 && 0.5 <= count && count < 2) return tickSpec(start, stop, count * 2);
    return [i1, i2, inc];
  }

  function ticks(start, stop, count) {
    stop = +stop, start = +start, count = +count;
    if (!(count > 0)) return [];
    if (start === stop) return [start];
    const reverse = stop < start, [i1, i2, inc] = reverse ? tickSpec(stop, start, count) : tickSpec(start, stop, count);
    if (!(i2 >= i1)) return [];
    const n = i2 - i1 + 1, ticks = new Array(n);
    if (reverse) {
      if (inc < 0) for (let i = 0; i < n; ++i) ticks[i] = (i2 - i) / -inc;
      else for (let i = 0; i < n; ++i) ticks[i] = (i2 - i) * inc;
    } else {
      if (inc < 0) for (let i = 0; i < n; ++i) ticks[i] = (i1 + i) / -inc;
      else for (let i = 0; i < n; ++i) ticks[i] = (i1 + i) * inc;
    }
    return ticks;
  }

  function tickIncrement(start, stop, count) {
    stop = +stop, start = +start, count = +count;
    return tickSpec(start, stop, count)[2];
  }

  function tickStep(start, stop, count) {
    stop = +stop, start = +start, count = +count;
    const reverse = stop < start, inc = reverse ? tickIncrement(stop, start, count) : tickIncrement(start, stop, count);
    return (reverse ? -1 : 1) * (inc < 0 ? 1 / -inc : inc);
  }

  function max$1(values, valueof) {
    let max;
    if (valueof === undefined) {
      for (const value of values) {
        if (value != null
            && (max < value || (max === undefined && value >= value))) {
          max = value;
        }
      }
    } else {
      let index = -1;
      for (let value of values) {
        if ((value = valueof(value, ++index, values)) != null
            && (max < value || (max === undefined && value >= value))) {
          max = value;
        }
      }
    }
    return max;
  }

  // https://d3js.org/d3-axis/ v3.0.1 Copyright 2010-2026 Mike Bostock
  function identity$4(x) {
    return x;
  }

  var top = 1,
      epsilon$2 = 1e-6;

  function translateX(x) {
    return "translate(" + x + ",0)";
  }

  function number$2(scale) {
    return d => +scale(d);
  }

  function center(scale, offset) {
    offset = Math.max(0, scale.bandwidth() - offset * 2) / 2;
    if (scale.round()) offset = Math.round(offset);
    return d => +scale(d) + offset;
  }

  function entering() {
    return !this.__axis;
  }

  function axis(orient, scale) {
    var tickArguments = [],
        tickValues = null,
        tickFormat = null,
        tickSizeInner = 6,
        tickSizeOuter = 6,
        tickPadding = 3,
        offset = typeof window !== "undefined" && window.devicePixelRatio > 1 ? 0 : 0.5,
        k = -1 ,
        x = "y",
        transform = translateX ;

    function axis(context) {
      var values = tickValues == null ? (scale.ticks ? scale.ticks.apply(scale, tickArguments) : scale.domain()) : tickValues,
          format = tickFormat == null ? (scale.tickFormat ? scale.tickFormat.apply(scale, tickArguments) : identity$4) : tickFormat,
          spacing = Math.max(tickSizeInner, 0) + tickPadding,
          range = scale.range(),
          range0 = +range[0] + offset,
          range1 = +range[range.length - 1] + offset,
          position = (scale.bandwidth ? center : number$2)(scale.copy(), offset),
          selection = context.selection ? context.selection() : context,
          path = selection.selectAll(".domain").data([null]),
          tick = selection.selectAll(".tick").data(values, scale).order(),
          tickExit = tick.exit(),
          tickEnter = tick.enter().append("g").attr("class", "tick"),
          line = tick.select("line"),
          text = tick.select("text");

      path = path.merge(path.enter().insert("path", ".tick")
          .attr("class", "domain")
          .attr("stroke", "currentColor"));

      tick = tick.merge(tickEnter);

      line = line.merge(tickEnter.append("line")
          .attr("stroke", "currentColor")
          .attr(x + "2", k * tickSizeInner));

      text = text.merge(tickEnter.append("text")
          .attr("fill", "currentColor")
          .attr(x, k * spacing)
          .attr("dy", "0em" ));

      if (context !== selection) {
        path = path.transition(context);
        tick = tick.transition(context);
        line = line.transition(context);
        text = text.transition(context);

        tickExit = tickExit.transition(context)
            .attr("opacity", epsilon$2)
            .attr("transform", function(d) { return isFinite(d = position(d)) ? transform(d + offset) : this.getAttribute("transform"); });

        tickEnter
            .attr("opacity", epsilon$2)
            .attr("transform", function(d) { var p = this.parentNode.__axis; return transform((p && isFinite(p = p(d)) ? p : position(d)) + offset); });
      }

      tickExit.remove();

      path
          .attr("d", (tickSizeOuter ? "M" + range0 + "," + k * tickSizeOuter + "V" + offset + "H" + range1 + "V" + k * tickSizeOuter : "M" + range0 + "," + offset + "H" + range1));

      tick
          .attr("opacity", 1)
          .attr("transform", function(d) { return transform(position(d) + offset); });

      line
          .attr(x + "2", k * tickSizeInner);

      text
          .attr(x, k * spacing)
          .text(format);

      selection.filter(entering)
          .attr("fill", "none")
          .attr("font-size", 10)
          .attr("font-family", "sans-serif")
          .attr("text-anchor", "middle");

      selection
          .each(function() { this.__axis = position; });
    }

    axis.scale = function(_) {
      return arguments.length ? (scale = _, axis) : scale;
    };

    axis.ticks = function() {
      return tickArguments = Array.from(arguments), axis;
    };

    axis.tickArguments = function(_) {
      return arguments.length ? (tickArguments = _ == null ? [] : Array.from(_), axis) : tickArguments.slice();
    };

    axis.tickValues = function(_) {
      return arguments.length ? (tickValues = _ == null ? null : Array.from(_), axis) : tickValues && tickValues.slice();
    };

    axis.tickFormat = function(_) {
      return arguments.length ? (tickFormat = _, axis) : tickFormat;
    };

    axis.tickSize = function(_) {
      return arguments.length ? (tickSizeInner = tickSizeOuter = +_, axis) : tickSizeInner;
    };

    axis.tickSizeInner = function(_) {
      return arguments.length ? (tickSizeInner = +_, axis) : tickSizeInner;
    };

    axis.tickSizeOuter = function(_) {
      return arguments.length ? (tickSizeOuter = +_, axis) : tickSizeOuter;
    };

    axis.tickPadding = function(_) {
      return arguments.length ? (tickPadding = +_, axis) : tickPadding;
    };

    axis.offset = function(_) {
      return arguments.length ? (offset = +_, axis) : offset;
    };

    return axis;
  }

  function axisTop(scale) {
    return axis(top, scale);
  }

  // https://d3js.org/d3-dispatch/ v3.0.2 Copyright 2010-2026 Mike Bostock
  var noop$1 = {value: () => {}};

  function dispatch() {
    for (var i = 0, n = arguments.length, _ = {}, t; i < n; ++i) {
      if (!(t = arguments[i] + "") || (t in _) || /[\s.]/.test(t)) throw new Error("illegal type: " + t);
      _[t] = [];
    }
    return new Dispatch(_);
  }

  function Dispatch(_) {
    this._ = _;
  }

  function parseTypenames$1(typenames, types) {
    return typenames.trim().split(/^|\s+/).map(function(t) {
      var name = "", i = t.indexOf(".");
      if (i >= 0) name = t.slice(i + 1), t = t.slice(0, i);
      if (t && !types.hasOwnProperty(t)) throw new Error("unknown type: " + t);
      return {type: t, name: name};
    });
  }

  Dispatch.prototype = dispatch.prototype = {
    constructor: Dispatch,
    on: function(typename, callback) {
      var _ = this._,
          T = parseTypenames$1(typename + "", _),
          t,
          i = -1,
          n = T.length;

      // If no callback was specified, return the callback of the given type and name.
      if (arguments.length < 2) {
        while (++i < n) if ((t = (typename = T[i]).type) && (t = get$1(_[t], typename.name))) return t;
        return;
      }

      // If a type was specified, set the callback for the given type and name.
      // Otherwise, if a null callback was specified, remove callbacks of the given name.
      if (callback != null && typeof callback !== "function") throw new Error("invalid callback: " + callback);
      while (++i < n) {
        if (t = (typename = T[i]).type) _[t] = set$1(_[t], typename.name, callback);
        else if (callback == null) for (t in _) _[t] = set$1(_[t], typename.name, null);
      }

      return this;
    },
    copy: function() {
      var copy = {}, _ = this._;
      for (var t in _) copy[t] = _[t].slice();
      return new Dispatch(copy);
    },
    call: function(type, that) {
      if ((n = arguments.length - 2) > 0) for (var args = new Array(n), i = 0, n, t; i < n; ++i) args[i] = arguments[i + 2];
      if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
      for (t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
    },
    apply: function(type, that, args) {
      if (!this._.hasOwnProperty(type)) throw new Error("unknown type: " + type);
      for (var t = this._[type], i = 0, n = t.length; i < n; ++i) t[i].value.apply(that, args);
    }
  };

  function get$1(type, name) {
    for (var i = 0, n = type.length, c; i < n; ++i) {
      if ((c = type[i]).name === name) {
        return c.value;
      }
    }
  }

  function set$1(type, name, callback) {
    for (var i = 0, n = type.length; i < n; ++i) {
      if (type[i].name === name) {
        type[i] = noop$1, type = type.slice(0, i).concat(type.slice(i + 1));
        break;
      }
    }
    if (callback != null) type.push({name: name, value: callback});
    return type;
  }

  // https://d3js.org/d3-selection/ v3.0.1 Copyright 2010-2026 Mike Bostock
  var xhtml = "http://www.w3.org/1999/xhtml";

  var namespaces = {
    svg: "http://www.w3.org/2000/svg",
    xhtml: xhtml,
    xlink: "http://www.w3.org/1999/xlink",
    xml: "http://www.w3.org/XML/1998/namespace",
    xmlns: "http://www.w3.org/2000/xmlns/"
  };

  function namespace(name) {
    var prefix = name += "", i = prefix.indexOf(":");
    if (i >= 0 && (prefix = name.slice(0, i)) !== "xmlns") name = name.slice(i + 1);
    return namespaces.hasOwnProperty(prefix) ? {space: namespaces[prefix], local: name} : name; // eslint-disable-line no-prototype-builtins
  }

  function creatorInherit(name) {
    return function() {
      var document = this.ownerDocument,
          uri = this.namespaceURI;
      return uri === xhtml && document.documentElement.namespaceURI === xhtml
          ? document.createElement(name)
          : document.createElementNS(uri, name);
    };
  }

  function creatorFixed(fullname) {
    return function() {
      return this.ownerDocument.createElementNS(fullname.space, fullname.local);
    };
  }

  function creator(name) {
    var fullname = namespace(name);
    return (fullname.local
        ? creatorFixed
        : creatorInherit)(fullname);
  }

  function none() {}

  function selector(selector) {
    return selector == null ? none : function() {
      return this.querySelector(selector);
    };
  }

  function selection_select(select) {
    if (typeof select !== "function") select = selector(select);

    for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, subgroup = subgroups[j] = new Array(n), node, subnode, i = 0; i < n; ++i) {
        if ((node = group[i]) && (subnode = select.call(node, node.__data__, i, group))) {
          if ("__data__" in node) subnode.__data__ = node.__data__;
          subgroup[i] = subnode;
        }
      }
    }

    return new Selection$1(subgroups, this._parents);
  }

  // Given something array like (or null), returns something that is strictly an
  // array. This is used to ensure that array-like objects passed to d3.selectAll
  // or selection.selectAll are converted into proper arrays when creating a
  // selection; we don’t ever want to create a selection backed by a live
  // HTMLCollection or NodeList. However, note that selection.selectAll will use a
  // static NodeList as a group, since it safely derived from querySelectorAll.
  function array$1(x) {
    return x == null ? [] : Array.isArray(x) ? x : Array.from(x);
  }

  function empty$1() {
    return [];
  }

  function selectorAll(selector) {
    return selector == null ? empty$1 : function() {
      return this.querySelectorAll(selector);
    };
  }

  function arrayAll(select) {
    return function() {
      return array$1(select.apply(this, arguments));
    };
  }

  function selection_selectAll(select) {
    if (typeof select === "function") select = arrayAll(select);
    else select = selectorAll(select);

    for (var groups = this._groups, m = groups.length, subgroups = [], parents = [], j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
        if (node = group[i]) {
          subgroups.push(select.call(node, node.__data__, i, group));
          parents.push(node);
        }
      }
    }

    return new Selection$1(subgroups, parents);
  }

  function matcher(selector) {
    return function() {
      return this.matches(selector);
    };
  }

  function childMatcher(selector) {
    return function(node) {
      return node.matches(selector);
    };
  }

  var find = Array.prototype.find;

  function childFind(match) {
    return function() {
      return find.call(this.children, match);
    };
  }

  function childFirst() {
    return this.firstElementChild;
  }

  function selection_selectChild(match) {
    return this.select(match == null ? childFirst
        : childFind(typeof match === "function" ? match : childMatcher(match)));
  }

  var filter = Array.prototype.filter;

  function children() {
    return Array.from(this.children);
  }

  function childrenFilter(match) {
    return function() {
      return filter.call(this.children, match);
    };
  }

  function selection_selectChildren(match) {
    return this.selectAll(match == null ? children
        : childrenFilter(typeof match === "function" ? match : childMatcher(match)));
  }

  function selection_filter(match) {
    if (typeof match !== "function") match = matcher(match);

    for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, subgroup = subgroups[j] = [], node, i = 0; i < n; ++i) {
        if ((node = group[i]) && match.call(node, node.__data__, i, group)) {
          subgroup.push(node);
        }
      }
    }

    return new Selection$1(subgroups, this._parents);
  }

  function sparse(update) {
    return new Array(update.length);
  }

  function selection_enter() {
    return new Selection$1(this._enter || this._groups.map(sparse), this._parents);
  }

  function EnterNode(parent, datum) {
    this.ownerDocument = parent.ownerDocument;
    this.namespaceURI = parent.namespaceURI;
    this._next = null;
    this._parent = parent;
    this.__data__ = datum;
  }

  EnterNode.prototype = {
    constructor: EnterNode,
    appendChild: function(child) { return this._parent.insertBefore(child, this._next); },
    insertBefore: function(child, next) { return this._parent.insertBefore(child, next); },
    querySelector: function(selector) { return this._parent.querySelector(selector); },
    querySelectorAll: function(selector) { return this._parent.querySelectorAll(selector); }
  };

  function constant$5(x) {
    return function() {
      return x;
    };
  }

  function bindIndex(parent, group, enter, update, exit, data) {
    var i = 0,
        node,
        groupLength = group.length,
        dataLength = data.length;

    // Put any non-null nodes that fit into update.
    // Put any null nodes into enter.
    // Put any remaining data into enter.
    for (; i < dataLength; ++i) {
      if (node = group[i]) {
        node.__data__ = data[i];
        update[i] = node;
      } else {
        enter[i] = new EnterNode(parent, data[i]);
      }
    }

    // Put any non-null nodes that don’t fit into exit.
    for (; i < groupLength; ++i) {
      if (node = group[i]) {
        exit[i] = node;
      }
    }
  }

  function bindKey(parent, group, enter, update, exit, data, key) {
    var i,
        node,
        nodeByKeyValue = new Map,
        groupLength = group.length,
        dataLength = data.length,
        keyValues = new Array(groupLength),
        keyValue;

    // Compute the key for each node.
    // If multiple nodes have the same key, the duplicates are added to exit.
    for (i = 0; i < groupLength; ++i) {
      if (node = group[i]) {
        keyValues[i] = keyValue = key.call(node, node.__data__, i, group) + "";
        if (nodeByKeyValue.has(keyValue)) {
          exit[i] = node;
        } else {
          nodeByKeyValue.set(keyValue, node);
        }
      }
    }

    // Compute the key for each datum.
    // If there a node associated with this key, join and add it to update.
    // If there is not (or the key is a duplicate), add it to enter.
    for (i = 0; i < dataLength; ++i) {
      keyValue = key.call(parent, data[i], i, data) + "";
      if (node = nodeByKeyValue.get(keyValue)) {
        update[i] = node;
        node.__data__ = data[i];
        nodeByKeyValue.delete(keyValue);
      } else {
        enter[i] = new EnterNode(parent, data[i]);
      }
    }

    // Add any remaining nodes that were not bound to data to exit.
    for (i = 0; i < groupLength; ++i) {
      if ((node = group[i]) && (nodeByKeyValue.get(keyValues[i]) === node)) {
        exit[i] = node;
      }
    }
  }

  function datum(node) {
    return node.__data__;
  }

  function selection_data(value, key) {
    if (!arguments.length) return Array.from(this, datum);

    var bind = key ? bindKey : bindIndex,
        parents = this._parents,
        groups = this._groups;

    if (typeof value !== "function") value = constant$5(value);

    for (var m = groups.length, update = new Array(m), enter = new Array(m), exit = new Array(m), j = 0; j < m; ++j) {
      var parent = parents[j],
          group = groups[j],
          groupLength = group.length,
          data = arraylike(value.call(parent, parent && parent.__data__, j, parents)),
          dataLength = data.length,
          enterGroup = enter[j] = new Array(dataLength),
          updateGroup = update[j] = new Array(dataLength),
          exitGroup = exit[j] = new Array(groupLength);

      bind(parent, group, enterGroup, updateGroup, exitGroup, data, key);

      // Now connect the enter nodes to their following update node, such that
      // appendChild can insert the materialized enter node before this node,
      // rather than at the end of the parent node.
      for (var i0 = 0, i1 = 0, previous, next; i0 < dataLength; ++i0) {
        if (previous = enterGroup[i0]) {
          if (i0 >= i1) i1 = i0 + 1;
          while (!(next = updateGroup[i1]) && ++i1 < dataLength);
          previous._next = next || null;
        }
      }
    }

    update = new Selection$1(update, parents);
    update._enter = enter;
    update._exit = exit;
    return update;
  }

  // Given some data, this returns an array-like view of it: an object that
  // exposes a length property and allows numeric indexing. Note that unlike
  // selectAll, this isn’t worried about “live” collections because the resulting
  // array will only be used briefly while data is being bound. (It is possible to
  // cause the data to change while iterating by using a key function, but please
  // don’t; we’d rather avoid a gratuitous copy.)
  function arraylike(data) {
    return typeof data === "object" && "length" in data
      ? data // Array, TypedArray, NodeList, array-like
      : Array.from(data); // Map, Set, iterable, string, or anything else
  }

  function selection_exit() {
    return new Selection$1(this._exit || this._groups.map(sparse), this._parents);
  }

  function selection_join(onenter, onupdate, onexit) {
    var enter = this.enter(), update = this, exit = this.exit();
    if (typeof onenter === "function") {
      enter = onenter(enter);
      if (enter) enter = enter.selection();
    } else {
      enter = enter.append(onenter + "");
    }
    if (onupdate != null) {
      update = onupdate(update);
      if (update) update = update.selection();
    }
    if (onexit == null) exit.remove(); else onexit(exit);
    return enter && update ? enter.merge(update).order() : update;
  }

  function selection_merge(context) {
    var selection = context.selection ? context.selection() : context;

    for (var groups0 = this._groups, groups1 = selection._groups, m0 = groups0.length, m1 = groups1.length, m = Math.min(m0, m1), merges = new Array(m0), j = 0; j < m; ++j) {
      for (var group0 = groups0[j], group1 = groups1[j], n = group0.length, merge = merges[j] = new Array(n), node, i = 0; i < n; ++i) {
        if (node = group0[i] || group1[i]) {
          merge[i] = node;
        }
      }
    }

    for (; j < m0; ++j) {
      merges[j] = groups0[j];
    }

    return new Selection$1(merges, this._parents);
  }

  function selection_order() {

    for (var groups = this._groups, j = -1, m = groups.length; ++j < m;) {
      for (var group = groups[j], i = group.length - 1, next = group[i], node; --i >= 0;) {
        if (node = group[i]) {
          if (next && node.compareDocumentPosition(next) ^ 4) next.parentNode.insertBefore(node, next);
          next = node;
        }
      }
    }

    return this;
  }

  function selection_sort(compare) {
    if (!compare) compare = ascending;

    function compareNode(a, b) {
      return a && b ? compare(a.__data__, b.__data__) : !a - !b;
    }

    for (var groups = this._groups, m = groups.length, sortgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, sortgroup = sortgroups[j] = new Array(n), node, i = 0; i < n; ++i) {
        if (node = group[i]) {
          sortgroup[i] = node;
        }
      }
      sortgroup.sort(compareNode);
    }

    return new Selection$1(sortgroups, this._parents).order();
  }

  function ascending(a, b) {
    return a < b ? -1 : a > b ? 1 : a >= b ? 0 : NaN;
  }

  function selection_call() {
    var callback = arguments[0];
    arguments[0] = this;
    callback.apply(null, arguments);
    return this;
  }

  function selection_nodes() {
    return Array.from(this);
  }

  function selection_node() {

    for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
      for (var group = groups[j], i = 0, n = group.length; i < n; ++i) {
        var node = group[i];
        if (node) return node;
      }
    }

    return null;
  }

  function selection_size() {
    let size = 0;
    for (const node of this) ++size; // eslint-disable-line no-unused-vars
    return size;
  }

  function selection_empty() {
    return !this.node();
  }

  function selection_each(callback) {

    for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
      for (var group = groups[j], i = 0, n = group.length, node; i < n; ++i) {
        if (node = group[i]) callback.call(node, node.__data__, i, group);
      }
    }

    return this;
  }

  function attrRemove$1(name) {
    return function() {
      this.removeAttribute(name);
    };
  }

  function attrRemoveNS$1(fullname) {
    return function() {
      this.removeAttributeNS(fullname.space, fullname.local);
    };
  }

  function attrConstant$1(name, value) {
    return function() {
      this.setAttribute(name, value);
    };
  }

  function attrConstantNS$1(fullname, value) {
    return function() {
      this.setAttributeNS(fullname.space, fullname.local, value);
    };
  }

  function attrFunction$1(name, value) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) this.removeAttribute(name);
      else this.setAttribute(name, v);
    };
  }

  function attrFunctionNS$1(fullname, value) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) this.removeAttributeNS(fullname.space, fullname.local);
      else this.setAttributeNS(fullname.space, fullname.local, v);
    };
  }

  function selection_attr(name, value) {
    var fullname = namespace(name);

    if (arguments.length < 2) {
      var node = this.node();
      return fullname.local
          ? node.getAttributeNS(fullname.space, fullname.local)
          : node.getAttribute(fullname);
    }

    return this.each((value == null
        ? (fullname.local ? attrRemoveNS$1 : attrRemove$1) : (typeof value === "function"
        ? (fullname.local ? attrFunctionNS$1 : attrFunction$1)
        : (fullname.local ? attrConstantNS$1 : attrConstant$1)))(fullname, value));
  }

  function defaultView(node) {
    return (node.ownerDocument && node.ownerDocument.defaultView) // node is a Node
        || (node.document && node) // node is a Window
        || node.defaultView; // node is a Document
  }

  function styleRemove$1(name) {
    return function() {
      this.style.removeProperty(name);
    };
  }

  function styleConstant$1(name, value, priority) {
    return function() {
      this.style.setProperty(name, value, priority);
    };
  }

  function styleFunction$1(name, value, priority) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) this.style.removeProperty(name);
      else this.style.setProperty(name, v, priority);
    };
  }

  function selection_style(name, value, priority) {
    return arguments.length > 1
        ? this.each((value == null
              ? styleRemove$1 : typeof value === "function"
              ? styleFunction$1
              : styleConstant$1)(name, value, priority == null ? "" : priority))
        : styleValue(this.node(), name);
  }

  function styleValue(node, name) {
    return node.style.getPropertyValue(name)
        || defaultView(node).getComputedStyle(node, null).getPropertyValue(name);
  }

  function propertyRemove(name) {
    return function() {
      delete this[name];
    };
  }

  function propertyConstant(name, value) {
    return function() {
      this[name] = value;
    };
  }

  function propertyFunction(name, value) {
    return function() {
      var v = value.apply(this, arguments);
      if (v == null) delete this[name];
      else this[name] = v;
    };
  }

  function selection_property(name, value) {
    return arguments.length > 1
        ? this.each((value == null
            ? propertyRemove : typeof value === "function"
            ? propertyFunction
            : propertyConstant)(name, value))
        : this.node()[name];
  }

  function classArray(string) {
    return string.trim().split(/^|\s+/);
  }

  function classList(node) {
    return node.classList || new ClassList(node);
  }

  function ClassList(node) {
    this._node = node;
    this._names = classArray(node.getAttribute("class") || "");
  }

  ClassList.prototype = {
    add: function(name) {
      var i = this._names.indexOf(name);
      if (i < 0) {
        this._names.push(name);
        this._node.setAttribute("class", this._names.join(" "));
      }
    },
    remove: function(name) {
      var i = this._names.indexOf(name);
      if (i >= 0) {
        this._names.splice(i, 1);
        this._node.setAttribute("class", this._names.join(" "));
      }
    },
    contains: function(name) {
      return this._names.indexOf(name) >= 0;
    }
  };

  function classedAdd(node, names) {
    var list = classList(node), i = -1, n = names.length;
    while (++i < n) list.add(names[i]);
  }

  function classedRemove(node, names) {
    var list = classList(node), i = -1, n = names.length;
    while (++i < n) list.remove(names[i]);
  }

  function classedTrue(names) {
    return function() {
      classedAdd(this, names);
    };
  }

  function classedFalse(names) {
    return function() {
      classedRemove(this, names);
    };
  }

  function classedFunction(names, value) {
    return function() {
      (value.apply(this, arguments) ? classedAdd : classedRemove)(this, names);
    };
  }

  function selection_classed(name, value) {
    var names = classArray(name + "");

    if (arguments.length < 2) {
      var list = classList(this.node()), i = -1, n = names.length;
      while (++i < n) if (!list.contains(names[i])) return false;
      return true;
    }

    return this.each((typeof value === "function"
        ? classedFunction : value
        ? classedTrue
        : classedFalse)(names, value));
  }

  function textRemove() {
    this.textContent = "";
  }

  function textConstant$1(value) {
    return function() {
      this.textContent = value;
    };
  }

  function textFunction$1(value) {
    return function() {
      var v = value.apply(this, arguments);
      this.textContent = v == null ? "" : v;
    };
  }

  function selection_text(value) {
    return arguments.length
        ? this.each(value == null
            ? textRemove : (typeof value === "function"
            ? textFunction$1
            : textConstant$1)(value))
        : this.node().textContent;
  }

  function htmlRemove() {
    this.innerHTML = "";
  }

  function htmlConstant(value) {
    return function() {
      this.innerHTML = value;
    };
  }

  function htmlFunction(value) {
    return function() {
      var v = value.apply(this, arguments);
      this.innerHTML = v == null ? "" : v;
    };
  }

  function selection_html(value) {
    return arguments.length
        ? this.each(value == null
            ? htmlRemove : (typeof value === "function"
            ? htmlFunction
            : htmlConstant)(value))
        : this.node().innerHTML;
  }

  function raise() {
    if (this.nextSibling) this.parentNode.appendChild(this);
  }

  function selection_raise() {
    return this.each(raise);
  }

  function lower() {
    if (this.previousSibling) this.parentNode.insertBefore(this, this.parentNode.firstChild);
  }

  function selection_lower() {
    return this.each(lower);
  }

  function selection_append(name) {
    var create = typeof name === "function" ? name : creator(name);
    return this.select(function() {
      return this.appendChild(create.apply(this, arguments));
    });
  }

  function constantNull() {
    return null;
  }

  function selection_insert(name, before) {
    var create = typeof name === "function" ? name : creator(name),
        select = before == null ? constantNull : typeof before === "function" ? before : selector(before);
    return this.select(function() {
      return this.insertBefore(create.apply(this, arguments), select.apply(this, arguments) || null);
    });
  }

  function remove$1() {
    var parent = this.parentNode;
    if (parent) parent.removeChild(this);
  }

  function selection_remove() {
    return this.each(remove$1);
  }

  function selection_cloneShallow() {
    var clone = this.cloneNode(false), parent = this.parentNode;
    return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
  }

  function selection_cloneDeep() {
    var clone = this.cloneNode(true), parent = this.parentNode;
    return parent ? parent.insertBefore(clone, this.nextSibling) : clone;
  }

  function selection_clone(deep) {
    return this.select(deep ? selection_cloneDeep : selection_cloneShallow);
  }

  function selection_datum(value) {
    return arguments.length
        ? this.property("__data__", value)
        : this.node().__data__;
  }

  function contextListener(listener) {
    return function(event) {
      listener.call(this, event, this.__data__);
    };
  }

  function parseTypenames(typenames) {
    return typenames.trim().split(/^|\s+/).map(function(t) {
      var name = "", i = t.indexOf(".");
      if (i >= 0) name = t.slice(i + 1), t = t.slice(0, i);
      return {type: t, name: name};
    });
  }

  function onRemove(typename) {
    return function() {
      var on = this.__on;
      if (!on) return;
      for (var j = 0, i = -1, m = on.length, o; j < m; ++j) {
        if (o = on[j], (!typename.type || o.type === typename.type) && o.name === typename.name) {
          this.removeEventListener(o.type, o.listener, o.options);
        } else {
          on[++i] = o;
        }
      }
      if (++i) on.length = i;
      else delete this.__on;
    };
  }

  function onAdd(typename, value, options) {
    return function() {
      var on = this.__on, o, listener = contextListener(value);
      if (on) for (var j = 0, m = on.length; j < m; ++j) {
        if ((o = on[j]).type === typename.type && o.name === typename.name) {
          this.removeEventListener(o.type, o.listener, o.options);
          this.addEventListener(o.type, o.listener = listener, o.options = options);
          o.value = value;
          return;
        }
      }
      this.addEventListener(typename.type, listener, options);
      o = {type: typename.type, name: typename.name, value: value, listener: listener, options: options};
      if (!on) this.__on = [o];
      else on.push(o);
    };
  }

  function selection_on(typename, value, options) {
    var typenames = parseTypenames(typename + ""), i, n = typenames.length, t;

    if (arguments.length < 2) {
      var on = this.node().__on;
      if (on) for (var j = 0, m = on.length, o; j < m; ++j) {
        for (i = 0, o = on[j]; i < n; ++i) {
          if ((t = typenames[i]).type === o.type && t.name === o.name) {
            return o.value;
          }
        }
      }
      return;
    }

    on = value ? onAdd : onRemove;
    for (i = 0; i < n; ++i) this.each(on(typenames[i], value, options));
    return this;
  }

  function dispatchEvent(node, type, params) {
    var window = defaultView(node),
        event = window.CustomEvent;

    if (typeof event === "function") {
      event = new event(type, params);
    } else {
      event = window.document.createEvent("Event");
      if (params) event.initEvent(type, params.bubbles, params.cancelable), event.detail = params.detail;
      else event.initEvent(type, false, false);
    }

    node.dispatchEvent(event);
  }

  function dispatchConstant(type, params) {
    return function() {
      return dispatchEvent(this, type, params);
    };
  }

  function dispatchFunction(type, params) {
    return function() {
      return dispatchEvent(this, type, params.apply(this, arguments));
    };
  }

  function selection_dispatch(type, params) {
    return this.each((typeof params === "function"
        ? dispatchFunction
        : dispatchConstant)(type, params));
  }

  function* selection_iterator() {
    for (var groups = this._groups, j = 0, m = groups.length; j < m; ++j) {
      for (var group = groups[j], i = 0, n = group.length, node; i < n; ++i) {
        if (node = group[i]) yield node;
      }
    }
  }

  var root = [null];

  function Selection$1(groups, parents) {
    this._groups = groups;
    this._parents = parents;
  }

  function selection() {
    return new Selection$1([[document.documentElement]], root);
  }

  function selection_selection() {
    return this;
  }

  Selection$1.prototype = selection.prototype = {
    constructor: Selection$1,
    select: selection_select,
    selectAll: selection_selectAll,
    selectChild: selection_selectChild,
    selectChildren: selection_selectChildren,
    filter: selection_filter,
    data: selection_data,
    enter: selection_enter,
    exit: selection_exit,
    join: selection_join,
    merge: selection_merge,
    selection: selection_selection,
    order: selection_order,
    sort: selection_sort,
    call: selection_call,
    nodes: selection_nodes,
    node: selection_node,
    size: selection_size,
    empty: selection_empty,
    each: selection_each,
    attr: selection_attr,
    style: selection_style,
    property: selection_property,
    classed: selection_classed,
    text: selection_text,
    html: selection_html,
    raise: selection_raise,
    lower: selection_lower,
    append: selection_append,
    insert: selection_insert,
    remove: selection_remove,
    clone: selection_clone,
    datum: selection_datum,
    on: selection_on,
    dispatch: selection_dispatch,
    [Symbol.iterator]: selection_iterator
  };

  function select(selector) {
    return typeof selector === "string"
        ? new Selection$1([[document.querySelector(selector)]], [document.documentElement])
        : new Selection$1([[selector]], root);
  }

  function create$1(name) {
    return select(creator(name).call(document.documentElement));
  }

  var nextId = 0;

  function Local() {
    this._ = "@" + (++nextId).toString(36);
  }

  Local.prototype = {
    constructor: Local,
    get: function(node) {
      var id = this._;
      while (!(id in node)) if (!(node = node.parentNode)) return;
      return node[id];
    },
    set: function(node, value) {
      return node[this._] = value;
    },
    remove: function(node) {
      return this._ in node && delete node[this._];
    },
    toString: function() {
      return this._;
    }
  };

  function sourceEvent(event) {
    let sourceEvent;
    while (sourceEvent = event.sourceEvent) event = sourceEvent;
    return event;
  }

  function pointer(event, node) {
    event = sourceEvent(event);
    if (node === undefined) node = event.currentTarget;
    if (node) {
      var svg = node.ownerSVGElement || node;
      if (svg.createSVGPoint) {
        var point = svg.createSVGPoint();
        point.x = event.clientX, point.y = event.clientY;
        point = point.matrixTransform(node.getScreenCTM().inverse());
        return [point.x, point.y];
      }
      if (node.getBoundingClientRect) {
        var rect = node.getBoundingClientRect();
        return [event.clientX - rect.left - node.clientLeft, event.clientY - rect.top - node.clientTop];
      }
    }
    return [event.pageX, event.pageY];
  }

  // https://d3js.org/d3-drag/ v3.0.1 Copyright 2010-2026 Mike Bostock
  const nonpassivecapture = {capture: true, passive: false};

  function noevent$2(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  function nodrag(view) {
    var root = view.document.documentElement,
        selection = select(view).on("dragstart.drag", noevent$2, nonpassivecapture);
    if ("onselectstart" in root) {
      selection.on("selectstart.drag", noevent$2, nonpassivecapture);
    } else {
      root.__noselect = root.style.MozUserSelect;
      root.style.MozUserSelect = "none";
    }
  }

  function yesdrag(view, noclick) {
    var root = view.document.documentElement,
        selection = select(view).on("dragstart.drag", null);
    if (noclick) {
      selection.on("click.drag", noevent$2, nonpassivecapture);
      setTimeout(function() { selection.on("click.drag", null); }, 0);
    }
    if ("onselectstart" in root) {
      selection.on("selectstart.drag", null);
    } else {
      root.style.MozUserSelect = root.__noselect;
      delete root.__noselect;
    }
  }

  // https://d3js.org/d3-color/ v3.1.1 Copyright 2010-2026 Mike Bostock
  function define(constructor, factory, prototype) {
    constructor.prototype = factory.prototype = prototype;
    prototype.constructor = constructor;
  }

  function extend(parent, definition) {
    var prototype = Object.create(parent.prototype);
    for (var key in definition) prototype[key] = definition[key];
    return prototype;
  }

  function Color() {}

  var darker = 0.7;
  var brighter = 1 / darker;

  var reI = "\\s*([+-]?\\d+)\\s*",
      reN = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",
      reP = "\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",
      reHex = /^#([0-9a-f]{3,8})$/,
      reRgbInteger = new RegExp(`^rgb\\(${reI},${reI},${reI}\\)$`),
      reRgbPercent = new RegExp(`^rgb\\(${reP},${reP},${reP}\\)$`),
      reRgbaInteger = new RegExp(`^rgba\\(${reI},${reI},${reI},${reN}\\)$`),
      reRgbaPercent = new RegExp(`^rgba\\(${reP},${reP},${reP},${reN}\\)$`),
      reHslPercent = new RegExp(`^hsl\\(${reN},${reP},${reP}\\)$`),
      reHslaPercent = new RegExp(`^hsla\\(${reN},${reP},${reP},${reN}\\)$`);

  var named = {
    aliceblue: 0xf0f8ff,
    antiquewhite: 0xfaebd7,
    aqua: 0x00ffff,
    aquamarine: 0x7fffd4,
    azure: 0xf0ffff,
    beige: 0xf5f5dc,
    bisque: 0xffe4c4,
    black: 0x000000,
    blanchedalmond: 0xffebcd,
    blue: 0x0000ff,
    blueviolet: 0x8a2be2,
    brown: 0xa52a2a,
    burlywood: 0xdeb887,
    cadetblue: 0x5f9ea0,
    chartreuse: 0x7fff00,
    chocolate: 0xd2691e,
    coral: 0xff7f50,
    cornflowerblue: 0x6495ed,
    cornsilk: 0xfff8dc,
    crimson: 0xdc143c,
    cyan: 0x00ffff,
    darkblue: 0x00008b,
    darkcyan: 0x008b8b,
    darkgoldenrod: 0xb8860b,
    darkgray: 0xa9a9a9,
    darkgreen: 0x006400,
    darkgrey: 0xa9a9a9,
    darkkhaki: 0xbdb76b,
    darkmagenta: 0x8b008b,
    darkolivegreen: 0x556b2f,
    darkorange: 0xff8c00,
    darkorchid: 0x9932cc,
    darkred: 0x8b0000,
    darksalmon: 0xe9967a,
    darkseagreen: 0x8fbc8f,
    darkslateblue: 0x483d8b,
    darkslategray: 0x2f4f4f,
    darkslategrey: 0x2f4f4f,
    darkturquoise: 0x00ced1,
    darkviolet: 0x9400d3,
    deeppink: 0xff1493,
    deepskyblue: 0x00bfff,
    dimgray: 0x696969,
    dimgrey: 0x696969,
    dodgerblue: 0x1e90ff,
    firebrick: 0xb22222,
    floralwhite: 0xfffaf0,
    forestgreen: 0x228b22,
    fuchsia: 0xff00ff,
    gainsboro: 0xdcdcdc,
    ghostwhite: 0xf8f8ff,
    gold: 0xffd700,
    goldenrod: 0xdaa520,
    gray: 0x808080,
    green: 0x008000,
    greenyellow: 0xadff2f,
    grey: 0x808080,
    honeydew: 0xf0fff0,
    hotpink: 0xff69b4,
    indianred: 0xcd5c5c,
    indigo: 0x4b0082,
    ivory: 0xfffff0,
    khaki: 0xf0e68c,
    lavender: 0xe6e6fa,
    lavenderblush: 0xfff0f5,
    lawngreen: 0x7cfc00,
    lemonchiffon: 0xfffacd,
    lightblue: 0xadd8e6,
    lightcoral: 0xf08080,
    lightcyan: 0xe0ffff,
    lightgoldenrodyellow: 0xfafad2,
    lightgray: 0xd3d3d3,
    lightgreen: 0x90ee90,
    lightgrey: 0xd3d3d3,
    lightpink: 0xffb6c1,
    lightsalmon: 0xffa07a,
    lightseagreen: 0x20b2aa,
    lightskyblue: 0x87cefa,
    lightslategray: 0x778899,
    lightslategrey: 0x778899,
    lightsteelblue: 0xb0c4de,
    lightyellow: 0xffffe0,
    lime: 0x00ff00,
    limegreen: 0x32cd32,
    linen: 0xfaf0e6,
    magenta: 0xff00ff,
    maroon: 0x800000,
    mediumaquamarine: 0x66cdaa,
    mediumblue: 0x0000cd,
    mediumorchid: 0xba55d3,
    mediumpurple: 0x9370db,
    mediumseagreen: 0x3cb371,
    mediumslateblue: 0x7b68ee,
    mediumspringgreen: 0x00fa9a,
    mediumturquoise: 0x48d1cc,
    mediumvioletred: 0xc71585,
    midnightblue: 0x191970,
    mintcream: 0xf5fffa,
    mistyrose: 0xffe4e1,
    moccasin: 0xffe4b5,
    navajowhite: 0xffdead,
    navy: 0x000080,
    oldlace: 0xfdf5e6,
    olive: 0x808000,
    olivedrab: 0x6b8e23,
    orange: 0xffa500,
    orangered: 0xff4500,
    orchid: 0xda70d6,
    palegoldenrod: 0xeee8aa,
    palegreen: 0x98fb98,
    paleturquoise: 0xafeeee,
    palevioletred: 0xdb7093,
    papayawhip: 0xffefd5,
    peachpuff: 0xffdab9,
    peru: 0xcd853f,
    pink: 0xffc0cb,
    plum: 0xdda0dd,
    powderblue: 0xb0e0e6,
    purple: 0x800080,
    rebeccapurple: 0x663399,
    red: 0xff0000,
    rosybrown: 0xbc8f8f,
    royalblue: 0x4169e1,
    saddlebrown: 0x8b4513,
    salmon: 0xfa8072,
    sandybrown: 0xf4a460,
    seagreen: 0x2e8b57,
    seashell: 0xfff5ee,
    sienna: 0xa0522d,
    silver: 0xc0c0c0,
    skyblue: 0x87ceeb,
    slateblue: 0x6a5acd,
    slategray: 0x708090,
    slategrey: 0x708090,
    snow: 0xfffafa,
    springgreen: 0x00ff7f,
    steelblue: 0x4682b4,
    tan: 0xd2b48c,
    teal: 0x008080,
    thistle: 0xd8bfd8,
    tomato: 0xff6347,
    turquoise: 0x40e0d0,
    violet: 0xee82ee,
    wheat: 0xf5deb3,
    white: 0xffffff,
    whitesmoke: 0xf5f5f5,
    yellow: 0xffff00,
    yellowgreen: 0x9acd32
  };

  define(Color, color, {
    copy(channels) {
      return Object.assign(new this.constructor, this, channels);
    },
    displayable() {
      return this.rgb().displayable();
    },
    hex: color_formatHex, // Deprecated! Use color.formatHex.
    formatHex: color_formatHex,
    formatHex8: color_formatHex8,
    formatHsl: color_formatHsl,
    formatRgb: color_formatRgb,
    toString: color_formatRgb
  });

  function color_formatHex() {
    return this.rgb().formatHex();
  }

  function color_formatHex8() {
    return this.rgb().formatHex8();
  }

  function color_formatHsl() {
    return hslConvert(this).formatHsl();
  }

  function color_formatRgb() {
    return this.rgb().formatRgb();
  }

  function color(format) {
    var m, l;
    format = (format + "").trim().toLowerCase();
    return (m = reHex.exec(format)) ? (l = m[1].length, m = parseInt(m[1], 16), l === 6 ? rgbn(m) // #ff0000
        : l === 3 ? new Rgb((m >> 8 & 0xf) | (m >> 4 & 0xf0), (m >> 4 & 0xf) | (m & 0xf0), ((m & 0xf) << 4) | (m & 0xf), 1) // #f00
        : l === 8 ? rgba(m >> 24 & 0xff, m >> 16 & 0xff, m >> 8 & 0xff, (m & 0xff) / 0xff) // #ff000000
        : l === 4 ? rgba((m >> 12 & 0xf) | (m >> 8 & 0xf0), (m >> 8 & 0xf) | (m >> 4 & 0xf0), (m >> 4 & 0xf) | (m & 0xf0), (((m & 0xf) << 4) | (m & 0xf)) / 0xff) // #f000
        : null) // invalid hex
        : (m = reRgbInteger.exec(format)) ? new Rgb(m[1], m[2], m[3], 1) // rgb(255, 0, 0)
        : (m = reRgbPercent.exec(format)) ? new Rgb(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, 1) // rgb(100%, 0%, 0%)
        : (m = reRgbaInteger.exec(format)) ? rgba(m[1], m[2], m[3], m[4]) // rgba(255, 0, 0, 1)
        : (m = reRgbaPercent.exec(format)) ? rgba(m[1] * 255 / 100, m[2] * 255 / 100, m[3] * 255 / 100, m[4]) // rgb(100%, 0%, 0%, 1)
        : (m = reHslPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, 1) // hsl(120, 50%, 50%)
        : (m = reHslaPercent.exec(format)) ? hsla(m[1], m[2] / 100, m[3] / 100, m[4]) // hsla(120, 50%, 50%, 1)
        : named.hasOwnProperty(format) ? rgbn(named[format]) // eslint-disable-line no-prototype-builtins
        : format === "transparent" ? new Rgb(NaN, NaN, NaN, 0)
        : null;
  }

  function rgbn(n) {
    return new Rgb(n >> 16 & 0xff, n >> 8 & 0xff, n & 0xff, 1);
  }

  function rgba(r, g, b, a) {
    if (a <= 0) r = g = b = NaN;
    return new Rgb(r, g, b, a);
  }

  function rgbConvert(o) {
    if (!(o instanceof Color)) o = color(o);
    if (!o) return new Rgb;
    o = o.rgb();
    return new Rgb(o.r, o.g, o.b, o.opacity);
  }

  function rgb$1(r, g, b, opacity) {
    return arguments.length === 1 ? rgbConvert(r) : new Rgb(r, g, b, opacity == null ? 1 : opacity);
  }

  function Rgb(r, g, b, opacity) {
    this.r = +r;
    this.g = +g;
    this.b = +b;
    this.opacity = +opacity;
  }

  define(Rgb, rgb$1, extend(Color, {
    brighter(k) {
      k = k == null ? brighter : Math.pow(brighter, k);
      return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
    },
    darker(k) {
      k = k == null ? darker : Math.pow(darker, k);
      return new Rgb(this.r * k, this.g * k, this.b * k, this.opacity);
    },
    rgb() {
      return this;
    },
    clamp() {
      return new Rgb(clampi(this.r), clampi(this.g), clampi(this.b), clampa(this.opacity));
    },
    displayable() {
      return (-0.5 <= this.r && this.r < 255.5)
          && (-0.5 <= this.g && this.g < 255.5)
          && (-0.5 <= this.b && this.b < 255.5)
          && (0 <= this.opacity && this.opacity <= 1);
    },
    hex: rgb_formatHex, // Deprecated! Use color.formatHex.
    formatHex: rgb_formatHex,
    formatHex8: rgb_formatHex8,
    formatRgb: rgb_formatRgb,
    toString: rgb_formatRgb
  }));

  function rgb_formatHex() {
    return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}`;
  }

  function rgb_formatHex8() {
    return `#${hex(this.r)}${hex(this.g)}${hex(this.b)}${hex((isNaN(this.opacity) ? 1 : this.opacity) * 255)}`;
  }

  function rgb_formatRgb() {
    const a = clampa(this.opacity);
    return `${a === 1 ? "rgb(" : "rgba("}${clampi(this.r)}, ${clampi(this.g)}, ${clampi(this.b)}${a === 1 ? ")" : `, ${a})`}`;
  }

  function clampa(opacity) {
    return isNaN(opacity) ? 1 : Math.max(0, Math.min(1, opacity));
  }

  function clampi(value) {
    return Math.max(0, Math.min(255, Math.round(value) || 0));
  }

  function hex(value) {
    value = clampi(value);
    return (value < 16 ? "0" : "") + value.toString(16);
  }

  function hsla(h, s, l, a) {
    if (a <= 0) h = s = l = NaN;
    else if (l <= 0 || l >= 1) h = s = NaN;
    else if (s <= 0) h = NaN;
    return new Hsl(h, s, l, a);
  }

  function hslConvert(o) {
    if (o instanceof Hsl) return new Hsl(o.h, o.s, o.l, o.opacity);
    if (!(o instanceof Color)) o = color(o);
    if (!o) return new Hsl;
    if (o instanceof Hsl) return o;
    o = o.rgb();
    var r = o.r / 255,
        g = o.g / 255,
        b = o.b / 255,
        min = Math.min(r, g, b),
        max = Math.max(r, g, b),
        h = NaN,
        s = max - min,
        l = (max + min) / 2;
    if (s) {
      if (r === max) h = (g - b) / s + (g < b) * 6;
      else if (g === max) h = (b - r) / s + 2;
      else h = (r - g) / s + 4;
      s /= l < 0.5 ? max + min : 2 - max - min;
      h *= 60;
    } else {
      s = l > 0 && l < 1 ? 0 : h;
    }
    return new Hsl(h, s, l, o.opacity);
  }

  function hsl(h, s, l, opacity) {
    return arguments.length === 1 ? hslConvert(h) : new Hsl(h, s, l, opacity == null ? 1 : opacity);
  }

  function Hsl(h, s, l, opacity) {
    this.h = +h;
    this.s = +s;
    this.l = +l;
    this.opacity = +opacity;
  }

  define(Hsl, hsl, extend(Color, {
    brighter(k) {
      k = k == null ? brighter : Math.pow(brighter, k);
      return new Hsl(this.h, this.s, this.l * k, this.opacity);
    },
    darker(k) {
      k = k == null ? darker : Math.pow(darker, k);
      return new Hsl(this.h, this.s, this.l * k, this.opacity);
    },
    rgb() {
      var h = this.h % 360 + (this.h < 0) * 360,
          s = isNaN(h) || isNaN(this.s) ? 0 : this.s,
          l = this.l,
          m2 = l + (l < 0.5 ? l : 1 - l) * s,
          m1 = 2 * l - m2;
      return new Rgb(
        hsl2rgb(h >= 240 ? h - 240 : h + 120, m1, m2),
        hsl2rgb(h, m1, m2),
        hsl2rgb(h < 120 ? h + 240 : h - 120, m1, m2),
        this.opacity
      );
    },
    clamp() {
      return new Hsl(clamph(this.h), clampt(this.s), clampt(this.l), clampa(this.opacity));
    },
    displayable() {
      return (0 <= this.s && this.s <= 1 || isNaN(this.s))
          && (0 <= this.l && this.l <= 1)
          && (0 <= this.opacity && this.opacity <= 1);
    },
    formatHsl() {
      const a = clampa(this.opacity);
      return `${a === 1 ? "hsl(" : "hsla("}${clamph(this.h)}, ${clampt(this.s) * 100}%, ${clampt(this.l) * 100}%${a === 1 ? ")" : `, ${a})`}`;
    }
  }));

  function clamph(value) {
    value = (value || 0) % 360;
    return value < 0 ? value + 360 : value;
  }

  function clampt(value) {
    return Math.max(0, Math.min(1, value || 0));
  }

  /* From FvD 13.37, CSS Color Module Level 3 */
  function hsl2rgb(h, m1, m2) {
    return (h < 60 ? m1 + (m2 - m1) * h / 60
        : h < 180 ? m2
        : h < 240 ? m1 + (m2 - m1) * (240 - h) / 60
        : m1) * 255;
  }

  const radians = Math.PI / 180;
  const degrees$1 = 180 / Math.PI;

  // https://observablehq.com/@mbostock/lab-and-rgb
  const K = 18,
      Xn = 0.96422,
      Yn = 1,
      Zn = 0.82521,
      t0$1 = 4 / 29,
      t1$1 = 6 / 29,
      t2 = 3 * t1$1 * t1$1,
      t3 = t1$1 * t1$1 * t1$1;

  function labConvert(o) {
    if (o instanceof Lab) return new Lab(o.l, o.a, o.b, o.opacity);
    if (o instanceof Hcl) return hcl2lab(o);
    if (!(o instanceof Rgb)) o = rgbConvert(o);
    var r = rgb2lrgb(o.r),
        g = rgb2lrgb(o.g),
        b = rgb2lrgb(o.b),
        y = xyz2lab((0.2225045 * r + 0.7168786 * g + 0.0606169 * b) / Yn), x, z;
    if (r === g && g === b) x = z = y; else {
      x = xyz2lab((0.4360747 * r + 0.3850649 * g + 0.1430804 * b) / Xn);
      z = xyz2lab((0.0139322 * r + 0.0971045 * g + 0.7141733 * b) / Zn);
    }
    return new Lab(116 * y - 16, 500 * (x - y), 200 * (y - z), o.opacity);
  }

  function lab(l, a, b, opacity) {
    return arguments.length === 1 ? labConvert(l) : new Lab(l, a, b, opacity == null ? 1 : opacity);
  }

  function Lab(l, a, b, opacity) {
    this.l = +l;
    this.a = +a;
    this.b = +b;
    this.opacity = +opacity;
  }

  define(Lab, lab, extend(Color, {
    brighter(k) {
      return new Lab(this.l + K * (k == null ? 1 : k), this.a, this.b, this.opacity);
    },
    darker(k) {
      return new Lab(this.l - K * (k == null ? 1 : k), this.a, this.b, this.opacity);
    },
    rgb() {
      var y = (this.l + 16) / 116,
          x = isNaN(this.a) ? y : y + this.a / 500,
          z = isNaN(this.b) ? y : y - this.b / 200;
      x = Xn * lab2xyz(x);
      y = Yn * lab2xyz(y);
      z = Zn * lab2xyz(z);
      return new Rgb(
        lrgb2rgb( 3.1338561 * x - 1.6168667 * y - 0.4906146 * z),
        lrgb2rgb(-0.9787684 * x + 1.9161415 * y + 0.0334540 * z),
        lrgb2rgb( 0.0719453 * x - 0.2289914 * y + 1.4052427 * z),
        this.opacity
      );
    }
  }));

  function xyz2lab(t) {
    return t > t3 ? Math.pow(t, 1 / 3) : t / t2 + t0$1;
  }

  function lab2xyz(t) {
    return t > t1$1 ? t * t * t : t2 * (t - t0$1);
  }

  function lrgb2rgb(x) {
    return 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  }

  function rgb2lrgb(x) {
    return (x /= 255) <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
  }

  function hclConvert(o) {
    if (o instanceof Hcl) return new Hcl(o.h, o.c, o.l, o.opacity);
    if (!(o instanceof Lab)) o = labConvert(o);
    if (o.a === 0 && o.b === 0) return new Hcl(NaN, 0 < o.l && o.l < 100 ? 0 : NaN, o.l, o.opacity);
    var h = Math.atan2(o.b, o.a) * degrees$1;
    return new Hcl(h < 0 ? h + 360 : h, Math.sqrt(o.a * o.a + o.b * o.b), o.l, o.opacity);
  }

  function hcl(h, c, l, opacity) {
    return arguments.length === 1 ? hclConvert(h) : new Hcl(h, c, l, opacity == null ? 1 : opacity);
  }

  function Hcl(h, c, l, opacity) {
    this.h = +h;
    this.c = +c;
    this.l = +l;
    this.opacity = +opacity;
  }

  function hcl2lab(o) {
    if (isNaN(o.h)) return new Lab(o.l, 0, 0, o.opacity);
    var h = o.h * radians;
    return new Lab(o.l, Math.cos(h) * o.c, Math.sin(h) * o.c, o.opacity);
  }

  define(Hcl, hcl, extend(Color, {
    brighter(k) {
      return new Hcl(this.h, this.c, this.l + K * (k == null ? 1 : k), this.opacity);
    },
    darker(k) {
      return new Hcl(this.h, this.c, this.l - K * (k == null ? 1 : k), this.opacity);
    },
    rgb() {
      return hcl2lab(this).rgb();
    }
  }));

  var A = -0.14861,
      B = 1.78277,
      C = -0.29227,
      D = -0.90649,
      E = 1.97294,
      ED = E * D,
      EB = E * B,
      BC_DA = B * C - D * A;

  function cubehelixConvert(o) {
    if (o instanceof Cubehelix) return new Cubehelix(o.h, o.s, o.l, o.opacity);
    if (!(o instanceof Rgb)) o = rgbConvert(o);
    var r = o.r / 255,
        g = o.g / 255,
        b = o.b / 255,
        l = (BC_DA * b + ED * r - EB * g) / (BC_DA + ED - EB),
        bl = b - l,
        k = (E * (g - l) - C * bl) / D,
        s = Math.sqrt(k * k + bl * bl) / (E * l * (1 - l)), // NaN if l=0 or l=1
        h = s ? Math.atan2(k, bl) * degrees$1 - 120 : NaN;
    return new Cubehelix(h < 0 ? h + 360 : h, s, l, o.opacity);
  }

  function cubehelix$1(h, s, l, opacity) {
    return arguments.length === 1 ? cubehelixConvert(h) : new Cubehelix(h, s, l, opacity == null ? 1 : opacity);
  }

  function Cubehelix(h, s, l, opacity) {
    this.h = +h;
    this.s = +s;
    this.l = +l;
    this.opacity = +opacity;
  }

  define(Cubehelix, cubehelix$1, extend(Color, {
    brighter(k) {
      k = k == null ? brighter : Math.pow(brighter, k);
      return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
    },
    darker(k) {
      k = k == null ? darker : Math.pow(darker, k);
      return new Cubehelix(this.h, this.s, this.l * k, this.opacity);
    },
    rgb() {
      var h = isNaN(this.h) ? 0 : (this.h + 120) * radians,
          l = +this.l,
          a = isNaN(this.s) ? 0 : this.s * l * (1 - l),
          cosh = Math.cos(h),
          sinh = Math.sin(h);
      return new Rgb(
        255 * (l + a * (A * cosh + B * sinh)),
        255 * (l + a * (C * cosh + D * sinh)),
        255 * (l + a * (E * cosh)),
        this.opacity
      );
    }
  }));

  // https://d3js.org/d3-interpolate/ v3.0.2 Copyright 2010-2026 Mike Bostock

  var constant$4 = x => () => x;

  function linear$1(a, d) {
    return function(t) {
      return a + t * d;
    };
  }

  function exponential(a, b, y) {
    return a = Math.pow(a, y), b = Math.pow(b, y) - a, y = 1 / y, function(t) {
      return Math.pow(a + t * b, y);
    };
  }

  function hue$1(a, b) {
    var d = b - a;
    return d ? linear$1(a, d > 180 || d < -180 ? d - 360 * Math.round(d / 360) : d) : constant$4(isNaN(a) ? b : a);
  }

  function gamma(y) {
    return (y = +y) === 1 ? nogamma : function(a, b) {
      return b - a ? exponential(a, b, y) : constant$4(isNaN(a) ? b : a);
    };
  }

  function nogamma(a, b) {
    var d = b - a;
    return d ? linear$1(a, d) : constant$4(isNaN(a) ? b : a);
  }

  var rgb = (function rgbGamma(y) {
    var color = gamma(y);

    function rgb(start, end) {
      var r = color((start = rgb$1(start)).r, (end = rgb$1(end)).r),
          g = color(start.g, end.g),
          b = color(start.b, end.b),
          opacity = nogamma(start.opacity, end.opacity);
      return function(t) {
        start.r = r(t);
        start.g = g(t);
        start.b = b(t);
        start.opacity = opacity(t);
        return start + "";
      };
    }

    rgb.gamma = rgbGamma;

    return rgb;
  })(1);

  function numberArray(a, b) {
    if (!b) b = [];
    var n = a ? Math.min(b.length, a.length) : 0,
        c = b.slice(),
        i;
    return function(t) {
      for (i = 0; i < n; ++i) c[i] = a[i] * (1 - t) + b[i] * t;
      return c;
    };
  }

  function isNumberArray(x) {
    return ArrayBuffer.isView(x) && !(x instanceof DataView);
  }

  function genericArray(a, b) {
    var nb = b ? b.length : 0,
        na = a ? Math.min(nb, a.length) : 0,
        x = new Array(na),
        c = new Array(nb),
        i;

    for (i = 0; i < na; ++i) x[i] = value(a[i], b[i]);
    for (; i < nb; ++i) c[i] = b[i];

    return function(t) {
      for (i = 0; i < na; ++i) c[i] = x[i](t);
      return c;
    };
  }

  function date(a, b) {
    var d = new Date;
    return a = +a, b = +b, function(t) {
      return d.setTime(a * (1 - t) + b * t), d;
    };
  }

  function number(a, b) {
    return a = +a, b = +b, function(t) {
      return a * (1 - t) + b * t;
    };
  }

  function object(a, b) {
    var i = {},
        c = {},
        k;

    if (a === null || typeof a !== "object") a = {};
    if (b === null || typeof b !== "object") b = {};

    for (k in b) {
      if (k in a) {
        i[k] = value(a[k], b[k]);
      } else {
        c[k] = b[k];
      }
    }

    return function(t) {
      for (k in i) c[k] = i[k](t);
      return c;
    };
  }

  var reA = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,
      reB = new RegExp(reA.source, "g");

  function zero(b) {
    return function() {
      return b;
    };
  }

  function one(b) {
    return function(t) {
      return b(t) + "";
    };
  }

  function string(a, b) {
    var bi = reA.lastIndex = reB.lastIndex = 0, // scan index for next number in b
        am, // current match in a
        bm, // current match in b
        bs, // string preceding current number in b, if any
        i = -1, // index in s
        s = [], // string constants and placeholders
        q = []; // number interpolators

    // Coerce inputs to strings.
    a = a + "", b = b + "";

    // Interpolate pairs of numbers in a & b.
    while ((am = reA.exec(a))
        && (bm = reB.exec(b))) {
      if ((bs = bm.index) > bi) { // a string precedes the next number in b
        bs = b.slice(bi, bs);
        if (s[i]) s[i] += bs; // coalesce with previous string
        else s[++i] = bs;
      }
      if ((am = am[0]) === (bm = bm[0])) { // numbers in a & b match
        if (s[i]) s[i] += bm; // coalesce with previous string
        else s[++i] = bm;
      } else { // interpolate non-matching numbers
        s[++i] = null;
        q.push({i: i, x: number(am, bm)});
      }
      bi = reB.lastIndex;
    }

    // Add remains of b.
    if (bi < b.length) {
      bs = b.slice(bi);
      if (s[i]) s[i] += bs; // coalesce with previous string
      else s[++i] = bs;
    }

    // Special optimization for only a single match.
    // Otherwise, interpolate each of the numbers and rejoin the string.
    return s.length < 2 ? (q[0]
        ? one(q[0].x)
        : zero(b))
        : (b = q.length, function(t) {
            for (var i = 0, o; i < b; ++i) s[(o = q[i]).i] = o.x(t);
            return s.join("");
          });
  }

  function value(a, b) {
    var t = typeof b, c;
    return b == null || t === "boolean" ? constant$4(b)
        : (t === "number" ? number
        : t === "string" ? ((c = color(b)) ? (b = c, rgb) : string)
        : b instanceof color ? rgb
        : b instanceof Date ? date
        : isNumberArray(b) ? numberArray
        : Array.isArray(b) ? genericArray
        : typeof b.valueOf !== "function" && typeof b.toString !== "function" || isNaN(b) ? object
        : number)(a, b);
  }

  function round(a, b) {
    return a = +a, b = +b, function(t) {
      return Math.round(a * (1 - t) + b * t);
    };
  }

  var degrees = 180 / Math.PI;

  var identity$3 = {
    translateX: 0,
    translateY: 0,
    rotate: 0,
    skewX: 0,
    scaleX: 1,
    scaleY: 1
  };

  function decompose(a, b, c, d, e, f) {
    var scaleX, scaleY, skewX;
    if (scaleX = Math.sqrt(a * a + b * b)) a /= scaleX, b /= scaleX;
    if (skewX = a * c + b * d) c -= a * skewX, d -= b * skewX;
    if (scaleY = Math.sqrt(c * c + d * d)) c /= scaleY, d /= scaleY, skewX /= scaleY;
    if (a * d < b * c) a = -a, b = -b, skewX = -skewX, scaleX = -scaleX;
    return {
      translateX: e,
      translateY: f,
      rotate: Math.atan2(b, a) * degrees,
      skewX: Math.atan(skewX) * degrees,
      scaleX: scaleX,
      scaleY: scaleY
    };
  }

  var svgNode;

  /* eslint-disable no-undef */
  function parseCss(value) {
    const m = new (typeof DOMMatrix === "function" ? DOMMatrix : WebKitCSSMatrix)(value + "");
    return m.isIdentity ? identity$3 : decompose(m.a, m.b, m.c, m.d, m.e, m.f);
  }

  function parseSvg(value) {
    if (value == null) return identity$3;
    if (!svgNode) svgNode = document.createElementNS("http://www.w3.org/2000/svg", "g");
    svgNode.setAttribute("transform", value);
    if (!(value = svgNode.transform.baseVal.consolidate())) return identity$3;
    value = value.matrix;
    return decompose(value.a, value.b, value.c, value.d, value.e, value.f);
  }

  function interpolateTransform(parse, pxComma, pxParen, degParen) {

    function pop(s) {
      return s.length ? s.pop() + " " : "";
    }

    function translate(xa, ya, xb, yb, s, q) {
      if (xa !== xb || ya !== yb) {
        var i = s.push("translate(", null, pxComma, null, pxParen);
        q.push({i: i - 4, x: number(xa, xb)}, {i: i - 2, x: number(ya, yb)});
      } else if (xb || yb) {
        s.push("translate(" + xb + pxComma + yb + pxParen);
      }
    }

    function rotate(a, b, s, q) {
      if (a !== b) {
        if (a - b > 180) b += 360; else if (b - a > 180) a += 360; // shortest path
        q.push({i: s.push(pop(s) + "rotate(", null, degParen) - 2, x: number(a, b)});
      } else if (b) {
        s.push(pop(s) + "rotate(" + b + degParen);
      }
    }

    function skewX(a, b, s, q) {
      if (a !== b) {
        q.push({i: s.push(pop(s) + "skewX(", null, degParen) - 2, x: number(a, b)});
      } else if (b) {
        s.push(pop(s) + "skewX(" + b + degParen);
      }
    }

    function scale(xa, ya, xb, yb, s, q) {
      if (xa !== xb || ya !== yb) {
        var i = s.push(pop(s) + "scale(", null, ",", null, ")");
        q.push({i: i - 4, x: number(xa, xb)}, {i: i - 2, x: number(ya, yb)});
      } else if (xb !== 1 || yb !== 1) {
        s.push(pop(s) + "scale(" + xb + "," + yb + ")");
      }
    }

    return function(a, b) {
      var s = [], // string constants and placeholders
          q = []; // number interpolators
      a = parse(a), b = parse(b);
      translate(a.translateX, a.translateY, b.translateX, b.translateY, s, q);
      rotate(a.rotate, b.rotate, s, q);
      skewX(a.skewX, b.skewX, s, q);
      scale(a.scaleX, a.scaleY, b.scaleX, b.scaleY, s, q);
      a = b = null; // gc
      return function(t) {
        var i = -1, n = q.length, o;
        while (++i < n) s[(o = q[i]).i] = o.x(t);
        return s.join("");
      };
    };
  }

  var interpolateTransformCss = interpolateTransform(parseCss, "px, ", "px)", "deg)");
  var interpolateTransformSvg = interpolateTransform(parseSvg, ", ", ")", ")");

  var epsilon2 = 1e-12;

  function cosh(x) {
    return ((x = Math.exp(x)) + 1 / x) / 2;
  }

  function sinh(x) {
    return ((x = Math.exp(x)) - 1 / x) / 2;
  }

  function tanh(x) {
    return ((x = Math.exp(2 * x)) - 1) / (x + 1);
  }

  var zoom$1 = (function zoomRho(rho, rho2, rho4) {

    // p0 = [ux0, uy0, w0]
    // p1 = [ux1, uy1, w1]
    function zoom(p0, p1) {
      var ux0 = p0[0], uy0 = p0[1], w0 = p0[2],
          ux1 = p1[0], uy1 = p1[1], w1 = p1[2],
          dx = ux1 - ux0,
          dy = uy1 - uy0,
          d2 = dx * dx + dy * dy,
          i,
          S;

      // Special case for u0 ≅ u1.
      if (d2 < epsilon2) {
        S = Math.log(w1 / w0) / rho;
        i = function(t) {
          return [
            ux0 + t * dx,
            uy0 + t * dy,
            w0 * Math.exp(rho * t * S)
          ];
        };
      }

      // General case.
      else {
        var d1 = Math.sqrt(d2),
            b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1),
            b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1),
            r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0),
            r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
        S = (r1 - r0) / rho;
        i = function(t) {
          var s = t * S,
              coshr0 = cosh(r0),
              u = w0 / (rho2 * d1) * (coshr0 * tanh(rho * s + r0) - sinh(r0));
          return [
            ux0 + u * dx,
            uy0 + u * dy,
            w0 * coshr0 / cosh(rho * s + r0)
          ];
        };
      }

      i.duration = Math.abs(S) * 1000 * rho / Math.SQRT2;

      return i;
    }

    zoom.rho = function(_) {
      var _1 = Math.max(1e-3, +_), _2 = _1 * _1, _4 = _2 * _2;
      return zoomRho(_1, _2, _4);
    };

    return zoom;
  })(Math.SQRT2, 2, 4);

  function cubehelix(hue) {
    return (function cubehelixGamma(y) {
      y = +y;

      function cubehelix(start, end) {
        var h = hue((start = cubehelix$1(start)).h, (end = cubehelix$1(end)).h),
            s = nogamma(start.s, end.s),
            l = nogamma(start.l, end.l),
            opacity = nogamma(start.opacity, end.opacity);
        return function(t) {
          start.h = h(t);
          start.s = s(t);
          start.l = l(Math.pow(t, y));
          start.opacity = opacity(t);
          return start + "";
        };
      }

      cubehelix.gamma = cubehelixGamma;

      return cubehelix;
    })(1);
  }

  cubehelix(hue$1);
  cubehelix(nogamma);

  // https://d3js.org/d3-timer/ v3.0.2 Copyright 2010-2026 Mike Bostock
  var frame = 0, // is an animation frame pending?
      timeout$1 = 0, // is a timeout pending?
      interval$1 = 0, // are any timers active?
      pokeDelay = 1000, // how frequently we check for clock skew
      taskHead,
      taskTail,
      clockLast = 0,
      clockNow = 0,
      clockSkew = 0,
      clock = typeof performance === "object" && performance.now ? performance : Date,
      setFrame = typeof window === "object" && window.requestAnimationFrame ? window.requestAnimationFrame.bind(window) : function(f) { setTimeout(f, 17); };

  function now() {
    return clockNow || (setFrame(clearNow), clockNow = clock.now() + clockSkew);
  }

  function clearNow() {
    clockNow = 0;
  }

  function Timer() {
    this._call =
    this._time =
    this._next = null;
  }

  Timer.prototype = timer.prototype = {
    constructor: Timer,
    restart: function(callback, delay, time) {
      if (typeof callback !== "function") throw new TypeError("callback is not a function");
      time = (time == null ? now() : +time) + (delay == null ? 0 : +delay);
      if (!this._next && taskTail !== this) {
        if (taskTail) taskTail._next = this;
        else taskHead = this;
        taskTail = this;
      }
      this._call = callback;
      this._time = time;
      sleep();
    },
    stop: function() {
      if (this._call) {
        this._call = null;
        this._time = Infinity;
        sleep();
      }
    }
  };

  function timer(callback, delay, time) {
    var t = new Timer;
    t.restart(callback, delay, time);
    return t;
  }

  function timerFlush() {
    now(); // Get the current time, if not already set.
    ++frame; // Pretend we’ve set an alarm, if we haven’t already.
    var t = taskHead, e;
    while (t) {
      if ((e = clockNow - t._time) >= 0) t._call.call(undefined, e);
      t = t._next;
    }
    --frame;
  }

  function wake() {
    clockNow = (clockLast = clock.now()) + clockSkew;
    frame = timeout$1 = 0;
    try {
      timerFlush();
    } finally {
      frame = 0;
      nap();
      clockNow = 0;
    }
  }

  function poke() {
    var now = clock.now(), delay = now - clockLast;
    if (delay > pokeDelay) clockSkew -= delay, clockLast = now;
  }

  function nap() {
    var t0, t1 = taskHead, t2, time = Infinity;
    while (t1) {
      if (t1._call) {
        if (time > t1._time) time = t1._time;
        t0 = t1, t1 = t1._next;
      } else {
        t2 = t1._next, t1._next = null;
        t1 = t0 ? t0._next = t2 : taskHead = t2;
      }
    }
    taskTail = t0;
    sleep(time);
  }

  function sleep(time) {
    if (frame) return; // Soonest alarm already set, or will be.
    if (timeout$1) timeout$1 = clearTimeout(timeout$1);
    var delay = time - clockNow; // Strictly less than if we recomputed clockNow.
    if (delay > 24) {
      if (time < Infinity) timeout$1 = setTimeout(wake, Math.ceil(time - clock.now() - clockSkew) + 1);
      if (interval$1) interval$1 = clearInterval(interval$1);
    } else {
      if (!interval$1) clockLast = clock.now(), interval$1 = setInterval(poke, pokeDelay);
      frame = 1, setFrame(wake);
    }
  }

  function timeout(callback, delay, time) {
    var t = new Timer;
    delay = delay == null ? 0 : +delay;
    t.restart(elapsed => {
      t.stop();
      callback(elapsed + delay);
    }, delay, time);
    return t;
  }

  // https://d3js.org/d3-ease/ v3.0.2 Copyright 2010-2026 Mike Bostock, 2001 Robert Penner

  function cubicInOut(t) {
    return ((t *= 2) <= 1 ? t * t * t : (t -= 2) * t * t + 2) / 2;
  }

  var exponent$1 = 3;

  ((function custom(e) {
    e = +e;

    function polyIn(t) {
      return Math.pow(t, e);
    }

    polyIn.exponent = custom;

    return polyIn;
  }))(exponent$1);

  ((function custom(e) {
    e = +e;

    function polyOut(t) {
      return 1 - Math.pow(1 - t, e);
    }

    polyOut.exponent = custom;

    return polyOut;
  }))(exponent$1);

  ((function custom(e) {
    e = +e;

    function polyInOut(t) {
      return ((t *= 2) <= 1 ? Math.pow(t, e) : 2 - Math.pow(2 - t, e)) / 2;
    }

    polyInOut.exponent = custom;

    return polyInOut;
  }))(exponent$1);

  // tpmt is two power minus ten times t scaled to [0,1]
  function tpmt(x) {
    return (Math.pow(2, -10 * x) - 0.0009765625) * 1.0009775171065494;
  }

  var overshoot = 1.70158;

  ((function custom(s) {
    s = +s;

    function backIn(t) {
      return (t = +t) * t * (s * (t - 1) + t);
    }

    backIn.overshoot = custom;

    return backIn;
  }))(overshoot);

  ((function custom(s) {
    s = +s;

    function backOut(t) {
      return --t * t * ((t + 1) * s + t) + 1;
    }

    backOut.overshoot = custom;

    return backOut;
  }))(overshoot);

  ((function custom(s) {
    s = +s;

    function backInOut(t) {
      return ((t *= 2) < 1 ? t * t * ((s + 1) * t - s) : (t -= 2) * t * ((s + 1) * t + s) + 2) / 2;
    }

    backInOut.overshoot = custom;

    return backInOut;
  }))(overshoot);

  var tau$1 = 2 * Math.PI,
      amplitude = 1,
      period = 0.3;

  ((function custom(a, p) {
    var s = Math.asin(1 / (a = Math.max(1, a))) * (p /= tau$1);

    function elasticIn(t) {
      return a * tpmt(-(--t)) * Math.sin((s - t) / p);
    }

    elasticIn.amplitude = function(a) { return custom(a, p * tau$1); };
    elasticIn.period = function(p) { return custom(a, p); };

    return elasticIn;
  }))(amplitude, period);

  ((function custom(a, p) {
    var s = Math.asin(1 / (a = Math.max(1, a))) * (p /= tau$1);

    function elasticOut(t) {
      return 1 - a * tpmt(t = +t) * Math.sin((t + s) / p);
    }

    elasticOut.amplitude = function(a) { return custom(a, p * tau$1); };
    elasticOut.period = function(p) { return custom(a, p); };

    return elasticOut;
  }))(amplitude, period);

  ((function custom(a, p) {
    var s = Math.asin(1 / (a = Math.max(1, a))) * (p /= tau$1);

    function elasticInOut(t) {
      return ((t = t * 2 - 1) < 0
          ? a * tpmt(-t) * Math.sin((s - t) / p)
          : 2 - a * tpmt(t) * Math.sin((s + t) / p)) / 2;
    }

    elasticInOut.amplitude = function(a) { return custom(a, p * tau$1); };
    elasticInOut.period = function(p) { return custom(a, p); };

    return elasticInOut;
  }))(amplitude, period);

  // https://d3js.org/d3-transition/ v3.0.2 Copyright 2010-2026 Mike Bostock

  var emptyOn = dispatch("start", "end", "cancel", "interrupt");
  var emptyTween = [];

  var CREATED = 0;
  var SCHEDULED = 1;
  var STARTING = 2;
  var STARTED = 3;
  var RUNNING = 4;
  var ENDING = 5;
  var ENDED = 6;

  function schedule(node, name, id, index, group, timing) {
    var schedules = node.__transition;
    if (!schedules) node.__transition = {};
    else if (id in schedules) return;
    create(node, id, {
      name: name,
      index: index, // For context during callback.
      group: group, // For context during callback.
      on: emptyOn,
      tween: emptyTween,
      time: timing.time,
      delay: timing.delay,
      duration: timing.duration,
      ease: timing.ease,
      timer: null,
      state: CREATED
    });
  }

  function init(node, id) {
    var schedule = get(node, id);
    if (schedule.state > CREATED) throw new Error("too late; already scheduled");
    return schedule;
  }

  function set(node, id) {
    var schedule = get(node, id);
    if (schedule.state > STARTED) throw new Error("too late; already running");
    return schedule;
  }

  function get(node, id) {
    var schedule = node.__transition;
    if (!schedule || !(schedule = schedule[id])) throw new Error("transition not found");
    return schedule;
  }

  function create(node, id, self) {
    var schedules = node.__transition,
        tween;

    // Initialize the self timer when the transition is created.
    // Note the actual delay is not known until the first callback!
    schedules[id] = self;
    self.timer = timer(schedule, 0, self.time);

    function schedule(elapsed) {
      self.state = SCHEDULED;
      self.timer.restart(start, self.delay, self.time);

      // If the elapsed delay is less than our first sleep, start immediately.
      if (self.delay <= elapsed) start(elapsed - self.delay);
    }

    function start(elapsed) {
      var i, j, n, o;

      // If the state is not SCHEDULED, then we previously errored on start.
      if (self.state !== SCHEDULED) return stop();

      for (i in schedules) {
        o = schedules[i];
        if (o.name !== self.name) continue;

        // While this element already has a starting transition during this frame,
        // defer starting an interrupting transition until that transition has a
        // chance to tick (and possibly end); see d3/d3-transition#54!
        if (o.state === STARTED) return timeout(start);

        // Interrupt the active transition, if any.
        if (o.state === RUNNING) {
          o.state = ENDED;
          o.timer.stop();
          o.on.call("interrupt", node, node.__data__, o.index, o.group);
          delete schedules[i];
        }

        // Cancel any pre-empted transitions.
        else if (+i < id) {
          o.state = ENDED;
          o.timer.stop();
          o.on.call("cancel", node, node.__data__, o.index, o.group);
          delete schedules[i];
        }
      }

      // Defer the first tick to end of the current frame; see d3/d3#1576.
      // Note the transition may be canceled after start and before the first tick!
      // Note this must be scheduled before the start event; see d3/d3-transition#16!
      // Assuming this is successful, subsequent callbacks go straight to tick.
      timeout(function() {
        if (self.state === STARTED) {
          self.state = RUNNING;
          self.timer.restart(tick, self.delay, self.time);
          tick(elapsed);
        }
      });

      // Dispatch the start event.
      // Note this must be done before the tween are initialized.
      self.state = STARTING;
      self.on.call("start", node, node.__data__, self.index, self.group);
      if (self.state !== STARTING) return; // interrupted
      self.state = STARTED;

      // Initialize the tween, deleting null tween.
      tween = new Array(n = self.tween.length);
      for (i = 0, j = -1; i < n; ++i) {
        if (o = self.tween[i].value.call(node, node.__data__, self.index, self.group)) {
          tween[++j] = o;
        }
      }
      tween.length = j + 1;
    }

    function tick(elapsed) {
      var t = elapsed < self.duration ? self.ease.call(null, elapsed / self.duration) : (self.timer.restart(stop), self.state = ENDING, 1),
          i = -1,
          n = tween.length;

      while (++i < n) {
        tween[i].call(node, t);
      }

      // Dispatch the end event.
      if (self.state === ENDING) {
        self.on.call("end", node, node.__data__, self.index, self.group);
        stop();
      }
    }

    function stop() {
      self.state = ENDED;
      self.timer.stop();
      delete schedules[id];
      for (var i in schedules) return;
      delete node.__transition;
    }
  }

  function interrupt(node, name) {
    var schedules = node.__transition,
        schedule,
        active,
        empty = true,
        i;

    if (!schedules) return;

    name = name == null ? null : name + "";

    for (i in schedules) {
      if ((schedule = schedules[i]).name !== name) { empty = false; continue; }
      active = schedule.state > STARTING && schedule.state < ENDING;
      schedule.state = ENDED;
      schedule.timer.stop();
      schedule.on.call(active ? "interrupt" : "cancel", node, node.__data__, schedule.index, schedule.group);
      delete schedules[i];
    }

    if (empty) delete node.__transition;
  }

  function selection_interrupt(name) {
    return this.each(function() {
      interrupt(this, name);
    });
  }

  function tweenRemove(id, name) {
    var tween0, tween1;
    return function() {
      var schedule = set(this, id),
          tween = schedule.tween;

      // If this node shared tween with the previous node,
      // just assign the updated shared tween and we’re done!
      // Otherwise, copy-on-write.
      if (tween !== tween0) {
        tween1 = tween0 = tween;
        for (var i = 0, n = tween1.length; i < n; ++i) {
          if (tween1[i].name === name) {
            tween1 = tween1.slice();
            tween1.splice(i, 1);
            break;
          }
        }
      }

      schedule.tween = tween1;
    };
  }

  function tweenFunction(id, name, value) {
    var tween0, tween1;
    if (typeof value !== "function") throw new Error;
    return function() {
      var schedule = set(this, id),
          tween = schedule.tween;

      // If this node shared tween with the previous node,
      // just assign the updated shared tween and we’re done!
      // Otherwise, copy-on-write.
      if (tween !== tween0) {
        tween1 = (tween0 = tween).slice();
        for (var t = {name: name, value: value}, i = 0, n = tween1.length; i < n; ++i) {
          if (tween1[i].name === name) {
            tween1[i] = t;
            break;
          }
        }
        if (i === n) tween1.push(t);
      }

      schedule.tween = tween1;
    };
  }

  function transition_tween(name, value) {
    var id = this._id;

    name += "";

    if (arguments.length < 2) {
      var tween = get(this.node(), id).tween;
      for (var i = 0, n = tween.length, t; i < n; ++i) {
        if ((t = tween[i]).name === name) {
          return t.value;
        }
      }
      return null;
    }

    return this.each((value == null ? tweenRemove : tweenFunction)(id, name, value));
  }

  function tweenValue(transition, name, value) {
    var id = transition._id;

    transition.each(function() {
      var schedule = set(this, id);
      (schedule.value || (schedule.value = {}))[name] = value.apply(this, arguments);
    });

    return function(node) {
      return get(node, id).value[name];
    };
  }

  function interpolate(a, b) {
    var c;
    return (typeof b === "number" ? number
        : b instanceof color ? rgb
        : (c = color(b)) ? (b = c, rgb)
        : string)(a, b);
  }

  function attrRemove(name) {
    return function() {
      this.removeAttribute(name);
    };
  }

  function attrRemoveNS(fullname) {
    return function() {
      this.removeAttributeNS(fullname.space, fullname.local);
    };
  }

  function attrConstant(name, interpolate, value1) {
    var string00,
        string1 = value1 + "",
        interpolate0;
    return function() {
      var string0 = this.getAttribute(name);
      return string0 === string1 ? null
          : string0 === string00 ? interpolate0
          : interpolate0 = interpolate(string00 = string0, value1);
    };
  }

  function attrConstantNS(fullname, interpolate, value1) {
    var string00,
        string1 = value1 + "",
        interpolate0;
    return function() {
      var string0 = this.getAttributeNS(fullname.space, fullname.local);
      return string0 === string1 ? null
          : string0 === string00 ? interpolate0
          : interpolate0 = interpolate(string00 = string0, value1);
    };
  }

  function attrFunction(name, interpolate, value) {
    var string00,
        string10,
        interpolate0;
    return function() {
      var string0, value1 = value(this), string1;
      if (value1 == null) return void this.removeAttribute(name);
      string0 = this.getAttribute(name);
      string1 = value1 + "";
      return string0 === string1 ? null
          : string0 === string00 && string1 === string10 ? interpolate0
          : (string10 = string1, interpolate0 = interpolate(string00 = string0, value1));
    };
  }

  function attrFunctionNS(fullname, interpolate, value) {
    var string00,
        string10,
        interpolate0;
    return function() {
      var string0, value1 = value(this), string1;
      if (value1 == null) return void this.removeAttributeNS(fullname.space, fullname.local);
      string0 = this.getAttributeNS(fullname.space, fullname.local);
      string1 = value1 + "";
      return string0 === string1 ? null
          : string0 === string00 && string1 === string10 ? interpolate0
          : (string10 = string1, interpolate0 = interpolate(string00 = string0, value1));
    };
  }

  function transition_attr(name, value) {
    var fullname = namespace(name), i = fullname === "transform" ? interpolateTransformSvg : interpolate;
    return this.attrTween(name, typeof value === "function"
        ? (fullname.local ? attrFunctionNS : attrFunction)(fullname, i, tweenValue(this, "attr." + name, value))
        : value == null ? (fullname.local ? attrRemoveNS : attrRemove)(fullname)
        : (fullname.local ? attrConstantNS : attrConstant)(fullname, i, value));
  }

  function attrInterpolate(name, i) {
    return function(t) {
      this.setAttribute(name, i.call(this, t));
    };
  }

  function attrInterpolateNS(fullname, i) {
    return function(t) {
      this.setAttributeNS(fullname.space, fullname.local, i.call(this, t));
    };
  }

  function attrTweenNS(fullname, value) {
    var t0, i0;
    function tween() {
      var i = value.apply(this, arguments);
      if (i !== i0) t0 = (i0 = i) && attrInterpolateNS(fullname, i);
      return t0;
    }
    tween._value = value;
    return tween;
  }

  function attrTween(name, value) {
    var t0, i0;
    function tween() {
      var i = value.apply(this, arguments);
      if (i !== i0) t0 = (i0 = i) && attrInterpolate(name, i);
      return t0;
    }
    tween._value = value;
    return tween;
  }

  function transition_attrTween(name, value) {
    var key = "attr." + name;
    if (arguments.length < 2) return (key = this.tween(key)) && key._value;
    if (value == null) return this.tween(key, null);
    if (typeof value !== "function") throw new Error;
    var fullname = namespace(name);
    return this.tween(key, (fullname.local ? attrTweenNS : attrTween)(fullname, value));
  }

  function delayFunction(id, value) {
    return function() {
      init(this, id).delay = +value.apply(this, arguments);
    };
  }

  function delayConstant(id, value) {
    return value = +value, function() {
      init(this, id).delay = value;
    };
  }

  function transition_delay(value) {
    var id = this._id;

    return arguments.length
        ? this.each((typeof value === "function"
            ? delayFunction
            : delayConstant)(id, value))
        : get(this.node(), id).delay;
  }

  function durationFunction(id, value) {
    return function() {
      set(this, id).duration = +value.apply(this, arguments);
    };
  }

  function durationConstant(id, value) {
    return value = +value, function() {
      set(this, id).duration = value;
    };
  }

  function transition_duration(value) {
    var id = this._id;

    return arguments.length
        ? this.each((typeof value === "function"
            ? durationFunction
            : durationConstant)(id, value))
        : get(this.node(), id).duration;
  }

  function easeConstant(id, value) {
    if (typeof value !== "function") throw new Error;
    return function() {
      set(this, id).ease = value;
    };
  }

  function transition_ease(value) {
    var id = this._id;

    return arguments.length
        ? this.each(easeConstant(id, value))
        : get(this.node(), id).ease;
  }

  function easeVarying(id, value) {
    return function() {
      var v = value.apply(this, arguments);
      if (typeof v !== "function") throw new Error;
      set(this, id).ease = v;
    };
  }

  function transition_easeVarying(value) {
    if (typeof value !== "function") throw new Error;
    return this.each(easeVarying(this._id, value));
  }

  function transition_filter(match) {
    if (typeof match !== "function") match = matcher(match);

    for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, subgroup = subgroups[j] = [], node, i = 0; i < n; ++i) {
        if ((node = group[i]) && match.call(node, node.__data__, i, group)) {
          subgroup.push(node);
        }
      }
    }

    return new Transition(subgroups, this._parents, this._name, this._id);
  }

  function transition_merge(transition) {
    if (transition._id !== this._id) throw new Error;

    for (var groups0 = this._groups, groups1 = transition._groups, m0 = groups0.length, m1 = groups1.length, m = Math.min(m0, m1), merges = new Array(m0), j = 0; j < m; ++j) {
      for (var group0 = groups0[j], group1 = groups1[j], n = group0.length, merge = merges[j] = new Array(n), node, i = 0; i < n; ++i) {
        if (node = group0[i] || group1[i]) {
          merge[i] = node;
        }
      }
    }

    for (; j < m0; ++j) {
      merges[j] = groups0[j];
    }

    return new Transition(merges, this._parents, this._name, this._id);
  }

  function start(name) {
    return (name + "").trim().split(/^|\s+/).every(function(t) {
      var i = t.indexOf(".");
      if (i >= 0) t = t.slice(0, i);
      return !t || t === "start";
    });
  }

  function onFunction(id, name, listener) {
    var on0, on1, sit = start(name) ? init : set;
    return function() {
      var schedule = sit(this, id),
          on = schedule.on;

      // If this node shared a dispatch with the previous node,
      // just assign the updated shared dispatch and we’re done!
      // Otherwise, copy-on-write.
      if (on !== on0) (on1 = (on0 = on).copy()).on(name, listener);

      schedule.on = on1;
    };
  }

  function transition_on(name, listener) {
    var id = this._id;

    return arguments.length < 2
        ? get(this.node(), id).on.on(name)
        : this.each(onFunction(id, name, listener));
  }

  function removeFunction(id) {
    return function() {
      var parent = this.parentNode;
      for (var i in this.__transition) if (+i !== id) return;
      if (parent) parent.removeChild(this);
    };
  }

  function transition_remove() {
    return this.on("end.remove", removeFunction(this._id));
  }

  function transition_select(select) {
    var name = this._name,
        id = this._id;

    if (typeof select !== "function") select = selector(select);

    for (var groups = this._groups, m = groups.length, subgroups = new Array(m), j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, subgroup = subgroups[j] = new Array(n), node, subnode, i = 0; i < n; ++i) {
        if ((node = group[i]) && (subnode = select.call(node, node.__data__, i, group))) {
          if ("__data__" in node) subnode.__data__ = node.__data__;
          subgroup[i] = subnode;
          schedule(subgroup[i], name, id, i, subgroup, get(node, id));
        }
      }
    }

    return new Transition(subgroups, this._parents, name, id);
  }

  function transition_selectAll(select) {
    var name = this._name,
        id = this._id;

    if (typeof select !== "function") select = selectorAll(select);

    for (var groups = this._groups, m = groups.length, subgroups = [], parents = [], j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
        if (node = group[i]) {
          for (var children = select.call(node, node.__data__, i, group), child, inherit = get(node, id), k = 0, l = children.length; k < l; ++k) {
            if (child = children[k]) {
              schedule(child, name, id, k, children, inherit);
            }
          }
          subgroups.push(children);
          parents.push(node);
        }
      }
    }

    return new Transition(subgroups, parents, name, id);
  }

  var Selection = selection.prototype.constructor;

  function transition_selection() {
    return new Selection(this._groups, this._parents);
  }

  function styleNull(name, interpolate) {
    var string00,
        string10,
        interpolate0;
    return function() {
      var string0 = styleValue(this, name),
          string1 = (this.style.removeProperty(name), styleValue(this, name));
      return string0 === string1 ? null
          : string0 === string00 && string1 === string10 ? interpolate0
          : interpolate0 = interpolate(string00 = string0, string10 = string1);
    };
  }

  function styleRemove(name) {
    return function() {
      this.style.removeProperty(name);
    };
  }

  function styleConstant(name, interpolate, value1) {
    var string00,
        string1 = value1 + "",
        interpolate0;
    return function() {
      var string0 = styleValue(this, name);
      return string0 === string1 ? null
          : string0 === string00 ? interpolate0
          : interpolate0 = interpolate(string00 = string0, value1);
    };
  }

  function styleFunction(name, interpolate, value) {
    var string00,
        string10,
        interpolate0;
    return function() {
      var string0 = styleValue(this, name),
          value1 = value(this),
          string1 = value1 + "";
      if (value1 == null) string1 = value1 = (this.style.removeProperty(name), styleValue(this, name));
      return string0 === string1 ? null
          : string0 === string00 && string1 === string10 ? interpolate0
          : (string10 = string1, interpolate0 = interpolate(string00 = string0, value1));
    };
  }

  function styleMaybeRemove(id, name) {
    var on0, on1, listener0, key = "style." + name, event = "end." + key, remove;
    return function() {
      var schedule = set(this, id),
          on = schedule.on,
          listener = schedule.value[key] == null ? remove || (remove = styleRemove(name)) : undefined;

      // If this node shared a dispatch with the previous node,
      // just assign the updated shared dispatch and we’re done!
      // Otherwise, copy-on-write.
      if (on !== on0 || listener0 !== listener) (on1 = (on0 = on).copy()).on(event, listener0 = listener);

      schedule.on = on1;
    };
  }

  function transition_style(name, value, priority) {
    var i = (name += "") === "transform" ? interpolateTransformCss : interpolate;
    return value == null ? this
        .styleTween(name, styleNull(name, i))
        .on("end.style." + name, styleRemove(name))
      : typeof value === "function" ? this
        .styleTween(name, styleFunction(name, i, tweenValue(this, "style." + name, value)))
        .each(styleMaybeRemove(this._id, name))
      : this
        .styleTween(name, styleConstant(name, i, value), priority)
        .on("end.style." + name, null);
  }

  function styleInterpolate(name, i, priority) {
    return function(t) {
      this.style.setProperty(name, i.call(this, t), priority);
    };
  }

  function styleTween(name, value, priority) {
    var t, i0;
    function tween() {
      var i = value.apply(this, arguments);
      if (i !== i0) t = (i0 = i) && styleInterpolate(name, i, priority);
      return t;
    }
    tween._value = value;
    return tween;
  }

  function transition_styleTween(name, value, priority) {
    var key = "style." + (name += "");
    if (arguments.length < 2) return (key = this.tween(key)) && key._value;
    if (value == null) return this.tween(key, null);
    if (typeof value !== "function") throw new Error;
    return this.tween(key, styleTween(name, value, priority == null ? "" : priority));
  }

  function textConstant(value) {
    return function() {
      this.textContent = value;
    };
  }

  function textFunction(value) {
    return function() {
      var value1 = value(this);
      this.textContent = value1 == null ? "" : value1;
    };
  }

  function transition_text(value) {
    return this.tween("text", typeof value === "function"
        ? textFunction(tweenValue(this, "text", value))
        : textConstant(value == null ? "" : value + ""));
  }

  function textInterpolate(i) {
    return function(t) {
      this.textContent = i.call(this, t);
    };
  }

  function textTween(value) {
    var t0, i0;
    function tween() {
      var i = value.apply(this, arguments);
      if (i !== i0) t0 = (i0 = i) && textInterpolate(i);
      return t0;
    }
    tween._value = value;
    return tween;
  }

  function transition_textTween(value) {
    var key = "text";
    if (arguments.length < 1) return (key = this.tween(key)) && key._value;
    if (value == null) return this.tween(key, null);
    if (typeof value !== "function") throw new Error;
    return this.tween(key, textTween(value));
  }

  function transition_transition() {
    var name = this._name,
        id0 = this._id,
        id1 = newId();

    for (var groups = this._groups, m = groups.length, j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
        if (node = group[i]) {
          var inherit = get(node, id0);
          schedule(node, name, id1, i, group, {
            time: inherit.time + inherit.delay + inherit.duration,
            delay: 0,
            duration: inherit.duration,
            ease: inherit.ease
          });
        }
      }
    }

    return new Transition(groups, this._parents, name, id1);
  }

  function transition_end() {
    var on0, on1, that = this, id = that._id, size = that.size();
    return new Promise(function(resolve, reject) {
      var cancel = {value: reject},
          end = {value: function() { if (--size === 0) resolve(); }};

      that.each(function() {
        var schedule = set(this, id),
            on = schedule.on;

        // If this node shared a dispatch with the previous node,
        // just assign the updated shared dispatch and we’re done!
        // Otherwise, copy-on-write.
        if (on !== on0) {
          on1 = (on0 = on).copy();
          on1._.cancel.push(cancel);
          on1._.interrupt.push(cancel);
          on1._.end.push(end);
        }

        schedule.on = on1;
      });

      // The selection was empty, resolve end immediately
      if (size === 0) resolve();
    });
  }

  var id = 0;

  function Transition(groups, parents, name, id) {
    this._groups = groups;
    this._parents = parents;
    this._name = name;
    this._id = id;
  }

  function newId() {
    return ++id;
  }

  var selection_prototype = selection.prototype;

  Transition.prototype = {
    constructor: Transition,
    select: transition_select,
    selectAll: transition_selectAll,
    selectChild: selection_prototype.selectChild,
    selectChildren: selection_prototype.selectChildren,
    filter: transition_filter,
    merge: transition_merge,
    selection: transition_selection,
    transition: transition_transition,
    call: selection_prototype.call,
    nodes: selection_prototype.nodes,
    node: selection_prototype.node,
    size: selection_prototype.size,
    empty: selection_prototype.empty,
    each: selection_prototype.each,
    on: transition_on,
    attr: transition_attr,
    attrTween: transition_attrTween,
    style: transition_style,
    styleTween: transition_styleTween,
    text: transition_text,
    textTween: transition_textTween,
    remove: transition_remove,
    tween: transition_tween,
    delay: transition_delay,
    duration: transition_duration,
    ease: transition_ease,
    easeVarying: transition_easeVarying,
    end: transition_end,
    [Symbol.iterator]: selection_prototype[Symbol.iterator]
  };

  var defaultTiming = {
    time: null, // Set on use.
    delay: 0,
    duration: 250,
    ease: cubicInOut
  };

  function inherit(node, id) {
    var timing;
    while (!(timing = node.__transition) || !(timing = timing[id])) {
      if (!(node = node.parentNode)) {
        throw new Error(`transition ${id} not found`);
      }
    }
    return timing;
  }

  function selection_transition(name) {
    var id,
        timing;

    if (name instanceof Transition) {
      id = name._id, name = name._name;
    } else {
      id = newId(), (timing = defaultTiming).time = now(), name = name == null ? null : name + "";
    }

    for (var groups = this._groups, m = groups.length, j = 0; j < m; ++j) {
      for (var group = groups[j], n = group.length, node, i = 0; i < n; ++i) {
        if (node = group[i]) {
          schedule(node, name, id, i, group, timing || inherit(node, id));
        }
      }
    }

    return new Transition(groups, this._parents, name, id);
  }

  selection.prototype.interrupt = selection_interrupt;
  selection.prototype.transition = selection_transition;

  // https://d3js.org/d3-brush/ v3.0.1 Copyright 2010-2026 Mike Bostock

  var constant$3 = x => () => x;

  function BrushEvent(type, {
    sourceEvent,
    target,
    selection,
    mode,
    dispatch
  }) {
    Object.defineProperties(this, {
      type: {value: type, enumerable: true, configurable: true},
      sourceEvent: {value: sourceEvent, enumerable: true, configurable: true},
      target: {value: target, enumerable: true, configurable: true},
      selection: {value: selection, enumerable: true, configurable: true},
      mode: {value: mode, enumerable: true, configurable: true},
      _: {value: dispatch}
    });
  }

  function nopropagation$1(event) {
    event.stopImmediatePropagation();
  }

  function noevent$1(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  var MODE_DRAG = {name: "drag"},
      MODE_SPACE = {name: "space"},
      MODE_HANDLE = {name: "handle"},
      MODE_CENTER = {name: "center"};

  const {abs, max, min} = Math;

  function number1(e) {
    return [+e[0], +e[1]];
  }

  function number2(e) {
    return [number1(e[0]), number1(e[1])];
  }

  var X = {
    };

  var Y = {
    };

  var XY = {
    name: "xy",
    handles: ["n", "w", "e", "s", "nw", "ne", "sw", "se"].map(type),
    input: function(xy) { return xy == null ? null : number2(xy); },
    output: function(xy) { return xy; }
  };

  var cursors = {
    overlay: "crosshair",
    selection: "move",
    n: "ns-resize",
    e: "ew-resize",
    s: "ns-resize",
    w: "ew-resize",
    nw: "nwse-resize",
    ne: "nesw-resize",
    se: "nwse-resize",
    sw: "nesw-resize"
  };

  var flipX = {
    e: "w",
    w: "e",
    nw: "ne",
    ne: "nw",
    se: "sw",
    sw: "se"
  };

  var flipY = {
    n: "s",
    s: "n",
    nw: "sw",
    ne: "se",
    se: "ne",
    sw: "nw"
  };

  var signsX = {
    overlay: 1,
    selection: 1,
    n: null,
    e: 1,
    s: null,
    w: -1,
    nw: -1,
    ne: 1,
    se: 1,
    sw: -1
  };

  var signsY = {
    overlay: 1,
    selection: 1,
    n: -1,
    e: null,
    s: 1,
    w: null,
    nw: -1,
    ne: -1,
    se: 1,
    sw: 1
  };

  function type(t) {
    return {type: t};
  }

  // Ignore right-click, since that should open the context menu.
  function defaultFilter$1(event) {
    return !event.ctrlKey && !event.button;
  }

  function defaultExtent$1() {
    var svg = this.ownerSVGElement || this;
    if (svg.hasAttribute("viewBox")) {
      svg = svg.viewBox.baseVal;
      return [[svg.x, svg.y], [svg.x + svg.width, svg.y + svg.height]];
    }
    return [[0, 0], [svg.width.baseVal.value, svg.height.baseVal.value]];
  }

  function defaultTouchable$1() {
    return navigator.maxTouchPoints || ("ontouchstart" in this);
  }

  // Like d3.local, but with the name “__brush” rather than auto-generated.
  function local(node) {
    while (!node.__brush) if (!(node = node.parentNode)) return;
    return node.__brush;
  }

  function empty(extent) {
    return extent[0][0] === extent[1][0]
        || extent[0][1] === extent[1][1];
  }

  function brush_default() {
    return brush(XY);
  }

  function brush(dim) {
    var extent = defaultExtent$1,
        filter = defaultFilter$1,
        touchable = defaultTouchable$1,
        keys = true,
        listeners = dispatch("start", "brush", "end"),
        handleSize = 6,
        touchending;

    function brush(group) {
      var overlay = group
          .property("__brush", initialize)
        .selectAll(".overlay")
        .data([type("overlay")]);

      overlay.enter().append("rect")
          .attr("class", "overlay")
          .attr("pointer-events", "all")
          .attr("cursor", cursors.overlay)
        .merge(overlay)
          .each(function() {
            var extent = local(this).extent;
            select(this)
                .attr("x", extent[0][0])
                .attr("y", extent[0][1])
                .attr("width", extent[1][0] - extent[0][0])
                .attr("height", extent[1][1] - extent[0][1]);
          });

      group.selectAll(".selection")
        .data([type("selection")])
        .enter().append("rect")
          .attr("class", "selection")
          .attr("cursor", cursors.selection)
          .attr("fill", "#777")
          .attr("fill-opacity", 0.3)
          .attr("stroke", "#fff")
          .attr("shape-rendering", "crispEdges");

      var handle = group.selectAll(".handle")
        .data(dim.handles, function(d) { return d.type; });

      handle.exit().remove();

      handle.enter().append("rect")
          .attr("class", function(d) { return "handle handle--" + d.type; })
          .attr("cursor", function(d) { return cursors[d.type]; });

      group
          .each(redraw)
          .attr("fill", "none")
          .attr("pointer-events", "all")
          .on("mousedown.brush", started)
        .filter(touchable)
          .on("touchstart.brush", started)
          .on("touchmove.brush", touchmoved)
          .on("touchend.brush touchcancel.brush", touchended)
          .style("touch-action", "none")
          .style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
    }

    brush.move = function(group, selection, event) {
      if (group.tween) {
        group
            .on("start.brush", function(event) { emitter(this, arguments).beforestart().start(event); })
            .on("interrupt.brush end.brush", function(event) { emitter(this, arguments).end(event); })
            .tween("brush", function() {
              var that = this,
                  state = that.__brush,
                  emit = emitter(that, arguments),
                  selection0 = state.selection,
                  selection1 = dim.input(typeof selection === "function" ? selection.apply(this, arguments) : selection, state.extent),
                  i = value(selection0, selection1);

              function tween(t) {
                state.selection = t === 1 && selection1 === null ? null : i(t);
                redraw.call(that);
                emit.brush();
              }

              return selection0 !== null && selection1 !== null ? tween : tween(1);
            });
      } else {
        group
            .each(function() {
              var that = this,
                  args = arguments,
                  state = that.__brush,
                  selection1 = dim.input(typeof selection === "function" ? selection.apply(that, args) : selection, state.extent),
                  emit = emitter(that, args).beforestart();

              interrupt(that);
              state.selection = selection1 === null ? null : selection1;
              redraw.call(that);
              emit.start(event).brush(event).end(event);
            });
      }
    };

    brush.clear = function(group, event) {
      brush.move(group, null, event);
    };

    function redraw() {
      var group = select(this),
          selection = local(this).selection;

      if (selection) {
        group.selectAll(".selection")
            .style("display", null)
            .attr("x", selection[0][0])
            .attr("y", selection[0][1])
            .attr("width", selection[1][0] - selection[0][0])
            .attr("height", selection[1][1] - selection[0][1]);

        group.selectAll(".handle")
            .style("display", null)
            .attr("x", function(d) { return d.type[d.type.length - 1] === "e" ? selection[1][0] - handleSize / 2 : selection[0][0] - handleSize / 2; })
            .attr("y", function(d) { return d.type[0] === "s" ? selection[1][1] - handleSize / 2 : selection[0][1] - handleSize / 2; })
            .attr("width", function(d) { return d.type === "n" || d.type === "s" ? selection[1][0] - selection[0][0] + handleSize : handleSize; })
            .attr("height", function(d) { return d.type === "e" || d.type === "w" ? selection[1][1] - selection[0][1] + handleSize : handleSize; });
      }

      else {
        group.selectAll(".selection,.handle")
            .style("display", "none")
            .attr("x", null)
            .attr("y", null)
            .attr("width", null)
            .attr("height", null);
      }
    }

    function emitter(that, args, clean) {
      var emit = that.__brush.emitter;
      return emit && (!clean || !emit.clean) ? emit : new Emitter(that, args, clean);
    }

    function Emitter(that, args, clean) {
      this.that = that;
      this.args = args;
      this.state = that.__brush;
      this.active = 0;
      this.clean = clean;
    }

    Emitter.prototype = {
      beforestart: function() {
        if (++this.active === 1) this.state.emitter = this, this.starting = true;
        return this;
      },
      start: function(event, mode) {
        if (this.starting) this.starting = false, this.emit("start", event, mode);
        else this.emit("brush", event);
        return this;
      },
      brush: function(event, mode) {
        this.emit("brush", event, mode);
        return this;
      },
      end: function(event, mode) {
        if (--this.active === 0) delete this.state.emitter, this.emit("end", event, mode);
        return this;
      },
      emit: function(type, event, mode) {
        var d = select(this.that).datum();
        listeners.call(
          type,
          this.that,
          new BrushEvent(type, {
            sourceEvent: event,
            target: brush,
            selection: dim.output(this.state.selection),
            mode,
            dispatch: listeners
          }),
          d
        );
      }
    };

    function started(event) {
      if (touchending && !event.touches) return;
      if (!filter.apply(this, arguments)) return;

      var that = this,
          type = event.target.__data__.type,
          mode = (keys && event.metaKey ? type = "overlay" : type) === "selection" ? MODE_DRAG : (keys && event.altKey ? MODE_CENTER : MODE_HANDLE),
          signX = dim === Y ? null : signsX[type],
          signY = dim === X ? null : signsY[type],
          state = local(that),
          extent = state.extent,
          selection = state.selection,
          W = extent[0][0], w0, w1,
          N = extent[0][1], n0, n1,
          E = extent[1][0], e0, e1,
          S = extent[1][1], s0, s1,
          dx = 0,
          dy = 0,
          moving,
          shifting = signX && signY && keys && event.shiftKey,
          lockX,
          lockY,
          points = Array.from(event.touches || [event], t => {
            const i = t.identifier;
            t = pointer(t, that);
            t.point0 = t.slice();
            t.identifier = i;
            return t;
          });

      interrupt(that);
      var emit = emitter(that, arguments, true).beforestart();

      if (type === "overlay") {
        if (selection) moving = true;
        const pts = [points[0], points[1] || points[0]];
        state.selection = selection = [[
            w0 = dim === Y ? W : min(pts[0][0], pts[1][0]),
            n0 = dim === X ? N : min(pts[0][1], pts[1][1])
          ], [
            e0 = dim === Y ? E : max(pts[0][0], pts[1][0]),
            s0 = dim === X ? S : max(pts[0][1], pts[1][1])
          ]];
        if (points.length > 1) move(event);
      } else {
        w0 = selection[0][0];
        n0 = selection[0][1];
        e0 = selection[1][0];
        s0 = selection[1][1];
      }

      w1 = w0;
      n1 = n0;
      e1 = e0;
      s1 = s0;

      var group = select(that)
          .attr("pointer-events", "none");

      var overlay = group.selectAll(".overlay")
          .attr("cursor", cursors[type]);

      if (event.touches) {
        emit.moved = moved;
        emit.ended = ended;
      } else {
        var view = select(event.view)
            .on("mousemove.brush", moved, true)
            .on("mouseup.brush", ended, true);
        if (keys) view
            .on("keydown.brush", keydowned, true)
            .on("keyup.brush", keyupped, true);

        nodrag(event.view);
      }

      redraw.call(that);
      emit.start(event, mode.name);

      function moved(event) {
        for (const p of event.changedTouches || [event]) {
          for (const d of points)
            if (d.identifier === p.identifier) d.cur = pointer(p, that);
        }
        if (shifting && !lockX && !lockY && points.length === 1) {
          const point = points[0];
          if (abs(point.cur[0] - point[0]) > abs(point.cur[1] - point[1]))
            lockY = true;
          else
            lockX = true;
        }
        for (const point of points)
          if (point.cur) point[0] = point.cur[0], point[1] = point.cur[1];
        moving = true;
        noevent$1(event);
        move(event);
      }

      function move(event) {
        const point = points[0], point0 = point.point0;
        var t;

        dx = point[0] - point0[0];
        dy = point[1] - point0[1];

        switch (mode) {
          case MODE_SPACE:
          case MODE_DRAG: {
            if (signX) dx = max(W - w0, min(E - e0, dx)), w1 = w0 + dx, e1 = e0 + dx;
            if (signY) dy = max(N - n0, min(S - s0, dy)), n1 = n0 + dy, s1 = s0 + dy;
            break;
          }
          case MODE_HANDLE: {
            if (points[1]) {
              if (signX) w1 = max(W, min(E, points[0][0])), e1 = max(W, min(E, points[1][0])), signX = 1;
              if (signY) n1 = max(N, min(S, points[0][1])), s1 = max(N, min(S, points[1][1])), signY = 1;
            } else {
              if (signX < 0) dx = max(W - w0, min(E - w0, dx)), w1 = w0 + dx, e1 = e0;
              else if (signX > 0) dx = max(W - e0, min(E - e0, dx)), w1 = w0, e1 = e0 + dx;
              if (signY < 0) dy = max(N - n0, min(S - n0, dy)), n1 = n0 + dy, s1 = s0;
              else if (signY > 0) dy = max(N - s0, min(S - s0, dy)), n1 = n0, s1 = s0 + dy;
            }
            break;
          }
          case MODE_CENTER: {
            if (signX) w1 = max(W, min(E, w0 - dx * signX)), e1 = max(W, min(E, e0 + dx * signX));
            if (signY) n1 = max(N, min(S, n0 - dy * signY)), s1 = max(N, min(S, s0 + dy * signY));
            break;
          }
        }

        if (e1 < w1) {
          signX *= -1;
          t = w0, w0 = e0, e0 = t;
          t = w1, w1 = e1, e1 = t;
          if (type in flipX) overlay.attr("cursor", cursors[type = flipX[type]]);
        }

        if (s1 < n1) {
          signY *= -1;
          t = n0, n0 = s0, s0 = t;
          t = n1, n1 = s1, s1 = t;
          if (type in flipY) overlay.attr("cursor", cursors[type = flipY[type]]);
        }

        if (state.selection) selection = state.selection; // May be set by brush.move!
        if (lockX) w1 = selection[0][0], e1 = selection[1][0];
        if (lockY) n1 = selection[0][1], s1 = selection[1][1];

        if (selection[0][0] !== w1
            || selection[0][1] !== n1
            || selection[1][0] !== e1
            || selection[1][1] !== s1) {
          state.selection = [[w1, n1], [e1, s1]];
          redraw.call(that);
          emit.brush(event, mode.name);
        }
      }

      function ended(event) {
        nopropagation$1(event);
        if (event.touches) {
          if (event.touches.length) return;
          if (touchending) clearTimeout(touchending);
          touchending = setTimeout(function() { touchending = null; }, 500); // Ghost clicks are delayed!
        } else {
          yesdrag(event.view, moving);
          view.on("keydown.brush keyup.brush mousemove.brush mouseup.brush", null);
        }
        group.attr("pointer-events", "all");
        overlay.attr("cursor", cursors.overlay);
        if (state.selection) selection = state.selection; // May be set by brush.move (on start)!
        if (empty(selection)) state.selection = null, redraw.call(that);
        emit.end(event, mode.name);
      }

      function keydowned(event) {
        switch (event.keyCode) {
          case 16: { // SHIFT
            shifting = signX && signY;
            break;
          }
          case 18: { // ALT
            if (mode === MODE_HANDLE) {
              if (signX) e0 = e1 - dx * signX, w0 = w1 + dx * signX;
              if (signY) s0 = s1 - dy * signY, n0 = n1 + dy * signY;
              mode = MODE_CENTER;
              move(event);
            }
            break;
          }
          case 32: { // SPACE; takes priority over ALT
            if (mode === MODE_HANDLE || mode === MODE_CENTER) {
              if (signX < 0) e0 = e1 - dx; else if (signX > 0) w0 = w1 - dx;
              if (signY < 0) s0 = s1 - dy; else if (signY > 0) n0 = n1 - dy;
              mode = MODE_SPACE;
              overlay.attr("cursor", cursors.selection);
              move(event);
            }
            break;
          }
          default: return;
        }
        noevent$1(event);
      }

      function keyupped(event) {
        switch (event.keyCode) {
          case 16: { // SHIFT
            if (shifting) {
              lockX = lockY = shifting = false;
              move(event);
            }
            break;
          }
          case 18: { // ALT
            if (mode === MODE_CENTER) {
              if (signX < 0) e0 = e1; else if (signX > 0) w0 = w1;
              if (signY < 0) s0 = s1; else if (signY > 0) n0 = n1;
              mode = MODE_HANDLE;
              move(event);
            }
            break;
          }
          case 32: { // SPACE
            if (mode === MODE_SPACE) {
              if (event.altKey) {
                if (signX) e0 = e1 - dx * signX, w0 = w1 + dx * signX;
                if (signY) s0 = s1 - dy * signY, n0 = n1 + dy * signY;
                mode = MODE_CENTER;
              } else {
                if (signX < 0) e0 = e1; else if (signX > 0) w0 = w1;
                if (signY < 0) s0 = s1; else if (signY > 0) n0 = n1;
                mode = MODE_HANDLE;
              }
              overlay.attr("cursor", cursors[type]);
              move(event);
            }
            break;
          }
          default: return;
        }
        noevent$1(event);
      }
    }

    function touchmoved(event) {
      emitter(this, arguments).moved(event);
    }

    function touchended(event) {
      emitter(this, arguments).ended(event);
    }

    function initialize() {
      var state = this.__brush || {selection: null};
      state.extent = number2(extent.apply(this, arguments));
      state.dim = dim;
      return state;
    }

    brush.extent = function(_) {
      return arguments.length ? (extent = typeof _ === "function" ? _ : constant$3(number2(_)), brush) : extent;
    };

    brush.filter = function(_) {
      return arguments.length ? (filter = typeof _ === "function" ? _ : constant$3(!!_), brush) : filter;
    };

    brush.touchable = function(_) {
      return arguments.length ? (touchable = typeof _ === "function" ? _ : constant$3(!!_), brush) : touchable;
    };

    brush.handleSize = function(_) {
      return arguments.length ? (handleSize = +_, brush) : handleSize;
    };

    brush.keyModifiers = function(_) {
      return arguments.length ? (keys = !!_, brush) : keys;
    };

    brush.on = function() {
      var value = listeners.on.apply(listeners, arguments);
      return value === listeners ? brush : value;
    };

    return brush;
  }

  // https://d3js.org/d3-path/ v3.1.1 Copyright 2015-2026 Mike Bostock
  const pi = Math.PI,
      tau = 2 * pi,
      epsilon$1 = 1e-6,
      tauEpsilon = tau - epsilon$1;

  function append(strings) {
    this._ += strings[0];
    for (let i = 1, n = strings.length; i < n; ++i) {
      this._ += arguments[i] + strings[i];
    }
  }

  function appendRound(digits) {
    let d = Math.floor(digits);
    if (!(d >= 0)) throw new Error(`invalid digits: ${digits}`);
    if (d > 15) return append;
    const k = 10 ** d;
    return function(strings) {
      this._ += strings[0];
      for (let i = 1, n = strings.length; i < n; ++i) {
        this._ += Math.round(arguments[i] * k) / k + strings[i];
      }
    };
  }

  function equal(x0, y0, x1, y1) {
    return x0 === x1 && y0 === y1;
  }

  function equalRound(digits) {
    const d = Math.floor(digits);
    if (!(d <= 15)) return equal;
    const k = 10 ** d;
    const r = function(value) {
      return Math.round(value * k);
    };
    return function(x0, y0, x1, y1) {
      return r(x0) === r(x1) && r(y0) === r(y1);
    };
  }

  class Path {
    constructor(digits) {
      this._x0 = this._y0 = // start of current subpath
      this._x1 = this._y1 = null; // end of current subpath
      this._ = "";
      this._append = digits == null ? append : appendRound(digits);
      this._equal = digits == null ? equal : equalRound(digits);
    }
    moveTo(x, y) {
      this._append`M${this._x0 = this._x1 = +x},${this._y0 = this._y1 = +y}`;
    }
    closePath() {
      if (this._x1 !== null) {
        this._x1 = this._x0, this._y1 = this._y0;
        this._append`Z`;
      }
    }
    lineTo(x, y) {
      this._append`L${this._x1 = +x},${this._y1 = +y}`;
    }
    quadraticCurveTo(x1, y1, x, y) {
      this._append`Q${+x1},${+y1},${this._x1 = +x},${this._y1 = +y}`;
    }
    bezierCurveTo(x1, y1, x2, y2, x, y) {
      this._append`C${+x1},${+y1},${+x2},${+y2},${this._x1 = +x},${this._y1 = +y}`;
    }
    arcTo(x1, y1, x2, y2, r) {
      x1 = +x1, y1 = +y1, x2 = +x2, y2 = +y2, r = +r;

      // Is the radius negative? Error.
      if (r < 0) throw new Error(`negative radius: ${r}`);

      let x0 = this._x1,
          y0 = this._y1,
          x21 = x2 - x1,
          y21 = y2 - y1,
          x01 = x0 - x1,
          y01 = y0 - y1,
          l01_2 = x01 * x01 + y01 * y01;

      // Is this path empty? Move to (x1,y1).
      if (this._x1 === null) {
        this._append`M${this._x1 = x1},${this._y1 = y1}`;
      }

      // Or, is (x1,y1) coincident with (x0,y0)? Do nothing.
      else if (!(l01_2 > epsilon$1));

      // Or, are (x0,y0), (x1,y1) and (x2,y2) collinear?
      // Equivalently, is (x1,y1) coincident with (x2,y2)?
      // Or, is the radius zero? Line to (x1,y1).
      else if (!(Math.abs(y01 * x21 - y21 * x01) > epsilon$1) || !r) {
        this._append`L${this._x1 = x1},${this._y1 = y1}`;
      }

      // Otherwise, draw an arc!
      else {
        let x20 = x2 - x0,
            y20 = y2 - y0,
            l21_2 = x21 * x21 + y21 * y21,
            l20_2 = x20 * x20 + y20 * y20,
            l21 = Math.sqrt(l21_2),
            l01 = Math.sqrt(l01_2),
            l = r * Math.tan((pi - Math.acos((l21_2 + l01_2 - l20_2) / (2 * l21 * l01))) / 2),
            t01 = l / l01,
            t21 = l / l21;

        // If the start tangent is not coincident with (x0,y0), line to.
        if (Math.abs(t01 - 1) > epsilon$1) {
          this._append`L${x1 + t01 * x01},${y1 + t01 * y01}`;
        }

        this._append`A${r},${r},0,0,${+(y01 * x20 > x01 * y20)},${this._x1 = x1 + t21 * x21},${this._y1 = y1 + t21 * y21}`;
      }
    }
    arc(x, y, r, a0, a1, ccw) {
      x = +x, y = +y, r = +r, ccw = !!ccw;

      // Is the radius negative? Error.
      if (r < 0) throw new Error(`negative radius: ${r}`);

      let dx = r * Math.cos(a0),
          dy = r * Math.sin(a0),
          x0 = x + dx,
          y0 = y + dy,
          cw = 1 ^ ccw,
          da = ccw ? a0 - a1 : a1 - a0;

      // Is this path empty? Move to (x0,y0).
      if (this._x1 === null) {
        this._append`M${x0},${y0}`;
      }

      // Or, is (x0,y0) not coincident with the previous point? Line to (x0,y0).
      else if (Math.abs(this._x1 - x0) > epsilon$1 || Math.abs(this._y1 - y0) > epsilon$1) {
        this._append`L${x0},${y0}`;
      }

      // Is this arc empty? We’re done.
      if (!r) return;

      // Does the angle go the wrong way? Flip the direction.
      if (da < 0) da = da % tau + tau;

      // Is this a complete circle? Draw two arcs to complete the circle.
      if (da > tauEpsilon) {
        this._append`A${r},${r},0,1,${cw},${x - dx},${y - dy}A${r},${r},0,1,${cw},${this._x1 = x0},${this._y1 = y0}`;
      }

      // Is this arc non-empty? Draw an arc!
      else if (da > epsilon$1) {
        // If the start and end points are coincident after rounding, we need to draw two consecutive arcs.
        const x1 = x + r * Math.cos(a1);
        const y1 = y + r * Math.sin(a1);
        if (da >= pi && this._equal(x0, y0, x1, y1)) {
          da /= 2;
          let a00 = a0 + da;
          this._append`A${r},${r},0,${+(da >= pi)},${cw},${x + r * Math.cos(a00)},${y + r * Math.sin(a00)}`;
        }
        this._append`A${r},${r},0,${+(da >= pi)},${cw},${this._x1 = x1},${this._y1 = y1}`;
      }
    }
    rect(x, y, w, h) {
      this._append`M${this._x0 = this._x1 = +x},${this._y0 = this._y1 = +y}h${w = +w}v${+h}h${-w}Z`;
    }
    toString() {
      return this._;
    }
  }

  // https://d3js.org/d3-format/ v3.1.3 Copyright 2010-2026 Mike Bostock
  function formatDecimal(x) {
    return Math.abs(x = Math.round(x)) >= 1e21
        ? x.toLocaleString("en").replace(/,/g, "")
        : x.toString(10);
  }

  // Computes the decimal coefficient and exponent of the specified number x with
  // significant digits p, where x is positive and p is in [1, 21] or undefined.
  // For example, formatDecimalParts(1.23) returns ["123", 0].
  function formatDecimalParts(x, p) {
    if (!isFinite(x) || x === 0) return null; // NaN, ±Infinity, ±0
    var i = (x = p ? x.toExponential(p - 1) : x.toExponential()).indexOf("e"), coefficient = x.slice(0, i);

    // The string returned by toExponential either has the form \d\.\d+e[-+]\d+
    // (e.g., 1.2e+3) or the form \de[-+]\d+ (e.g., 1e+3).
    return [
      coefficient.length > 1 ? coefficient[0] + coefficient.slice(2) : coefficient,
      +x.slice(i + 1)
    ];
  }

  function exponent(x) {
    return x = formatDecimalParts(Math.abs(x)), x ? x[1] : NaN;
  }

  function formatGroup(grouping, thousands) {
    return function(value, width) {
      var i = value.length,
          t = [],
          j = 0,
          g = grouping[0],
          length = 0;

      while (i > 0 && g > 0) {
        if (length + g + 1 > width) g = Math.max(1, width - length);
        t.push(value.substring(i -= g, i + g));
        if ((length += g + 1) > width) break;
        g = grouping[j = (j + 1) % grouping.length];
      }

      return t.reverse().join(thousands);
    };
  }

  function formatNumerals(numerals) {
    return function(value) {
      return value.replace(/[0-9]/g, function(i) {
        return numerals[+i];
      });
    };
  }

  // [[fill]align][sign][symbol][0][width][,][.precision][~][type]
  var re = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;

  function formatSpecifier(specifier) {
    if (!(match = re.exec(specifier))) throw new Error("invalid format: " + specifier);
    var match;
    return new FormatSpecifier({
      fill: match[1],
      align: match[2],
      sign: match[3],
      symbol: match[4],
      zero: match[5],
      width: match[6],
      comma: match[7],
      precision: match[8] && match[8].slice(1),
      trim: match[9],
      type: match[10]
    });
  }

  formatSpecifier.prototype = FormatSpecifier.prototype; // instanceof

  function FormatSpecifier(specifier) {
    this.fill = specifier.fill === undefined ? " " : specifier.fill + "";
    this.align = specifier.align === undefined ? ">" : specifier.align + "";
    this.sign = specifier.sign === undefined ? "-" : specifier.sign + "";
    this.symbol = specifier.symbol === undefined ? "" : specifier.symbol + "";
    this.zero = !!specifier.zero;
    this.width = specifier.width === undefined ? undefined : +specifier.width;
    this.comma = !!specifier.comma;
    this.precision = specifier.precision === undefined ? undefined : +specifier.precision;
    this.trim = !!specifier.trim;
    this.type = specifier.type === undefined ? "" : specifier.type + "";
  }

  FormatSpecifier.prototype.toString = function() {
    return this.fill
        + this.align
        + this.sign
        + this.symbol
        + (this.zero ? "0" : "")
        + (this.width === undefined ? "" : Math.max(1, this.width | 0))
        + (this.comma ? "," : "")
        + (this.precision === undefined ? "" : "." + Math.max(0, this.precision | 0))
        + (this.trim ? "~" : "")
        + this.type;
  };

  // Trims insignificant zeros, e.g., replaces 1.2000k with 1.2k.
  function formatTrim(s) {
    out: for (var n = s.length, i = 1, i0 = -1, i1; i < n; ++i) {
      switch (s[i]) {
        case ".": i0 = i1 = i; break;
        case "0": if (i0 === 0) i0 = i; i1 = i; break;
        default: if (!+s[i]) break out; if (i0 > 0) i0 = 0; break;
      }
    }
    return i0 > 0 ? s.slice(0, i0) + s.slice(i1 + 1) : s;
  }

  var prefixExponent;

  function formatPrefixAuto(x, p) {
    var d = formatDecimalParts(x, p);
    if (!d) return prefixExponent = undefined, x.toPrecision(p);
    var coefficient = d[0],
        exponent = d[1],
        i = exponent - (prefixExponent = Math.max(-8, Math.min(8, Math.floor(exponent / 3))) * 3) + 1,
        n = coefficient.length;
    return i === n ? coefficient
        : i > n ? coefficient + new Array(i - n + 1).join("0")
        : i > 0 ? coefficient.slice(0, i) + "." + coefficient.slice(i)
        : "0." + new Array(1 - i).join("0") + formatDecimalParts(x, Math.max(0, p + i - 1))[0]; // less than 1y!
  }

  function formatRounded(x, p) {
    var d = formatDecimalParts(x, p);
    if (!d) return x + "";
    var coefficient = d[0],
        exponent = d[1];
    return exponent < 0 ? "0." + new Array(-exponent).join("0") + coefficient
        : coefficient.length > exponent + 1 ? coefficient.slice(0, exponent + 1) + "." + coefficient.slice(exponent + 1)
        : coefficient + new Array(exponent - coefficient.length + 2).join("0");
  }

  var formatTypes = {
    "%": (x, p) => (x * 100).toFixed(p),
    "b": (x) => Math.round(x).toString(2),
    "c": (x) => x + "",
    "d": formatDecimal,
    "e": (x, p) => x.toExponential(p),
    "f": (x, p) => x.toFixed(p),
    "g": (x, p) => x.toPrecision(p),
    "o": (x) => Math.round(x).toString(8),
    "p": (x, p) => formatRounded(x * 100, p),
    "r": formatRounded,
    "s": formatPrefixAuto,
    "X": (x) => Math.round(x).toString(16).toUpperCase(),
    "x": (x) => Math.round(x).toString(16)
  };

  function identity$2(x) {
    return x;
  }

  var map = Array.prototype.map,
      prefixes = ["y","z","a","f","p","n","µ","m","","k","M","G","T","P","E","Z","Y"];

  function formatLocale$1(locale) {
    var group = locale.grouping === undefined || locale.thousands === undefined ? identity$2 : formatGroup(map.call(locale.grouping, Number), locale.thousands + ""),
        currencyPrefix = locale.currency === undefined ? "" : locale.currency[0] + "",
        currencySuffix = locale.currency === undefined ? "" : locale.currency[1] + "",
        decimal = locale.decimal === undefined ? "." : locale.decimal + "",
        numerals = locale.numerals === undefined ? identity$2 : formatNumerals(map.call(locale.numerals, String)),
        percent = locale.percent === undefined ? "%" : locale.percent + "",
        minus = locale.minus === undefined ? "−" : locale.minus + "",
        nan = locale.nan === undefined ? "NaN" : locale.nan + "";

    function newFormat(specifier, options) {
      specifier = formatSpecifier(specifier);

      var fill = specifier.fill,
          align = specifier.align,
          sign = specifier.sign,
          symbol = specifier.symbol,
          zero = specifier.zero,
          width = specifier.width,
          comma = specifier.comma,
          precision = specifier.precision,
          trim = specifier.trim,
          type = specifier.type;

      // The "n" type is an alias for ",g".
      if (type === "n") comma = true, type = "g";

      // The "" type, and any invalid type, is an alias for ".12~g".
      else if (!formatTypes[type]) precision === undefined && (precision = 12), trim = true, type = "g";

      // If zero fill is specified, padding goes after sign and before digits.
      if (zero || (fill === "0" && align === "=")) zero = true, fill = "0", align = "=";

      // Compute the prefix and suffix.
      // For SI-prefix, the suffix is lazily computed.
      var prefix = (options && options.prefix !== undefined ? options.prefix : "") + (symbol === "$" ? currencyPrefix : symbol === "#" && /[boxX]/.test(type) ? "0" + type.toLowerCase() : ""),
          suffix = (symbol === "$" ? currencySuffix : /[%p]/.test(type) ? percent : "") + (options && options.suffix !== undefined ? options.suffix : "");

      // What format function should we use?
      // Is this an integer type?
      // Can this type generate exponential notation?
      var formatType = formatTypes[type],
          maybeSuffix = /[defgprs%]/.test(type);

      // Set the default precision if not specified,
      // or clamp the specified precision to the supported range.
      // For significant precision, it must be in [1, 21].
      // For fixed precision, it must be in [0, 20].
      precision = precision === undefined ? 6
          : /[gprs]/.test(type) ? Math.max(1, Math.min(21, precision))
          : Math.max(0, Math.min(20, precision));

      function format(value) {
        var valuePrefix = prefix,
            valueSuffix = suffix,
            i, n, c;

        if (type === "c") {
          valueSuffix = formatType(value) + valueSuffix;
          value = "";
        } else {
          value = +value;

          // Determine the sign. -0 is not less than 0, but 1 / -0 is!
          var valueNegative = value < 0 || 1 / value < 0;

          // Perform the initial formatting.
          value = isNaN(value) ? nan : formatType(Math.abs(value), precision);

          // Trim insignificant zeros.
          if (trim) value = formatTrim(value);

          // If a negative value rounds to zero after formatting, and no explicit positive sign is requested, hide the sign.
          if (valueNegative && +value === 0 && sign !== "+") valueNegative = false;

          // Compute the prefix and suffix.
          valuePrefix = (valueNegative ? (sign === "(" ? sign : minus) : sign === "-" || sign === "(" ? "" : sign) + valuePrefix;
          valueSuffix = (type === "s" && !isNaN(value) && prefixExponent !== undefined ? prefixes[8 + prefixExponent / 3] : "") + valueSuffix + (valueNegative && sign === "(" ? ")" : "");

          // Break the formatted value into the integer “value” part that can be
          // grouped, and fractional or exponential “suffix” part that is not.
          if (maybeSuffix) {
            i = -1, n = value.length;
            while (++i < n) {
              if (c = value.charCodeAt(i), 48 > c || c > 57) {
                valueSuffix = (c === 46 ? decimal + value.slice(i + 1) : value.slice(i)) + valueSuffix;
                value = value.slice(0, i);
                break;
              }
            }
          }
        }

        // If the fill character is not "0", grouping is applied before padding.
        if (comma && !zero) value = group(value, Infinity);

        // Compute the padding.
        var length = valuePrefix.length + value.length + valueSuffix.length,
            padding = length < width ? new Array(width - length + 1).join(fill) : "";

        // If the fill character is "0", grouping is applied after padding.
        if (comma && zero) value = group(padding + value, padding.length ? width - valueSuffix.length : Infinity), padding = "";

        // Reconstruct the final output based on the desired alignment.
        switch (align) {
          case "<": value = valuePrefix + value + valueSuffix + padding; break;
          case "=": value = valuePrefix + padding + value + valueSuffix; break;
          case "^": value = padding.slice(0, length = padding.length >> 1) + valuePrefix + value + valueSuffix + padding.slice(length); break;
          default: value = padding + valuePrefix + value + valueSuffix; break;
        }

        return numerals(value);
      }

      format.toString = function() {
        return specifier + "";
      };

      return format;
    }

    function formatPrefix(specifier, value) {
      var e = Math.max(-8, Math.min(8, Math.floor(exponent(value) / 3))) * 3,
          k = Math.pow(10, -e),
          f = newFormat((specifier = formatSpecifier(specifier), specifier.type = "f", specifier), {suffix: prefixes[8 + e / 3]});
      return function(value) {
        return f(k * value);
      };
    }

    return {
      format: newFormat,
      formatPrefix: formatPrefix
    };
  }

  var locale$1;
  var format;
  var formatPrefix;

  defaultLocale$1({
    thousands: ",",
    grouping: [3],
    currency: ["$", ""]
  });

  function defaultLocale$1(definition) {
    locale$1 = formatLocale$1(definition);
    format = locale$1.format;
    formatPrefix = locale$1.formatPrefix;
    return locale$1;
  }

  function precisionFixed(step) {
    return Math.max(0, -exponent(Math.abs(step)));
  }

  function precisionPrefix(step, value) {
    return Math.max(0, Math.max(-8, Math.min(8, Math.floor(exponent(value) / 3))) * 3 - exponent(Math.abs(step)));
  }

  function precisionRound(step, max) {
    step = Math.abs(step), max = Math.abs(max) - step;
    return Math.max(0, exponent(max) - exponent(step)) + 1;
  }

  // https://d3js.org/d3-hierarchy/ v3.1.3 Copyright 2010-2026 Mike Bostock

  function count(node) {
    var sum = 0,
        children = node.children,
        i = children && children.length;
    if (!i) sum = 1;
    else while (--i >= 0) sum += children[i].value;
    node.value = sum;
  }

  function node_count() {
    return this.eachAfter(count);
  }

  function node_each(callback, that) {
    let index = -1;
    for (const node of this) {
      callback.call(that, node, ++index, this);
    }
    return this;
  }

  function node_eachBefore(callback, that) {
    var node = this, nodes = [node], children, i, index = -1;
    while (node = nodes.pop()) {
      callback.call(that, node, ++index, this);
      if (children = node.children) {
        for (i = children.length - 1; i >= 0; --i) {
          nodes.push(children[i]);
        }
      }
    }
    return this;
  }

  function node_eachAfter(callback, that) {
    var node = this, nodes = [node], next = [], children, i, n, index = -1;
    while (node = nodes.pop()) {
      next.push(node);
      if (children = node.children) {
        for (i = 0, n = children.length; i < n; ++i) {
          nodes.push(children[i]);
        }
      }
    }
    while (node = next.pop()) {
      callback.call(that, node, ++index, this);
    }
    return this;
  }

  function node_find(callback, that) {
    let index = -1;
    for (const node of this) {
      if (callback.call(that, node, ++index, this)) {
        return node;
      }
    }
  }

  function node_sum(value) {
    return this.eachAfter(function(node) {
      var sum = +value(node.data) || 0,
          children = node.children,
          i = children && children.length;
      while (--i >= 0) sum += children[i].value;
      node.value = sum;
    });
  }

  function node_sort(compare) {
    return this.eachBefore(function(node) {
      if (node.children) {
        node.children.sort(compare);
      }
    });
  }

  function node_path(end) {
    var start = this,
        ancestor = leastCommonAncestor(start, end),
        nodes = [start];
    while (start !== ancestor) {
      start = start.parent;
      nodes.push(start);
    }
    var k = nodes.length;
    while (end !== ancestor) {
      nodes.splice(k, 0, end);
      end = end.parent;
    }
    return nodes;
  }

  function leastCommonAncestor(a, b) {
    if (a === b) return a;
    var aNodes = a.ancestors(),
        bNodes = b.ancestors(),
        c = null;
    a = aNodes.pop();
    b = bNodes.pop();
    while (a === b) {
      c = a;
      a = aNodes.pop();
      b = bNodes.pop();
    }
    return c;
  }

  function node_ancestors() {
    var node = this, nodes = [node];
    while (node = node.parent) {
      nodes.push(node);
    }
    return nodes;
  }

  function node_descendants() {
    return Array.from(this);
  }

  function node_leaves() {
    var leaves = [];
    this.eachBefore(function(node) {
      if (!node.children) {
        leaves.push(node);
      }
    });
    return leaves;
  }

  function node_links() {
    var root = this, links = [];
    root.each(function(node) {
      if (node !== root) { // Don’t include the root’s parent, if any.
        links.push({source: node.parent, target: node});
      }
    });
    return links;
  }

  function* node_iterator() {
    var node = this, current, next = [node], children, i, n;
    do {
      current = next.reverse(), next = [];
      while (node = current.pop()) {
        yield node;
        if (children = node.children) {
          for (i = 0, n = children.length; i < n; ++i) {
            next.push(children[i]);
          }
        }
      }
    } while (next.length);
  }

  function hierarchy(data, children) {
    if (data instanceof Map) {
      data = [undefined, data];
      if (children === undefined) children = mapChildren;
    } else if (children === undefined) {
      children = objectChildren;
    }

    var root = new Node$1(data),
        node,
        nodes = [root],
        child,
        childs,
        i,
        n;

    while (node = nodes.pop()) {
      if ((childs = children(node.data)) && (n = (childs = Array.from(childs)).length)) {
        node.children = childs;
        for (i = n - 1; i >= 0; --i) {
          nodes.push(child = childs[i] = new Node$1(childs[i]));
          child.parent = node;
          child.depth = node.depth + 1;
        }
      }
    }

    return root.eachBefore(computeHeight);
  }

  function node_copy() {
    return hierarchy(this).eachBefore(copyData);
  }

  function objectChildren(d) {
    return d.children;
  }

  function mapChildren(d) {
    return Array.isArray(d) ? d[1] : null;
  }

  function copyData(node) {
    if (node.data.value !== undefined) node.value = node.data.value;
    node.data = node.data.data;
  }

  function computeHeight(node) {
    var height = 0;
    do node.height = height;
    while ((node = node.parent) && (node.height < ++height));
  }

  function Node$1(data) {
    this.data = data;
    this.depth =
    this.height = 0;
    this.parent = null;
  }

  Node$1.prototype = hierarchy.prototype = {
    constructor: Node$1,
    count: node_count,
    each: node_each,
    eachAfter: node_eachAfter,
    eachBefore: node_eachBefore,
    find: node_find,
    sum: node_sum,
    sort: node_sort,
    path: node_path,
    ancestors: node_ancestors,
    descendants: node_descendants,
    leaves: node_leaves,
    links: node_links,
    copy: node_copy,
    [Symbol.iterator]: node_iterator
  };

  function treemapDice(parent, x0, y0, x1, y1) {
    var nodes = parent.children,
        node,
        i = -1,
        n = nodes.length,
        k = parent.value && (x1 - x0) / parent.value;

    while (++i < n) {
      node = nodes[i], node.y0 = y0, node.y1 = y1;
      node.x0 = x0, node.x1 = x0 += node.value * k;
    }
  }

  Object.create(Node$1.prototype);

  function treemapSlice(parent, x0, y0, x1, y1) {
    var nodes = parent.children,
        node,
        i = -1,
        n = nodes.length,
        k = parent.value && (y1 - y0) / parent.value;

    while (++i < n) {
      node = nodes[i], node.x0 = x0, node.x1 = x1;
      node.y0 = y0, node.y1 = y0 += node.value * k;
    }
  }

  var phi = (1 + Math.sqrt(5)) / 2;

  function squarifyRatio(ratio, parent, x0, y0, x1, y1) {
    var rows = [],
        nodes = parent.children,
        row,
        nodeValue,
        i0 = 0,
        i1 = 0,
        n = nodes.length,
        dx, dy,
        value = parent.value,
        sumValue,
        minValue,
        maxValue,
        newRatio,
        minRatio,
        alpha,
        beta;

    while (i0 < n) {
      dx = x1 - x0, dy = y1 - y0;

      // Find the next non-empty node.
      do sumValue = nodes[i1++].value; while (!sumValue && i1 < n);
      minValue = maxValue = sumValue;
      alpha = Math.max(dy / dx, dx / dy) / (value * ratio);
      beta = sumValue * sumValue * alpha;
      minRatio = Math.max(maxValue / beta, beta / minValue);

      // Keep adding nodes while the aspect ratio maintains or improves.
      for (; i1 < n; ++i1) {
        sumValue += nodeValue = nodes[i1].value;
        if (nodeValue < minValue) minValue = nodeValue;
        if (nodeValue > maxValue) maxValue = nodeValue;
        beta = sumValue * sumValue * alpha;
        newRatio = Math.max(maxValue / beta, beta / minValue);
        if (newRatio > minRatio) { sumValue -= nodeValue; break; }
        minRatio = newRatio;
      }

      // Position and record the row orientation.
      rows.push(row = {value: sumValue, dice: dx < dy, children: nodes.slice(i0, i1)});
      if (row.dice) treemapDice(row, x0, y0, x1, value ? y0 += dy * sumValue / value : y1);
      else treemapSlice(row, x0, y0, value ? x0 += dx * sumValue / value : x1, y1);
      value -= sumValue, i0 = i1;
    }

    return rows;
  }

  ((function custom(ratio) {

    function squarify(parent, x0, y0, x1, y1) {
      squarifyRatio(ratio, parent, x0, y0, x1, y1);
    }

    squarify.ratio = function(x) {
      return custom((x = +x) > 1 ? x : 1);
    };

    return squarify;
  }))(phi);

  ((function custom(ratio) {

    function resquarify(parent, x0, y0, x1, y1) {
      if ((rows = parent._squarify) && (rows.ratio === ratio)) {
        var rows,
            row,
            nodes,
            i,
            j = -1,
            n,
            m = rows.length,
            value = parent.value;

        while (++j < m) {
          row = rows[j], nodes = row.children;
          for (i = row.value = 0, n = nodes.length; i < n; ++i) row.value += nodes[i].value;
          if (row.dice) treemapDice(row, x0, y0, x1, value ? y0 += (y1 - y0) * row.value / value : y1);
          else treemapSlice(row, x0, y0, value ? x0 += (x1 - x0) * row.value / value : x1, y1);
          value -= row.value;
        }
      } else {
        parent._squarify = rows = squarifyRatio(ratio, parent, x0, y0, x1, y1);
        rows.ratio = ratio;
      }
    }

    resquarify.ratio = function(x) {
      return custom((x = +x) > 1 ? x : 1);
    };

    return resquarify;
  }))(phi);

  // https://d3js.org/d3-time/ v3.1.1 Copyright 2010-2026 Mike Bostock

  const t0 = new Date, t1 = new Date;

  function timeInterval(floori, offseti, count, field) {

    function interval(date) {
      return floori(date = arguments.length === 0 ? new Date : new Date(+date)), date;
    }

    interval.floor = (date) => {
      return floori(date = new Date(+date)), date;
    };

    interval.ceil = (date) => {
      return floori(date = new Date(date - 1)), offseti(date, 1), floori(date), date;
    };

    interval.round = (date) => {
      const d0 = interval(date), d1 = interval.ceil(date);
      return date - d0 < d1 - date ? d0 : d1;
    };

    interval.offset = (date, step) => {
      return offseti(date = new Date(+date), step == null ? 1 : Math.floor(step)), date;
    };

    interval.range = (start, stop, step) => {
      const range = [];
      start = interval.ceil(start);
      step = step == null ? 1 : Math.floor(step);
      if (!(start < stop) || !(step > 0)) return range; // also handles Invalid Date
      let previous;
      do range.push(previous = new Date(+start)), offseti(start, step), floori(start);
      while (previous < start && start < stop);
      return range;
    };

    interval.filter = (test) => {
      return timeInterval((date) => {
        if (date >= date) while (floori(date), !test(date)) date.setTime(date - 1);
      }, (date, step) => {
        if (date >= date) {
          if (step < 0) while (++step <= 0) {
            while (offseti(date, -1), !test(date)) {} // eslint-disable-line no-empty
          } else while (--step >= 0) {
            while (offseti(date, 1), !test(date)) {} // eslint-disable-line no-empty
          }
        }
      });
    };

    if (count) {
      interval.count = (start, end) => {
        t0.setTime(+start), t1.setTime(+end);
        floori(t0), floori(t1);
        return Math.floor(count(t0, t1));
      };

      interval.every = (step) => {
        step = Math.floor(step);
        return !isFinite(step) || !(step > 0) ? null
            : !(step > 1) ? interval
            : interval.filter(field
                ? (d) => field(d) % step === 0
                : (d) => interval.count(0, d) % step === 0);
      };
    }

    return interval;
  }

  const millisecond = timeInterval(() => {
    // noop
  }, (date, step) => {
    date.setTime(+date + step);
  }, (start, end) => {
    return end - start;
  });

  // An optimized implementation for this simple case.
  millisecond.every = (k) => {
    k = Math.floor(k);
    if (!isFinite(k) || !(k > 0)) return null;
    if (!(k > 1)) return millisecond;
    return timeInterval((date) => {
      date.setTime(Math.floor(date / k) * k);
    }, (date, step) => {
      date.setTime(+date + step * k);
    }, (start, end) => {
      return (end - start) / k;
    });
  };

  millisecond.range;

  const durationSecond = 1000;
  const durationMinute = durationSecond * 60;
  const durationHour = durationMinute * 60;
  const durationDay = durationHour * 24;
  const durationWeek = durationDay * 7;

  const second = timeInterval((date) => {
    date.setTime(date - date.getMilliseconds());
  }, (date, step) => {
    date.setTime(+date + step * durationSecond);
  }, (start, end) => {
    return (end - start) / durationSecond;
  }, (date) => {
    return date.getUTCSeconds();
  });

  second.range;

  const timeMinute = timeInterval((date) => {
    date.setTime(date - date.getMilliseconds() - date.getSeconds() * durationSecond);
  }, (date, step) => {
    date.setTime(+date + step * durationMinute);
  }, (start, end) => {
    return (end - start) / durationMinute;
  }, (date) => {
    return date.getMinutes();
  });

  timeMinute.range;

  const utcMinute = timeInterval((date) => {
    date.setUTCSeconds(0, 0);
  }, (date, step) => {
    date.setTime(+date + step * durationMinute);
  }, (start, end) => {
    return (end - start) / durationMinute;
  }, (date) => {
    return date.getUTCMinutes();
  });

  utcMinute.range;

  const timeHour = timeInterval((date) => {
    date.setTime(date - date.getMilliseconds() - date.getSeconds() * durationSecond - date.getMinutes() * durationMinute);
  }, (date, step) => {
    date.setTime(+date + step * durationHour);
  }, (start, end) => {
    return (end - start) / durationHour;
  }, (date) => {
    return date.getHours();
  });

  timeHour.range;

  const utcHour = timeInterval((date) => {
    date.setUTCMinutes(0, 0, 0);
  }, (date, step) => {
    date.setTime(+date + step * durationHour);
  }, (start, end) => {
    return (end - start) / durationHour;
  }, (date) => {
    return date.getUTCHours();
  });

  utcHour.range;

  const timeDay = timeInterval(
    date => date.setHours(0, 0, 0, 0),
    (date, step) => date.setDate(date.getDate() + step),
    (start, end) => (end - start - (end.getTimezoneOffset() - start.getTimezoneOffset()) * durationMinute) / durationDay,
    date => date.getDate() - 1
  );

  timeDay.range;

  const utcDay = timeInterval((date) => {
    date.setUTCHours(0, 0, 0, 0);
  }, (date, step) => {
    date.setUTCDate(date.getUTCDate() + step);
  }, (start, end) => {
    return (end - start) / durationDay;
  }, (date) => {
    return date.getUTCDate() - 1;
  });

  utcDay.range;

  const unixDay = timeInterval((date) => {
    date.setUTCHours(0, 0, 0, 0);
  }, (date, step) => {
    date.setUTCDate(date.getUTCDate() + step);
  }, (start, end) => {
    return (end - start) / durationDay;
  }, (date) => {
    return Math.floor(date / durationDay);
  });

  unixDay.range;

  function timeWeekday(i) {
    return timeInterval((date) => {
      date.setDate(date.getDate() - (date.getDay() + 7 - i) % 7);
      date.setHours(0, 0, 0, 0);
    }, (date, step) => {
      date.setDate(date.getDate() + step * 7);
    }, (start, end) => {
      return (end - start - (end.getTimezoneOffset() - start.getTimezoneOffset()) * durationMinute) / durationWeek;
    });
  }

  const timeSunday = timeWeekday(0);
  const timeMonday = timeWeekday(1);
  const timeTuesday = timeWeekday(2);
  const timeWednesday = timeWeekday(3);
  const timeThursday = timeWeekday(4);
  const timeFriday = timeWeekday(5);
  const timeSaturday = timeWeekday(6);

  timeSunday.range;
  timeMonday.range;
  timeTuesday.range;
  timeWednesday.range;
  timeThursday.range;
  timeFriday.range;
  timeSaturday.range;

  function utcWeekday(i) {
    return timeInterval((date) => {
      date.setUTCDate(date.getUTCDate() - (date.getUTCDay() + 7 - i) % 7);
      date.setUTCHours(0, 0, 0, 0);
    }, (date, step) => {
      date.setUTCDate(date.getUTCDate() + step * 7);
    }, (start, end) => {
      return (end - start) / durationWeek;
    });
  }

  const utcSunday = utcWeekday(0);
  const utcMonday = utcWeekday(1);
  const utcTuesday = utcWeekday(2);
  const utcWednesday = utcWeekday(3);
  const utcThursday = utcWeekday(4);
  const utcFriday = utcWeekday(5);
  const utcSaturday = utcWeekday(6);

  utcSunday.range;
  utcMonday.range;
  utcTuesday.range;
  utcWednesday.range;
  utcThursday.range;
  utcFriday.range;
  utcSaturday.range;

  const timeMonth = timeInterval((date) => {
    date.setDate(1);
    date.setHours(0, 0, 0, 0);
  }, (date, step) => {
    date.setMonth(date.getMonth() + step);
  }, (start, end) => {
    return end.getMonth() - start.getMonth() + (end.getFullYear() - start.getFullYear()) * 12;
  }, (date) => {
    return date.getMonth();
  });

  timeMonth.range;

  const utcMonth = timeInterval((date) => {
    date.setUTCDate(1);
    date.setUTCHours(0, 0, 0, 0);
  }, (date, step) => {
    date.setUTCMonth(date.getUTCMonth() + step);
  }, (start, end) => {
    return end.getUTCMonth() - start.getUTCMonth() + (end.getUTCFullYear() - start.getUTCFullYear()) * 12;
  }, (date) => {
    return date.getUTCMonth();
  });

  utcMonth.range;

  const timeYear = timeInterval((date) => {
    date.setMonth(0, 1);
    date.setHours(0, 0, 0, 0);
  }, (date, step) => {
    date.setFullYear(date.getFullYear() + step);
  }, (start, end) => {
    return end.getFullYear() - start.getFullYear();
  }, (date) => {
    return date.getFullYear();
  });

  // An optimized implementation for this simple case.
  timeYear.every = (k) => {
    return !isFinite(k = Math.floor(k)) || !(k > 0) ? null : timeInterval((date) => {
      date.setFullYear(Math.floor(date.getFullYear() / k) * k);
      date.setMonth(0, 1);
      date.setHours(0, 0, 0, 0);
    }, (date, step) => {
      date.setFullYear(date.getFullYear() + step * k);
    });
  };

  timeYear.range;

  const utcYear = timeInterval((date) => {
    date.setUTCMonth(0, 1);
    date.setUTCHours(0, 0, 0, 0);
  }, (date, step) => {
    date.setUTCFullYear(date.getUTCFullYear() + step);
  }, (start, end) => {
    return end.getUTCFullYear() - start.getUTCFullYear();
  }, (date) => {
    return date.getUTCFullYear();
  });

  // An optimized implementation for this simple case.
  utcYear.every = (k) => {
    return !isFinite(k = Math.floor(k)) || !(k > 0) ? null : timeInterval((date) => {
      date.setUTCFullYear(Math.floor(date.getUTCFullYear() / k) * k);
      date.setUTCMonth(0, 1);
      date.setUTCHours(0, 0, 0, 0);
    }, (date, step) => {
      date.setUTCFullYear(date.getUTCFullYear() + step * k);
    });
  };

  utcYear.range;

  // https://d3js.org/d3-time-format/ v4.1.1 Copyright 2010-2026 Mike Bostock

  function localDate(d) {
    if (0 <= d.y && d.y < 100) {
      var date = new Date(-1, d.m, d.d, d.H, d.M, d.S, d.L);
      date.setFullYear(d.y);
      return date;
    }
    return new Date(d.y, d.m, d.d, d.H, d.M, d.S, d.L);
  }

  function utcDate(d) {
    if (0 <= d.y && d.y < 100) {
      var date = new Date(Date.UTC(-1, d.m, d.d, d.H, d.M, d.S, d.L));
      date.setUTCFullYear(d.y);
      return date;
    }
    return new Date(Date.UTC(d.y, d.m, d.d, d.H, d.M, d.S, d.L));
  }

  function newDate(y, m, d) {
    return {y: y, m: m, d: d, H: 0, M: 0, S: 0, L: 0};
  }

  function formatLocale(locale) {
    var locale_dateTime = locale.dateTime,
        locale_date = locale.date,
        locale_time = locale.time,
        locale_periods = locale.periods,
        locale_weekdays = locale.days,
        locale_shortWeekdays = locale.shortDays,
        locale_months = locale.months,
        locale_shortMonths = locale.shortMonths;

    var periodRe = formatRe(locale_periods),
        periodLookup = formatLookup(locale_periods),
        weekdayRe = formatRe(locale_weekdays),
        weekdayLookup = formatLookup(locale_weekdays),
        shortWeekdayRe = formatRe(locale_shortWeekdays),
        shortWeekdayLookup = formatLookup(locale_shortWeekdays),
        monthRe = formatRe(locale_months),
        monthLookup = formatLookup(locale_months),
        shortMonthRe = formatRe(locale_shortMonths),
        shortMonthLookup = formatLookup(locale_shortMonths);

    var formats = {
      "a": formatShortWeekday,
      "A": formatWeekday,
      "b": formatShortMonth,
      "B": formatMonth,
      "c": null,
      "d": formatDayOfMonth,
      "e": formatDayOfMonth,
      "f": formatMicroseconds,
      "g": formatYearISO,
      "G": formatFullYearISO,
      "H": formatHour24,
      "I": formatHour12,
      "j": formatDayOfYear,
      "L": formatMilliseconds,
      "m": formatMonthNumber,
      "M": formatMinutes,
      "p": formatPeriod,
      "q": formatQuarter,
      "Q": formatUnixTimestamp,
      "s": formatUnixTimestampSeconds,
      "S": formatSeconds,
      "u": formatWeekdayNumberMonday,
      "U": formatWeekNumberSunday,
      "V": formatWeekNumberISO,
      "w": formatWeekdayNumberSunday,
      "W": formatWeekNumberMonday,
      "x": null,
      "X": null,
      "y": formatYear,
      "Y": formatFullYear,
      "Z": formatZone,
      "%": formatLiteralPercent
    };

    var utcFormats = {
      "a": formatUTCShortWeekday,
      "A": formatUTCWeekday,
      "b": formatUTCShortMonth,
      "B": formatUTCMonth,
      "c": null,
      "d": formatUTCDayOfMonth,
      "e": formatUTCDayOfMonth,
      "f": formatUTCMicroseconds,
      "g": formatUTCYearISO,
      "G": formatUTCFullYearISO,
      "H": formatUTCHour24,
      "I": formatUTCHour12,
      "j": formatUTCDayOfYear,
      "L": formatUTCMilliseconds,
      "m": formatUTCMonthNumber,
      "M": formatUTCMinutes,
      "p": formatUTCPeriod,
      "q": formatUTCQuarter,
      "Q": formatUnixTimestamp,
      "s": formatUnixTimestampSeconds,
      "S": formatUTCSeconds,
      "u": formatUTCWeekdayNumberMonday,
      "U": formatUTCWeekNumberSunday,
      "V": formatUTCWeekNumberISO,
      "w": formatUTCWeekdayNumberSunday,
      "W": formatUTCWeekNumberMonday,
      "x": null,
      "X": null,
      "y": formatUTCYear,
      "Y": formatUTCFullYear,
      "Z": formatUTCZone,
      "%": formatLiteralPercent
    };

    var parses = {
      "a": parseShortWeekday,
      "A": parseWeekday,
      "b": parseShortMonth,
      "B": parseMonth,
      "c": parseLocaleDateTime,
      "d": parseDayOfMonth,
      "e": parseDayOfMonth,
      "f": parseMicroseconds,
      "g": parseYear,
      "G": parseFullYear,
      "H": parseHour24,
      "I": parseHour24,
      "j": parseDayOfYear,
      "L": parseMilliseconds,
      "m": parseMonthNumber,
      "M": parseMinutes,
      "p": parsePeriod,
      "q": parseQuarter,
      "Q": parseUnixTimestamp,
      "s": parseUnixTimestampSeconds,
      "S": parseSeconds,
      "u": parseWeekdayNumberMonday,
      "U": parseWeekNumberSunday,
      "V": parseWeekNumberISO,
      "w": parseWeekdayNumberSunday,
      "W": parseWeekNumberMonday,
      "x": parseLocaleDate,
      "X": parseLocaleTime,
      "y": parseYear,
      "Y": parseFullYear,
      "Z": parseZone,
      "%": parseLiteralPercent
    };

    // These recursive directive definitions must be deferred.
    formats.x = newFormat(locale_date, formats);
    formats.X = newFormat(locale_time, formats);
    formats.c = newFormat(locale_dateTime, formats);
    utcFormats.x = newFormat(locale_date, utcFormats);
    utcFormats.X = newFormat(locale_time, utcFormats);
    utcFormats.c = newFormat(locale_dateTime, utcFormats);

    function newFormat(specifier, formats) {
      return function(date) {
        var string = [],
            i = -1,
            j = 0,
            n = specifier.length,
            c,
            pad,
            format;

        if (!(date instanceof Date)) date = new Date(+date);

        while (++i < n) {
          if (specifier.charCodeAt(i) === 37) {
            string.push(specifier.slice(j, i));
            if ((pad = pads[c = specifier.charAt(++i)]) != null) c = specifier.charAt(++i);
            else pad = c === "e" ? " " : "0";
            if (format = formats[c]) c = format(date, pad);
            string.push(c);
            j = i + 1;
          }
        }

        string.push(specifier.slice(j, i));
        return string.join("");
      };
    }

    function newParse(specifier, Z) {
      return function(string) {
        var d = newDate(1900, undefined, 1),
            i = parseSpecifier(d, specifier, string += "", 0),
            week, day;
        if (i != string.length) return null;

        // If a UNIX timestamp is specified, return it.
        if ("Q" in d) return new Date(d.Q);
        if ("s" in d) return new Date(d.s * 1000 + ("L" in d ? d.L : 0));

        // If this is utcParse, never use the local timezone.
        if (Z && !("Z" in d)) d.Z = 0;

        // The am-pm flag is 0 for AM, and 1 for PM.
        if ("p" in d) d.H = d.H % 12 + d.p * 12;

        // If the month was not specified, inherit from the quarter.
        if (d.m === undefined) d.m = "q" in d ? d.q : 0;

        // Convert day-of-week and week-of-year to day-of-year.
        if ("V" in d) {
          if (d.V < 1 || d.V > 53) return null;
          if (!("w" in d)) d.w = 1;
          if ("Z" in d) {
            week = utcDate(newDate(d.y, 0, 1)), day = week.getUTCDay();
            week = day > 4 || day === 0 ? utcMonday.ceil(week) : utcMonday(week);
            week = utcDay.offset(week, (d.V - 1) * 7);
            d.y = week.getUTCFullYear();
            d.m = week.getUTCMonth();
            d.d = week.getUTCDate() + (d.w + 6) % 7;
          } else {
            week = localDate(newDate(d.y, 0, 1)), day = week.getDay();
            week = day > 4 || day === 0 ? timeMonday.ceil(week) : timeMonday(week);
            week = timeDay.offset(week, (d.V - 1) * 7);
            d.y = week.getFullYear();
            d.m = week.getMonth();
            d.d = week.getDate() + (d.w + 6) % 7;
          }
        } else if ("W" in d || "U" in d) {
          if (!("w" in d)) d.w = "u" in d ? d.u % 7 : "W" in d ? 1 : 0;
          day = "Z" in d ? utcDate(newDate(d.y, 0, 1)).getUTCDay() : localDate(newDate(d.y, 0, 1)).getDay();
          d.m = 0;
          d.d = "W" in d ? (d.w + 6) % 7 + d.W * 7 - (day + 5) % 7 : d.w + d.U * 7 - (day + 6) % 7;
        }

        // If a time zone is specified, all fields are interpreted as UTC and then
        // offset according to the specified time zone.
        if ("Z" in d) {
          d.H += d.Z / 100 | 0;
          d.M += d.Z % 100;
          return utcDate(d);
        }

        // Otherwise, all fields are in local time.
        return localDate(d);
      };
    }

    function parseSpecifier(d, specifier, string, j) {
      var i = 0,
          n = specifier.length,
          m = string.length,
          c,
          parse;

      while (i < n) {
        if (j >= m) return -1;
        c = specifier.charCodeAt(i++);
        if (c === 37) {
          c = specifier.charAt(i++);
          parse = parses[c in pads ? specifier.charAt(i++) : c];
          if (!parse || ((j = parse(d, string, j)) < 0)) return -1;
        } else if (c != string.charCodeAt(j++)) {
          return -1;
        }
      }

      return j;
    }

    function parsePeriod(d, string, i) {
      var n = periodRe.exec(string.slice(i));
      return n ? (d.p = periodLookup.get(n[0].toLowerCase()), i + n[0].length) : -1;
    }

    function parseShortWeekday(d, string, i) {
      var n = shortWeekdayRe.exec(string.slice(i));
      return n ? (d.w = shortWeekdayLookup.get(n[0].toLowerCase()), i + n[0].length) : -1;
    }

    function parseWeekday(d, string, i) {
      var n = weekdayRe.exec(string.slice(i));
      return n ? (d.w = weekdayLookup.get(n[0].toLowerCase()), i + n[0].length) : -1;
    }

    function parseShortMonth(d, string, i) {
      var n = shortMonthRe.exec(string.slice(i));
      return n ? (d.m = shortMonthLookup.get(n[0].toLowerCase()), i + n[0].length) : -1;
    }

    function parseMonth(d, string, i) {
      var n = monthRe.exec(string.slice(i));
      return n ? (d.m = monthLookup.get(n[0].toLowerCase()), i + n[0].length) : -1;
    }

    function parseLocaleDateTime(d, string, i) {
      return parseSpecifier(d, locale_dateTime, string, i);
    }

    function parseLocaleDate(d, string, i) {
      return parseSpecifier(d, locale_date, string, i);
    }

    function parseLocaleTime(d, string, i) {
      return parseSpecifier(d, locale_time, string, i);
    }

    function formatShortWeekday(d) {
      return locale_shortWeekdays[d.getDay()];
    }

    function formatWeekday(d) {
      return locale_weekdays[d.getDay()];
    }

    function formatShortMonth(d) {
      return locale_shortMonths[d.getMonth()];
    }

    function formatMonth(d) {
      return locale_months[d.getMonth()];
    }

    function formatPeriod(d) {
      return locale_periods[+(d.getHours() >= 12)];
    }

    function formatQuarter(d) {
      return 1 + ~~(d.getMonth() / 3);
    }

    function formatUTCShortWeekday(d) {
      return locale_shortWeekdays[d.getUTCDay()];
    }

    function formatUTCWeekday(d) {
      return locale_weekdays[d.getUTCDay()];
    }

    function formatUTCShortMonth(d) {
      return locale_shortMonths[d.getUTCMonth()];
    }

    function formatUTCMonth(d) {
      return locale_months[d.getUTCMonth()];
    }

    function formatUTCPeriod(d) {
      return locale_periods[+(d.getUTCHours() >= 12)];
    }

    function formatUTCQuarter(d) {
      return 1 + ~~(d.getUTCMonth() / 3);
    }

    return {
      format: function(specifier) {
        var f = newFormat(specifier += "", formats);
        f.toString = function() { return specifier; };
        return f;
      },
      parse: function(specifier) {
        var p = newParse(specifier += "", false);
        p.toString = function() { return specifier; };
        return p;
      },
      utcFormat: function(specifier) {
        var f = newFormat(specifier += "", utcFormats);
        f.toString = function() { return specifier; };
        return f;
      },
      utcParse: function(specifier) {
        var p = newParse(specifier += "", true);
        p.toString = function() { return specifier; };
        return p;
      }
    };
  }

  var pads = {"-": "", "_": " ", "0": "0"},
      numberRe = /^\s*\d+/, // note: ignores next directive
      percentRe = /^%/,
      requoteRe = /[\\^$*+?|[\]().{}]/g;

  function pad(value, fill, width) {
    var sign = value < 0 ? "-" : "",
        string = (sign ? -value : value) + "",
        length = string.length;
    return sign + (length < width ? new Array(width - length + 1).join(fill) + string : string);
  }

  function requote(s) {
    return s.replace(requoteRe, "\\$&");
  }

  function formatRe(names) {
    return new RegExp("^(?:" + names.map(requote).join("|") + ")", "i");
  }

  function formatLookup(names) {
    return new Map(names.map((name, i) => [name.toLowerCase(), i]));
  }

  function parseWeekdayNumberSunday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 1));
    return n ? (d.w = +n[0], i + n[0].length) : -1;
  }

  function parseWeekdayNumberMonday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 1));
    return n ? (d.u = +n[0], i + n[0].length) : -1;
  }

  function parseWeekNumberSunday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.U = +n[0], i + n[0].length) : -1;
  }

  function parseWeekNumberISO(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.V = +n[0], i + n[0].length) : -1;
  }

  function parseWeekNumberMonday(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.W = +n[0], i + n[0].length) : -1;
  }

  function parseFullYear(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 4));
    return n ? (d.y = +n[0], i + n[0].length) : -1;
  }

  function parseYear(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.y = +n[0] + (+n[0] > 68 ? 1900 : 2000), i + n[0].length) : -1;
  }

  function parseZone(d, string, i) {
    var n = /^(Z)|([+-]\d\d)(?::?(\d\d))?/.exec(string.slice(i, i + 6));
    return n ? (d.Z = n[1] ? 0 : -(n[2] + (n[3] || "00")), i + n[0].length) : -1;
  }

  function parseQuarter(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 1));
    return n ? (d.q = n[0] * 3 - 3, i + n[0].length) : -1;
  }

  function parseMonthNumber(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.m = n[0] - 1, i + n[0].length) : -1;
  }

  function parseDayOfMonth(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.d = +n[0], i + n[0].length) : -1;
  }

  function parseDayOfYear(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 3));
    return n ? (d.m = 0, d.d = +n[0], i + n[0].length) : -1;
  }

  function parseHour24(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.H = +n[0], i + n[0].length) : -1;
  }

  function parseMinutes(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.M = +n[0], i + n[0].length) : -1;
  }

  function parseSeconds(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 2));
    return n ? (d.S = +n[0], i + n[0].length) : -1;
  }

  function parseMilliseconds(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 3));
    return n ? (d.L = +n[0], i + n[0].length) : -1;
  }

  function parseMicroseconds(d, string, i) {
    var n = numberRe.exec(string.slice(i, i + 6));
    return n ? (d.L = Math.floor(n[0] / 1000), i + n[0].length) : -1;
  }

  function parseLiteralPercent(d, string, i) {
    var n = percentRe.exec(string.slice(i, i + 1));
    return n ? i + n[0].length : -1;
  }

  function parseUnixTimestamp(d, string, i) {
    var n = numberRe.exec(string.slice(i));
    return n ? (d.Q = +n[0], i + n[0].length) : -1;
  }

  function parseUnixTimestampSeconds(d, string, i) {
    var n = numberRe.exec(string.slice(i));
    return n ? (d.s = +n[0], i + n[0].length) : -1;
  }

  function formatDayOfMonth(d, p) {
    return pad(d.getDate(), p, 2);
  }

  function formatHour24(d, p) {
    return pad(d.getHours(), p, 2);
  }

  function formatHour12(d, p) {
    return pad(d.getHours() % 12 || 12, p, 2);
  }

  function formatDayOfYear(d, p) {
    return pad(1 + timeDay.count(timeYear(d), d), p, 3);
  }

  function formatMilliseconds(d, p) {
    return pad(d.getMilliseconds(), p, 3);
  }

  function formatMicroseconds(d, p) {
    return formatMilliseconds(d, p) + "000";
  }

  function formatMonthNumber(d, p) {
    return pad(d.getMonth() + 1, p, 2);
  }

  function formatMinutes(d, p) {
    return pad(d.getMinutes(), p, 2);
  }

  function formatSeconds(d, p) {
    return pad(d.getSeconds(), p, 2);
  }

  function formatWeekdayNumberMonday(d) {
    var day = d.getDay();
    return day === 0 ? 7 : day;
  }

  function formatWeekNumberSunday(d, p) {
    return pad(timeSunday.count(timeYear(d) - 1, d), p, 2);
  }

  function dISO(d) {
    var day = d.getDay();
    return (day >= 4 || day === 0) ? timeThursday(d) : timeThursday.ceil(d);
  }

  function formatWeekNumberISO(d, p) {
    d = dISO(d);
    return pad(timeThursday.count(timeYear(d), d) + (timeYear(d).getDay() === 4), p, 2);
  }

  function formatWeekdayNumberSunday(d) {
    return d.getDay();
  }

  function formatWeekNumberMonday(d, p) {
    return pad(timeMonday.count(timeYear(d) - 1, d), p, 2);
  }

  function formatYear(d, p) {
    return pad(d.getFullYear() % 100, p, 2);
  }

  function formatYearISO(d, p) {
    d = dISO(d);
    return pad(d.getFullYear() % 100, p, 2);
  }

  function formatFullYear(d, p) {
    return pad(d.getFullYear() % 10000, p, 4);
  }

  function formatFullYearISO(d, p) {
    var day = d.getDay();
    d = (day >= 4 || day === 0) ? timeThursday(d) : timeThursday.ceil(d);
    return pad(d.getFullYear() % 10000, p, 4);
  }

  function formatZone(d) {
    var z = d.getTimezoneOffset();
    return (z > 0 ? "-" : (z *= -1, "+"))
        + pad(z / 60 | 0, "0", 2)
        + pad(z % 60, "0", 2);
  }

  function formatUTCDayOfMonth(d, p) {
    return pad(d.getUTCDate(), p, 2);
  }

  function formatUTCHour24(d, p) {
    return pad(d.getUTCHours(), p, 2);
  }

  function formatUTCHour12(d, p) {
    return pad(d.getUTCHours() % 12 || 12, p, 2);
  }

  function formatUTCDayOfYear(d, p) {
    return pad(1 + utcDay.count(utcYear(d), d), p, 3);
  }

  function formatUTCMilliseconds(d, p) {
    return pad(d.getUTCMilliseconds(), p, 3);
  }

  function formatUTCMicroseconds(d, p) {
    return formatUTCMilliseconds(d, p) + "000";
  }

  function formatUTCMonthNumber(d, p) {
    return pad(d.getUTCMonth() + 1, p, 2);
  }

  function formatUTCMinutes(d, p) {
    return pad(d.getUTCMinutes(), p, 2);
  }

  function formatUTCSeconds(d, p) {
    return pad(d.getUTCSeconds(), p, 2);
  }

  function formatUTCWeekdayNumberMonday(d) {
    var dow = d.getUTCDay();
    return dow === 0 ? 7 : dow;
  }

  function formatUTCWeekNumberSunday(d, p) {
    return pad(utcSunday.count(utcYear(d) - 1, d), p, 2);
  }

  function UTCdISO(d) {
    var day = d.getUTCDay();
    return (day >= 4 || day === 0) ? utcThursday(d) : utcThursday.ceil(d);
  }

  function formatUTCWeekNumberISO(d, p) {
    d = UTCdISO(d);
    return pad(utcThursday.count(utcYear(d), d) + (utcYear(d).getUTCDay() === 4), p, 2);
  }

  function formatUTCWeekdayNumberSunday(d) {
    return d.getUTCDay();
  }

  function formatUTCWeekNumberMonday(d, p) {
    return pad(utcMonday.count(utcYear(d) - 1, d), p, 2);
  }

  function formatUTCYear(d, p) {
    return pad(d.getUTCFullYear() % 100, p, 2);
  }

  function formatUTCYearISO(d, p) {
    d = UTCdISO(d);
    return pad(d.getUTCFullYear() % 100, p, 2);
  }

  function formatUTCFullYear(d, p) {
    return pad(d.getUTCFullYear() % 10000, p, 4);
  }

  function formatUTCFullYearISO(d, p) {
    var day = d.getUTCDay();
    d = (day >= 4 || day === 0) ? utcThursday(d) : utcThursday.ceil(d);
    return pad(d.getUTCFullYear() % 10000, p, 4);
  }

  function formatUTCZone() {
    return "+0000";
  }

  function formatLiteralPercent() {
    return "%";
  }

  function formatUnixTimestamp(d) {
    return +d;
  }

  function formatUnixTimestampSeconds(d) {
    return Math.floor(+d / 1000);
  }

  var locale;
  var timeParse;
  var utcFormat;
  var utcParse;

  defaultLocale({
    dateTime: "%x, %X",
    date: "%-m/%-d/%Y",
    time: "%-I:%M:%S %p",
    periods: ["AM", "PM"],
    days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    shortDays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    shortMonths: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  });

  function defaultLocale(definition) {
    locale = formatLocale(definition);
    locale.format;
    timeParse = locale.parse;
    utcFormat = locale.utcFormat;
    utcParse = locale.utcParse;
    return locale;
  }

  var isoSpecifier = "%Y-%m-%dT%H:%M:%S.%LZ";

  function formatIsoNative(date) {
    return date.toISOString();
  }

  Date.prototype.toISOString
      ? formatIsoNative
      : utcFormat(isoSpecifier);

  function parseIsoNative(string) {
    var date = new Date(string);
    return isNaN(date) ? null : date;
  }

  +new Date("2000-01-01T00:00:00.000Z")
      ? parseIsoNative
      : utcParse(isoSpecifier);

  // https://d3js.org/d3-scale/ v4.0.3 Copyright 2010-2026 Mike Bostock

  function initRange(domain, range) {
    switch (arguments.length) {
      case 0: break;
      case 1: this.range(domain); break;
      default: this.range(range).domain(domain); break;
    }
    return this;
  }

  function constants(x) {
    return function() {
      return x;
    };
  }

  function number$1(x) {
    return +x;
  }

  var unit = [0, 1];

  function identity$1(x) {
    return x;
  }

  function normalize$1(a, b) {
    return (b -= (a = +a))
        ? function(x) { return (x - a) / b; }
        : constants(isNaN(b) ? NaN : 0.5);
  }

  function clamper(a, b) {
    var t;
    if (a > b) t = a, a = b, b = t;
    return function(x) { return Math.max(a, Math.min(b, x)); };
  }

  // normalize(a, b)(x) takes a domain value x in [a,b] and returns the corresponding parameter t in [0,1].
  // interpolate(a, b)(t) takes a parameter t in [0,1] and returns the corresponding range value x in [a,b].
  function bimap(domain, range, interpolate) {
    var d0 = domain[0], d1 = domain[1], r0 = range[0], r1 = range[1];
    if (d1 < d0) d0 = normalize$1(d1, d0), r0 = interpolate(r1, r0);
    else d0 = normalize$1(d0, d1), r0 = interpolate(r0, r1);
    return function(x) { return r0(d0(x)); };
  }

  function polymap(domain, range, interpolate) {
    var j = Math.min(domain.length, range.length) - 1,
        d = new Array(j),
        r = new Array(j),
        i = -1;

    // Reverse descending domains.
    if (domain[j] < domain[0]) {
      domain = domain.slice().reverse();
      range = range.slice().reverse();
    }

    while (++i < j) {
      d[i] = normalize$1(domain[i], domain[i + 1]);
      r[i] = interpolate(range[i], range[i + 1]);
    }

    return function(x) {
      var i = bisectRight(domain, x, 1, j) - 1;
      return r[i](d[i](x));
    };
  }

  function copy$1(source, target) {
    return target
        .domain(source.domain())
        .range(source.range())
        .interpolate(source.interpolate())
        .clamp(source.clamp())
        .unknown(source.unknown());
  }

  function transformer$2() {
    var domain = unit,
        range = unit,
        interpolate$1 = value,
        transform,
        untransform,
        unknown,
        clamp = identity$1,
        piecewise,
        output,
        input;

    function rescale() {
      var n = Math.min(domain.length, range.length);
      if (clamp !== identity$1) clamp = clamper(domain[0], domain[n - 1]);
      piecewise = n > 2 ? polymap : bimap;
      output = input = null;
      return scale;
    }

    function scale(x) {
      return x == null || isNaN(x = +x) ? unknown : (output || (output = piecewise(domain.map(transform), range, interpolate$1)))(transform(clamp(x)));
    }

    scale.invert = function(y) {
      return clamp(untransform((input || (input = piecewise(range, domain.map(transform), number)))(y)));
    };

    scale.domain = function(_) {
      return arguments.length ? (domain = Array.from(_, number$1), rescale()) : domain.slice();
    };

    scale.range = function(_) {
      return arguments.length ? (range = Array.from(_), rescale()) : range.slice();
    };

    scale.rangeRound = function(_) {
      return range = Array.from(_), interpolate$1 = round, rescale();
    };

    scale.clamp = function(_) {
      return arguments.length ? (clamp = _ ? true : identity$1, rescale()) : clamp !== identity$1;
    };

    scale.interpolate = function(_) {
      return arguments.length ? (interpolate$1 = _, rescale()) : interpolate$1;
    };

    scale.unknown = function(_) {
      return arguments.length ? (unknown = _, scale) : unknown;
    };

    return function(t, u) {
      transform = t, untransform = u;
      return rescale();
    };
  }

  function continuous() {
    return transformer$2()(identity$1, identity$1);
  }

  function tickFormat(start, stop, count, specifier) {
    var step = tickStep(start, stop, count),
        precision;
    specifier = formatSpecifier(specifier == null ? ",f" : specifier);
    switch (specifier.type) {
      case "s": {
        var value = Math.max(Math.abs(start), Math.abs(stop));
        if (specifier.precision == null && !isNaN(precision = precisionPrefix(step, value))) specifier.precision = precision;
        return formatPrefix(specifier, value);
      }
      case "":
      case "e":
      case "g":
      case "p":
      case "r": {
        if (specifier.precision == null && !isNaN(precision = precisionRound(step, Math.max(Math.abs(start), Math.abs(stop))))) specifier.precision = precision - (specifier.type === "e");
        break;
      }
      case "f":
      case "%": {
        if (specifier.precision == null && !isNaN(precision = precisionFixed(step))) specifier.precision = precision - (specifier.type === "%") * 2;
        break;
      }
    }
    return format(specifier);
  }

  function linearish(scale) {
    var domain = scale.domain;

    scale.ticks = function(count) {
      var d = domain();
      return ticks(d[0], d[d.length - 1], count == null ? 10 : count);
    };

    scale.tickFormat = function(count, specifier) {
      var d = domain();
      return tickFormat(d[0], d[d.length - 1], count == null ? 10 : count, specifier);
    };

    scale.nice = function(count) {
      if (count == null) count = 10;

      var d = domain();
      var i0 = 0;
      var i1 = d.length - 1;
      var start = d[i0];
      var stop = d[i1];
      var prestep;
      var step;
      var maxIter = 10;

      if (stop < start) {
        step = start, start = stop, stop = step;
        step = i0, i0 = i1, i1 = step;
      }
      
      while (maxIter-- > 0) {
        step = tickIncrement(start, stop, count);
        if (step === prestep) {
          d[i0] = start;
          d[i1] = stop;
          return domain(d);
        } else if (step > 0) {
          start = Math.floor(start / step) * step;
          stop = Math.ceil(stop / step) * step;
        } else if (step < 0) {
          start = Math.ceil(start * step) / step;
          stop = Math.floor(stop * step) / step;
        } else {
          break;
        }
        prestep = step;
      }

      return scale;
    };

    return scale;
  }

  function linear() {
    var scale = continuous();

    scale.copy = function() {
      return copy$1(scale, linear());
    };

    initRange.apply(scale, arguments);

    return linearish(scale);
  }

  // https://d3js.org/d3-shape/ v3.2.1 Copyright 2010-2026 Mike Bostock

  function constant$2(x) {
    return function constant() {
      return x;
    };
  }

  const epsilon = 1e-12;

  function withPath(shape) {
    let digits = 3;

    shape.digits = function(_) {
      if (!arguments.length) return digits;
      if (_ == null) {
        digits = null;
      } else {
        const d = Math.floor(_);
        if (!(d >= 0)) throw new RangeError(`invalid digits: ${_}`);
        digits = d;
      }
      return shape;
    };

    return () => new Path(digits);
  }

  function array(x) {
    return typeof x === "object" && "length" in x
      ? x // Array, TypedArray, NodeList, array-like
      : Array.from(x); // Map, Set, iterable, string, or anything else
  }

  function Linear(context) {
    this._context = context;
  }

  Linear.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._point = 0;
    },
    lineEnd: function() {
      if (this._line || (this._line !== 0 && this._point === 1)) this._context.closePath();
      this._line = 1 - this._line;
    },
    point: function(x, y) {
      x = +x, y = +y;
      switch (this._point) {
        case 0: this._point = 1; this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y); break;
        case 1: this._point = 2; // falls through
        default: this._context.lineTo(x, y); break;
      }
    }
  };

  function curveLinear(context) {
    return new Linear(context);
  }

  function x(p) {
    return p[0];
  }

  function y(p) {
    return p[1];
  }

  function line(x$1, y$1) {
    var defined = constant$2(true),
        context = null,
        curve = curveLinear,
        output = null,
        path = withPath(line);

    x$1 = typeof x$1 === "function" ? x$1 : (x$1 === undefined) ? x : constant$2(x$1);
    y$1 = typeof y$1 === "function" ? y$1 : (y$1 === undefined) ? y : constant$2(y$1);

    function line(data) {
      var i,
          n = (data = array(data)).length,
          d,
          defined0 = false,
          buffer;

      if (context == null) output = curve(buffer = path());

      for (i = 0; i <= n; ++i) {
        if (!(i < n && defined(d = data[i], i, data)) === defined0) {
          if (defined0 = !defined0) output.lineStart();
          else output.lineEnd();
        }
        if (defined0) output.point(+x$1(d, i, data), +y$1(d, i, data));
      }

      if (buffer) return output = null, buffer + "" || null;
    }

    line.x = function(_) {
      return arguments.length ? (x$1 = typeof _ === "function" ? _ : constant$2(+_), line) : x$1;
    };

    line.y = function(_) {
      return arguments.length ? (y$1 = typeof _ === "function" ? _ : constant$2(+_), line) : y$1;
    };

    line.defined = function(_) {
      return arguments.length ? (defined = typeof _ === "function" ? _ : constant$2(!!_), line) : defined;
    };

    line.curve = function(_) {
      return arguments.length ? (curve = _, context != null && (output = curve(context)), line) : curve;
    };

    line.context = function(_) {
      return arguments.length ? (_ == null ? context = output = null : output = curve(context = _), line) : context;
    };

    return line;
  }

  function noop() {}

  function point$3(that, x, y) {
    that._context.bezierCurveTo(
      (2 * that._x0 + that._x1) / 3,
      (2 * that._y0 + that._y1) / 3,
      (that._x0 + 2 * that._x1) / 3,
      (that._y0 + 2 * that._y1) / 3,
      (that._x0 + 4 * that._x1 + x) / 6,
      (that._y0 + 4 * that._y1 + y) / 6
    );
  }

  function Basis(context) {
    this._context = context;
  }

  Basis.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._x0 = this._x1 =
      this._y0 = this._y1 = NaN;
      this._point = 0;
    },
    lineEnd: function() {
      switch (this._point) {
        case 3: point$3(this, this._x1, this._y1); // falls through
        case 2: this._context.lineTo(this._x1, this._y1); break;
      }
      if (this._line || (this._line !== 0 && this._point === 1)) this._context.closePath();
      this._line = 1 - this._line;
    },
    point: function(x, y) {
      x = +x, y = +y;
      switch (this._point) {
        case 0: this._point = 1; this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y); break;
        case 1: this._point = 2; break;
        case 2: this._point = 3; this._context.lineTo((5 * this._x0 + this._x1) / 6, (5 * this._y0 + this._y1) / 6); // falls through
        default: point$3(this, x, y); break;
      }
      this._x0 = this._x1, this._x1 = x;
      this._y0 = this._y1, this._y1 = y;
    }
  };

  function basis(context) {
    return new Basis(context);
  }

  function Bundle(context, beta) {
    this._basis = new Basis(context);
    this._beta = beta;
  }

  Bundle.prototype = {
    lineStart: function() {
      this._x = [];
      this._y = [];
      this._basis.lineStart();
    },
    lineEnd: function() {
      var x = this._x,
          y = this._y,
          j = x.length - 1;

      if (j > 0) {
        var x0 = x[0],
            y0 = y[0],
            dx = x[j] - x0,
            dy = y[j] - y0,
            i = -1,
            t;

        while (++i <= j) {
          t = i / j;
          this._basis.point(
            this._beta * x[i] + (1 - this._beta) * (x0 + t * dx),
            this._beta * y[i] + (1 - this._beta) * (y0 + t * dy)
          );
        }
      }

      this._x = this._y = null;
      this._basis.lineEnd();
    },
    point: function(x, y) {
      this._x.push(+x);
      this._y.push(+y);
    }
  };

  ((function custom(beta) {

    function bundle(context) {
      return beta === 1 ? new Basis(context) : new Bundle(context, beta);
    }

    bundle.beta = function(beta) {
      return custom(+beta);
    };

    return bundle;
  }))(0.85);

  function point$2(that, x, y) {
    that._context.bezierCurveTo(
      that._x1 + that._k * (that._x2 - that._x0),
      that._y1 + that._k * (that._y2 - that._y0),
      that._x2 + that._k * (that._x1 - x),
      that._y2 + that._k * (that._y1 - y),
      that._x2,
      that._y2
    );
  }

  function Cardinal(context, tension) {
    this._context = context;
    this._k = (1 - tension) / 6;
  }

  Cardinal.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._x0 = this._x1 = this._x2 =
      this._y0 = this._y1 = this._y2 = NaN;
      this._point = 0;
    },
    lineEnd: function() {
      switch (this._point) {
        case 2: this._context.lineTo(this._x2, this._y2); break;
        case 3: point$2(this, this._x1, this._y1); break;
      }
      if (this._line || (this._line !== 0 && this._point === 1)) this._context.closePath();
      this._line = 1 - this._line;
    },
    point: function(x, y) {
      x = +x, y = +y;
      switch (this._point) {
        case 0: this._point = 1; this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y); break;
        case 1: this._point = 2; this._x1 = x, this._y1 = y; break;
        case 2: this._point = 3; // falls through
        default: point$2(this, x, y); break;
      }
      this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
      this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
    }
  };

  ((function custom(tension) {

    function cardinal(context) {
      return new Cardinal(context, tension);
    }

    cardinal.tension = function(tension) {
      return custom(+tension);
    };

    return cardinal;
  }))(0);

  function CardinalClosed(context, tension) {
    this._context = context;
    this._k = (1 - tension) / 6;
  }

  CardinalClosed.prototype = {
    areaStart: noop,
    areaEnd: noop,
    lineStart: function() {
      this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 =
      this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN;
      this._point = 0;
    },
    lineEnd: function() {
      switch (this._point) {
        case 1: {
          this._context.moveTo(this._x3, this._y3);
          this._context.closePath();
          break;
        }
        case 2: {
          this._context.lineTo(this._x3, this._y3);
          this._context.closePath();
          break;
        }
        case 3: {
          this.point(this._x3, this._y3);
          this.point(this._x4, this._y4);
          this.point(this._x5, this._y5);
          break;
        }
      }
    },
    point: function(x, y) {
      x = +x, y = +y;
      switch (this._point) {
        case 0: this._point = 1; this._x3 = x, this._y3 = y; break;
        case 1: this._point = 2; this._context.moveTo(this._x4 = x, this._y4 = y); break;
        case 2: this._point = 3; this._x5 = x, this._y5 = y; break;
        default: point$2(this, x, y); break;
      }
      this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
      this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
    }
  };

  ((function custom(tension) {

    function cardinal(context) {
      return new CardinalClosed(context, tension);
    }

    cardinal.tension = function(tension) {
      return custom(+tension);
    };

    return cardinal;
  }))(0);

  function CardinalOpen(context, tension) {
    this._context = context;
    this._k = (1 - tension) / 6;
  }

  CardinalOpen.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._x0 = this._x1 = this._x2 =
      this._y0 = this._y1 = this._y2 = NaN;
      this._point = 0;
    },
    lineEnd: function() {
      if (this._line || (this._line !== 0 && this._point === 3)) this._context.closePath();
      this._line = 1 - this._line;
    },
    point: function(x, y) {
      x = +x, y = +y;
      switch (this._point) {
        case 0: this._point = 1; break;
        case 1: this._point = 2; break;
        case 2: this._point = 3; this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2); break;
        case 3: this._point = 4; // falls through
        default: point$2(this, x, y); break;
      }
      this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
      this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
    }
  };

  ((function custom(tension) {

    function cardinal(context) {
      return new CardinalOpen(context, tension);
    }

    cardinal.tension = function(tension) {
      return custom(+tension);
    };

    return cardinal;
  }))(0);

  function point$1(that, x, y) {
    var x1 = that._x1,
        y1 = that._y1,
        x2 = that._x2,
        y2 = that._y2;

    if (that._l01_a > epsilon) {
      var a = 2 * that._l01_2a + 3 * that._l01_a * that._l12_a + that._l12_2a,
          n = 3 * that._l01_a * (that._l01_a + that._l12_a);
      x1 = (x1 * a - that._x0 * that._l12_2a + that._x2 * that._l01_2a) / n;
      y1 = (y1 * a - that._y0 * that._l12_2a + that._y2 * that._l01_2a) / n;
    }

    if (that._l23_a > epsilon) {
      var b = 2 * that._l23_2a + 3 * that._l23_a * that._l12_a + that._l12_2a,
          m = 3 * that._l23_a * (that._l23_a + that._l12_a);
      x2 = (x2 * b + that._x1 * that._l23_2a - x * that._l12_2a) / m;
      y2 = (y2 * b + that._y1 * that._l23_2a - y * that._l12_2a) / m;
    }

    that._context.bezierCurveTo(x1, y1, x2, y2, that._x2, that._y2);
  }

  function CatmullRom(context, alpha) {
    this._context = context;
    this._alpha = alpha;
  }

  CatmullRom.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._x0 = this._x1 = this._x2 =
      this._y0 = this._y1 = this._y2 = NaN;
      this._l01_a = this._l12_a = this._l23_a =
      this._l01_2a = this._l12_2a = this._l23_2a =
      this._point = 0;
    },
    lineEnd: function() {
      switch (this._point) {
        case 2: this._context.lineTo(this._x2, this._y2); break;
        case 3: this.point(this._x2, this._y2); break;
      }
      if (this._line || (this._line !== 0 && this._point === 1)) this._context.closePath();
      this._line = 1 - this._line;
    },
    point: function(x, y) {
      x = +x, y = +y;

      if (this._point) {
        var x23 = this._x2 - x,
            y23 = this._y2 - y;
        this._l23_a = Math.sqrt(this._l23_2a = Math.pow(x23 * x23 + y23 * y23, this._alpha));
      }

      switch (this._point) {
        case 0: this._point = 1; this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y); break;
        case 1: this._point = 2; break;
        case 2: this._point = 3; // falls through
        default: point$1(this, x, y); break;
      }

      this._l01_a = this._l12_a, this._l12_a = this._l23_a;
      this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a;
      this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
      this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
    }
  };

  ((function custom(alpha) {

    function catmullRom(context) {
      return alpha ? new CatmullRom(context, alpha) : new Cardinal(context, 0);
    }

    catmullRom.alpha = function(alpha) {
      return custom(+alpha);
    };

    return catmullRom;
  }))(0.5);

  function CatmullRomClosed(context, alpha) {
    this._context = context;
    this._alpha = alpha;
  }

  CatmullRomClosed.prototype = {
    areaStart: noop,
    areaEnd: noop,
    lineStart: function() {
      this._x0 = this._x1 = this._x2 = this._x3 = this._x4 = this._x5 =
      this._y0 = this._y1 = this._y2 = this._y3 = this._y4 = this._y5 = NaN;
      this._l01_a = this._l12_a = this._l23_a =
      this._l01_2a = this._l12_2a = this._l23_2a =
      this._point = 0;
    },
    lineEnd: function() {
      switch (this._point) {
        case 1: {
          this._context.moveTo(this._x3, this._y3);
          this._context.closePath();
          break;
        }
        case 2: {
          this._context.lineTo(this._x3, this._y3);
          this._context.closePath();
          break;
        }
        case 3: {
          this.point(this._x3, this._y3);
          this.point(this._x4, this._y4);
          this.point(this._x5, this._y5);
          break;
        }
      }
    },
    point: function(x, y) {
      x = +x, y = +y;

      if (this._point) {
        var x23 = this._x2 - x,
            y23 = this._y2 - y;
        this._l23_a = Math.sqrt(this._l23_2a = Math.pow(x23 * x23 + y23 * y23, this._alpha));
      }

      switch (this._point) {
        case 0: this._point = 1; this._x3 = x, this._y3 = y; break;
        case 1: this._point = 2; this._context.moveTo(this._x4 = x, this._y4 = y); break;
        case 2: this._point = 3; this._x5 = x, this._y5 = y; break;
        default: point$1(this, x, y); break;
      }

      this._l01_a = this._l12_a, this._l12_a = this._l23_a;
      this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a;
      this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
      this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
    }
  };

  ((function custom(alpha) {

    function catmullRom(context) {
      return alpha ? new CatmullRomClosed(context, alpha) : new CardinalClosed(context, 0);
    }

    catmullRom.alpha = function(alpha) {
      return custom(+alpha);
    };

    return catmullRom;
  }))(0.5);

  function CatmullRomOpen(context, alpha) {
    this._context = context;
    this._alpha = alpha;
  }

  CatmullRomOpen.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._x0 = this._x1 = this._x2 =
      this._y0 = this._y1 = this._y2 = NaN;
      this._l01_a = this._l12_a = this._l23_a =
      this._l01_2a = this._l12_2a = this._l23_2a =
      this._point = 0;
    },
    lineEnd: function() {
      if (this._line || (this._line !== 0 && this._point === 3)) this._context.closePath();
      this._line = 1 - this._line;
    },
    point: function(x, y) {
      x = +x, y = +y;

      if (this._point) {
        var x23 = this._x2 - x,
            y23 = this._y2 - y;
        this._l23_a = Math.sqrt(this._l23_2a = Math.pow(x23 * x23 + y23 * y23, this._alpha));
      }

      switch (this._point) {
        case 0: this._point = 1; break;
        case 1: this._point = 2; break;
        case 2: this._point = 3; this._line ? this._context.lineTo(this._x2, this._y2) : this._context.moveTo(this._x2, this._y2); break;
        case 3: this._point = 4; // falls through
        default: point$1(this, x, y); break;
      }

      this._l01_a = this._l12_a, this._l12_a = this._l23_a;
      this._l01_2a = this._l12_2a, this._l12_2a = this._l23_2a;
      this._x0 = this._x1, this._x1 = this._x2, this._x2 = x;
      this._y0 = this._y1, this._y1 = this._y2, this._y2 = y;
    }
  };

  ((function custom(alpha) {

    function catmullRom(context) {
      return alpha ? new CatmullRomOpen(context, alpha) : new CardinalOpen(context, 0);
    }

    catmullRom.alpha = function(alpha) {
      return custom(+alpha);
    };

    return catmullRom;
  }))(0.5);

  function sign(x) {
    return x < 0 ? -1 : 1;
  }

  // Calculate the slopes of the tangents (Hermite-type interpolation) based on
  // the following paper: Steffen, M. 1990. A Simple Method for Monotonic
  // Interpolation in One Dimension. Astronomy and Astrophysics, Vol. 239, NO.
  // NOV(II), P. 443, 1990.
  function slope3(that, x2, y2) {
    var h0 = that._x1 - that._x0,
        h1 = x2 - that._x1,
        s0 = (that._y1 - that._y0) / (h0 || h1 < 0 && -0),
        s1 = (y2 - that._y1) / (h1 || h0 < 0 && -0),
        p = (s0 * h1 + s1 * h0) / (h0 + h1);
    return (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
  }

  // Calculate a one-sided slope.
  function slope2(that, t) {
    var h = that._x1 - that._x0;
    return h ? (3 * (that._y1 - that._y0) / h - t) / 2 : t;
  }

  // According to https://en.wikipedia.org/wiki/Cubic_Hermite_spline#Representations
  // "you can express cubic Hermite interpolation in terms of cubic Bézier curves
  // with respect to the four values p0, p0 + m0 / 3, p1 - m1 / 3, p1".
  function point(that, t0, t1) {
    var x0 = that._x0,
        y0 = that._y0,
        x1 = that._x1,
        y1 = that._y1,
        dx = (x1 - x0) / 3;
    that._context.bezierCurveTo(x0 + dx, y0 + dx * t0, x1 - dx, y1 - dx * t1, x1, y1);
  }

  function MonotoneX(context) {
    this._context = context;
  }

  MonotoneX.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._x0 = this._x1 =
      this._y0 = this._y1 =
      this._t0 = NaN;
      this._point = 0;
    },
    lineEnd: function() {
      switch (this._point) {
        case 2: this._context.lineTo(this._x1, this._y1); break;
        case 3: point(this, this._t0, slope2(this, this._t0)); break;
      }
      if (this._line || (this._line !== 0 && this._point === 1)) this._context.closePath();
      this._line = 1 - this._line;
    },
    point: function(x, y) {
      var t1 = NaN;

      x = +x, y = +y;
      if (x === this._x1 && y === this._y1) return; // Ignore coincident points.
      switch (this._point) {
        case 0: this._point = 1; this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y); break;
        case 1: this._point = 2; break;
        case 2: this._point = 3; point(this, slope2(this, t1 = slope3(this, x, y)), t1); break;
        default: point(this, this._t0, t1 = slope3(this, x, y)); break;
      }

      this._x0 = this._x1, this._x1 = x;
      this._y0 = this._y1, this._y1 = y;
      this._t0 = t1;
    }
  };

  (Object.create(MonotoneX.prototype)).point = function(x, y) {
    MonotoneX.prototype.point.call(this, y, x);
  };

  function Step(context, t) {
    this._context = context;
    this._t = t;
  }

  Step.prototype = {
    areaStart: function() {
      this._line = 0;
    },
    areaEnd: function() {
      this._line = NaN;
    },
    lineStart: function() {
      this._x = this._y = NaN;
      this._point = 0;
    },
    lineEnd: function() {
      if (0 < this._t && this._t < 1 && this._point === 2) this._context.lineTo(this._x, this._y);
      if (this._line || (this._line !== 0 && this._point === 1)) this._context.closePath();
      if (this._line >= 0) this._t = 1 - this._t, this._line = 1 - this._line;
    },
    point: function(x, y) {
      x = +x, y = +y;
      switch (this._point) {
        case 0: this._point = 1; this._line ? this._context.lineTo(x, y) : this._context.moveTo(x, y); break;
        case 1: this._point = 2; // falls through
        default: {
          if (this._t <= 0) {
            this._context.lineTo(this._x, y);
            this._context.lineTo(x, y);
          } else {
            var x1 = this._x * (1 - this._t) + x * this._t;
            this._context.lineTo(x1, this._y);
            this._context.lineTo(x1, y);
          }
          break;
        }
      }
      this._x = x, this._y = y;
    }
  };

  function stepBefore(context) {
    return new Step(context, 0);
  }

  // https://d3js.org/d3-zoom/ v3.0.1 Copyright 2010-2026 Mike Bostock

  var constant$1 = x => () => x;

  function ZoomEvent(type, {
    sourceEvent,
    target,
    transform,
    dispatch
  }) {
    Object.defineProperties(this, {
      type: {value: type, enumerable: true, configurable: true},
      sourceEvent: {value: sourceEvent, enumerable: true, configurable: true},
      target: {value: target, enumerable: true, configurable: true},
      transform: {value: transform, enumerable: true, configurable: true},
      _: {value: dispatch}
    });
  }

  function Transform(k, x, y) {
    this.k = k;
    this.x = x;
    this.y = y;
  }

  Transform.prototype = {
    constructor: Transform,
    scale: function(k) {
      return k === 1 ? this : new Transform(this.k * k, this.x, this.y);
    },
    translate: function(x, y) {
      return x === 0 & y === 0 ? this : new Transform(this.k, this.x + this.k * x, this.y + this.k * y);
    },
    apply: function(point) {
      return [point[0] * this.k + this.x, point[1] * this.k + this.y];
    },
    applyX: function(x) {
      return x * this.k + this.x;
    },
    applyY: function(y) {
      return y * this.k + this.y;
    },
    invert: function(location) {
      return [(location[0] - this.x) / this.k, (location[1] - this.y) / this.k];
    },
    invertX: function(x) {
      return (x - this.x) / this.k;
    },
    invertY: function(y) {
      return (y - this.y) / this.k;
    },
    rescaleX: function(x) {
      return x.copy().domain(x.range().map(this.invertX, this).map(x.invert, x));
    },
    rescaleY: function(y) {
      return y.copy().domain(y.range().map(this.invertY, this).map(y.invert, y));
    },
    toString: function() {
      return "translate(" + this.x + "," + this.y + ") scale(" + this.k + ")";
    }
  };

  var identity = new Transform(1, 0, 0);

  Transform.prototype;

  function nopropagation(event) {
    event.stopImmediatePropagation();
  }

  function noevent(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
  }

  // Ignore right-click, since that should open the context menu.
  // except for pinch-to-zoom, which is sent as a wheel+ctrlKey event
  function defaultFilter(event) {
    return (!event.ctrlKey || event.type === 'wheel') && !event.button;
  }

  function defaultExtent() {
    var e = this;
    if (e instanceof SVGElement) {
      e = e.ownerSVGElement || e;
      if (e.hasAttribute("viewBox")) {
        e = e.viewBox.baseVal;
        return [[e.x, e.y], [e.x + e.width, e.y + e.height]];
      }
      return [[0, 0], [e.width.baseVal.value, e.height.baseVal.value]];
    }
    return [[0, 0], [e.clientWidth, e.clientHeight]];
  }

  function defaultTransform() {
    return this.__zoom || identity;
  }

  function defaultWheelDelta(event) {
    return -event.deltaY * (event.deltaMode === 1 ? 0.05 : event.deltaMode ? 1 : 0.002) * (event.ctrlKey ? 10 : 1);
  }

  function defaultTouchable() {
    return navigator.maxTouchPoints || ("ontouchstart" in this);
  }

  function defaultConstrain(transform, extent, translateExtent) {
    var dx0 = transform.invertX(extent[0][0]) - translateExtent[0][0],
        dx1 = transform.invertX(extent[1][0]) - translateExtent[1][0],
        dy0 = transform.invertY(extent[0][1]) - translateExtent[0][1],
        dy1 = transform.invertY(extent[1][1]) - translateExtent[1][1];
    return transform.translate(
      dx1 > dx0 ? (dx0 + dx1) / 2 : Math.min(0, dx0) || Math.max(0, dx1),
      dy1 > dy0 ? (dy0 + dy1) / 2 : Math.min(0, dy0) || Math.max(0, dy1)
    );
  }

  function zoom() {
    var filter = defaultFilter,
        extent = defaultExtent,
        constrain = defaultConstrain,
        wheelDelta = defaultWheelDelta,
        touchable = defaultTouchable,
        scaleExtent = [0, Infinity],
        translateExtent = [[-Infinity, -Infinity], [Infinity, Infinity]],
        duration = 250,
        interpolate = zoom$1,
        listeners = dispatch("start", "zoom", "end"),
        touchstarting,
        touchfirst,
        touchending,
        touchDelay = 500,
        wheelDelay = 150,
        clickDistance2 = 0,
        tapDistance = 10;

    function zoom(selection) {
      selection
          .property("__zoom", defaultTransform)
          .on("wheel.zoom", wheeled, {passive: false})
          .on("mousedown.zoom", mousedowned)
          .on("dblclick.zoom", dblclicked)
        .filter(touchable)
          .on("touchstart.zoom", touchstarted)
          .on("touchmove.zoom", touchmoved)
          .on("touchend.zoom touchcancel.zoom", touchended)
          .style("-webkit-tap-highlight-color", "rgba(0,0,0,0)");
    }

    zoom.transform = function(collection, transform, point, event) {
      var selection = collection.selection ? collection.selection() : collection;
      selection.property("__zoom", defaultTransform);
      if (collection !== selection) {
        schedule(collection, transform, point, event);
      } else {
        selection.interrupt().each(function() {
          gesture(this, arguments)
            .event(event)
            .start()
            .zoom(null, typeof transform === "function" ? transform.apply(this, arguments) : transform)
            .end();
        });
      }
    };

    zoom.scaleBy = function(selection, k, p, event) {
      zoom.scaleTo(selection, function() {
        var k0 = this.__zoom.k,
            k1 = typeof k === "function" ? k.apply(this, arguments) : k;
        return k0 * k1;
      }, p, event);
    };

    zoom.scaleTo = function(selection, k, p, event) {
      zoom.transform(selection, function() {
        var e = extent.apply(this, arguments),
            t0 = this.__zoom,
            p0 = p == null ? centroid(e) : typeof p === "function" ? p.apply(this, arguments) : p,
            p1 = t0.invert(p0),
            k1 = typeof k === "function" ? k.apply(this, arguments) : k;
        return constrain(translate(scale(t0, k1), p0, p1), e, translateExtent);
      }, p, event);
    };

    zoom.translateBy = function(selection, x, y, event) {
      zoom.transform(selection, function() {
        return constrain(this.__zoom.translate(
          typeof x === "function" ? x.apply(this, arguments) : x,
          typeof y === "function" ? y.apply(this, arguments) : y
        ), extent.apply(this, arguments), translateExtent);
      }, null, event);
    };

    zoom.translateTo = function(selection, x, y, p, event) {
      zoom.transform(selection, function() {
        var e = extent.apply(this, arguments),
            t = this.__zoom,
            p0 = p == null ? centroid(e) : typeof p === "function" ? p.apply(this, arguments) : p;
        return constrain(identity.translate(p0[0], p0[1]).scale(t.k).translate(
          typeof x === "function" ? -x.apply(this, arguments) : -x,
          typeof y === "function" ? -y.apply(this, arguments) : -y
        ), e, translateExtent);
      }, p, event);
    };

    function scale(transform, k) {
      k = Math.max(scaleExtent[0], Math.min(scaleExtent[1], k));
      return k === transform.k ? transform : new Transform(k, transform.x, transform.y);
    }

    function translate(transform, p0, p1) {
      var x = p0[0] - p1[0] * transform.k, y = p0[1] - p1[1] * transform.k;
      return x === transform.x && y === transform.y ? transform : new Transform(transform.k, x, y);
    }

    function centroid(extent) {
      return [(+extent[0][0] + +extent[1][0]) / 2, (+extent[0][1] + +extent[1][1]) / 2];
    }

    function schedule(transition, transform, point, event) {
      transition
          .on("start.zoom", function() { gesture(this, arguments).event(event).start(); })
          .on("interrupt.zoom end.zoom", function() { gesture(this, arguments).event(event).end(); })
          .tween("zoom", function() {
            var that = this,
                args = arguments,
                g = gesture(that, args).event(event),
                e = extent.apply(that, args),
                p = point == null ? centroid(e) : typeof point === "function" ? point.apply(that, args) : point,
                w = Math.max(e[1][0] - e[0][0], e[1][1] - e[0][1]),
                a = that.__zoom,
                b = typeof transform === "function" ? transform.apply(that, args) : transform,
                i = interpolate(a.invert(p).concat(w / a.k), b.invert(p).concat(w / b.k));
            return function(t) {
              if (t === 1) t = b; // Avoid rounding error on end.
              else { var l = i(t), k = w / l[2]; t = new Transform(k, p[0] - l[0] * k, p[1] - l[1] * k); }
              g.zoom(null, t);
            };
          });
    }

    function gesture(that, args, clean) {
      return (!clean && that.__zooming) || new Gesture(that, args);
    }

    function Gesture(that, args) {
      this.that = that;
      this.args = args;
      this.active = 0;
      this.sourceEvent = null;
      this.extent = extent.apply(that, args);
      this.taps = 0;
    }

    Gesture.prototype = {
      event: function(event) {
        if (event) this.sourceEvent = event;
        return this;
      },
      start: function() {
        if (++this.active === 1) {
          this.that.__zooming = this;
          this.emit("start");
        }
        return this;
      },
      zoom: function(key, transform) {
        if (this.mouse && key !== "mouse") this.mouse[1] = transform.invert(this.mouse[0]);
        if (this.touch0 && key !== "touch") this.touch0[1] = transform.invert(this.touch0[0]);
        if (this.touch1 && key !== "touch") this.touch1[1] = transform.invert(this.touch1[0]);
        this.that.__zoom = transform;
        this.emit("zoom");
        return this;
      },
      end: function() {
        if (--this.active === 0) {
          delete this.that.__zooming;
          this.emit("end");
        }
        return this;
      },
      emit: function(type) {
        var d = select(this.that).datum();
        listeners.call(
          type,
          this.that,
          new ZoomEvent(type, {
            sourceEvent: this.sourceEvent,
            target: zoom,
            transform: this.that.__zoom,
            dispatch: listeners
          }),
          d
        );
      }
    };

    function wheeled(event, ...args) {
      if (!filter.apply(this, arguments)) return;
      var g = gesture(this, args).event(event),
          t = this.__zoom,
          k = Math.max(scaleExtent[0], Math.min(scaleExtent[1], t.k * Math.pow(2, wheelDelta.apply(this, arguments)))),
          p = pointer(event);

      // If the mouse is in the same location as before, reuse it.
      // If there were recent wheel events, reset the wheel idle timeout.
      if (g.wheel) {
        if (g.mouse[0][0] !== p[0] || g.mouse[0][1] !== p[1]) {
          g.mouse[1] = t.invert(g.mouse[0] = p);
        }
        clearTimeout(g.wheel);
      }

      // If this wheel event won’t trigger a transform change, ignore it.
      else if (t.k === k) return;

      // Otherwise, capture the mouse point and location at the start.
      else {
        g.mouse = [p, t.invert(p)];
        interrupt(this);
        g.start();
      }

      noevent(event);
      g.wheel = setTimeout(wheelidled, wheelDelay);
      g.zoom("mouse", constrain(translate(scale(t, k), g.mouse[0], g.mouse[1]), g.extent, translateExtent));

      function wheelidled() {
        g.wheel = null;
        g.end();
      }
    }

    function mousedowned(event, ...args) {
      if (touchending || !filter.apply(this, arguments)) return;
      var currentTarget = event.currentTarget,
          g = gesture(this, args, true).event(event),
          v = select(event.view).on("mousemove.zoom", mousemoved, true).on("mouseup.zoom", mouseupped, true),
          p = pointer(event, currentTarget),
          x0 = event.clientX,
          y0 = event.clientY;

      nodrag(event.view);
      nopropagation(event);
      g.mouse = [p, this.__zoom.invert(p)];
      interrupt(this);
      g.start();

      function mousemoved(event) {
        noevent(event);
        if (!g.moved) {
          var dx = event.clientX - x0, dy = event.clientY - y0;
          g.moved = dx * dx + dy * dy > clickDistance2;
        }
        g.event(event)
         .zoom("mouse", constrain(translate(g.that.__zoom, g.mouse[0] = pointer(event, currentTarget), g.mouse[1]), g.extent, translateExtent));
      }

      function mouseupped(event) {
        v.on("mousemove.zoom mouseup.zoom", null);
        yesdrag(event.view, g.moved);
        noevent(event);
        g.event(event).end();
      }
    }

    function dblclicked(event, ...args) {
      if (!filter.apply(this, arguments)) return;
      var t0 = this.__zoom,
          p0 = pointer(event.changedTouches ? event.changedTouches[0] : event, this),
          p1 = t0.invert(p0),
          k1 = t0.k * (event.shiftKey ? 0.5 : 2),
          t1 = constrain(translate(scale(t0, k1), p0, p1), extent.apply(this, args), translateExtent);

      noevent(event);
      if (duration > 0) select(this).transition().duration(duration).call(schedule, t1, p0, event);
      else select(this).call(zoom.transform, t1, p0, event);
    }

    function touchstarted(event, ...args) {
      if (!filter.apply(this, arguments)) return;
      var touches = event.touches,
          n = touches.length,
          g = gesture(this, args, event.changedTouches.length === n).event(event),
          started, i, t, p;

      nopropagation(event);
      for (i = 0; i < n; ++i) {
        t = touches[i], p = pointer(t, this);
        p = [p, this.__zoom.invert(p), t.identifier];
        if (!g.touch0) g.touch0 = p, started = true, g.taps = 1 + !!touchstarting;
        else if (!g.touch1 && g.touch0[2] !== p[2]) g.touch1 = p, g.taps = 0;
      }

      if (touchstarting) touchstarting = clearTimeout(touchstarting);

      if (started) {
        if (g.taps < 2) touchfirst = p[0], touchstarting = setTimeout(function() { touchstarting = null; }, touchDelay);
        interrupt(this);
        g.start();
      }
    }

    function touchmoved(event, ...args) {
      if (!this.__zooming) return;
      var g = gesture(this, args).event(event),
          touches = event.changedTouches,
          n = touches.length, i, t, p, l;

      noevent(event);
      for (i = 0; i < n; ++i) {
        t = touches[i], p = pointer(t, this);
        if (g.touch0 && g.touch0[2] === t.identifier) g.touch0[0] = p;
        else if (g.touch1 && g.touch1[2] === t.identifier) g.touch1[0] = p;
      }
      t = g.that.__zoom;
      if (g.touch1) {
        var p0 = g.touch0[0], l0 = g.touch0[1],
            p1 = g.touch1[0], l1 = g.touch1[1],
            dp = (dp = p1[0] - p0[0]) * dp + (dp = p1[1] - p0[1]) * dp,
            dl = (dl = l1[0] - l0[0]) * dl + (dl = l1[1] - l0[1]) * dl;
        t = scale(t, Math.sqrt(dp / dl));
        p = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
        l = [(l0[0] + l1[0]) / 2, (l0[1] + l1[1]) / 2];
      }
      else if (g.touch0) p = g.touch0[0], l = g.touch0[1];
      else return;

      g.zoom("touch", constrain(translate(t, p, l), g.extent, translateExtent));
    }

    function touchended(event, ...args) {
      if (!this.__zooming) return;
      var g = gesture(this, args).event(event),
          touches = event.changedTouches,
          n = touches.length, i, t;

      nopropagation(event);
      if (touchending) clearTimeout(touchending);
      touchending = setTimeout(function() { touchending = null; }, touchDelay);
      for (i = 0; i < n; ++i) {
        t = touches[i];
        if (g.touch0 && g.touch0[2] === t.identifier) delete g.touch0;
        else if (g.touch1 && g.touch1[2] === t.identifier) delete g.touch1;
      }
      if (g.touch1 && !g.touch0) g.touch0 = g.touch1, delete g.touch1;
      if (g.touch0) g.touch0[1] = this.__zoom.invert(g.touch0[0]);
      else {
        g.end();
        // If this was a dbltap, reroute to the (optional) dblclick.zoom handler.
        if (g.taps === 2) {
          t = pointer(t, this);
          if (Math.hypot(touchfirst[0] - t[0], touchfirst[1] - t[1]) < tapDistance) {
            var p = select(this).on("dblclick.zoom");
            if (p) p.apply(this, arguments);
          }
        }
      }
    }

    zoom.wheelDelta = function(_) {
      return arguments.length ? (wheelDelta = typeof _ === "function" ? _ : constant$1(+_), zoom) : wheelDelta;
    };

    zoom.filter = function(_) {
      return arguments.length ? (filter = typeof _ === "function" ? _ : constant$1(!!_), zoom) : filter;
    };

    zoom.touchable = function(_) {
      return arguments.length ? (touchable = typeof _ === "function" ? _ : constant$1(!!_), zoom) : touchable;
    };

    zoom.extent = function(_) {
      return arguments.length ? (extent = typeof _ === "function" ? _ : constant$1([[+_[0][0], +_[0][1]], [+_[1][0], +_[1][1]]]), zoom) : extent;
    };

    zoom.scaleExtent = function(_) {
      return arguments.length ? (scaleExtent[0] = +_[0], scaleExtent[1] = +_[1], zoom) : [scaleExtent[0], scaleExtent[1]];
    };

    zoom.translateExtent = function(_) {
      return arguments.length ? (translateExtent[0][0] = +_[0][0], translateExtent[1][0] = +_[1][0], translateExtent[0][1] = +_[0][1], translateExtent[1][1] = +_[1][1], zoom) : [[translateExtent[0][0], translateExtent[0][1]], [translateExtent[1][0], translateExtent[1][1]]];
    };

    zoom.constrain = function(_) {
      return arguments.length ? (constrain = _, zoom) : constrain;
    };

    zoom.duration = function(_) {
      return arguments.length ? (duration = +_, zoom) : duration;
    };

    zoom.interpolate = function(_) {
      return arguments.length ? (interpolate = _, zoom) : interpolate;
    };

    zoom.on = function() {
      var value = listeners.on.apply(listeners, arguments);
      return value === listeners ? zoom : value;
    };

    zoom.clickDistance = function(_) {
      return arguments.length ? (clickDistance2 = (_ = +_) * _, zoom) : Math.sqrt(clickDistance2);
    };

    zoom.tapDistance = function(_) {
      return arguments.length ? (tapDistance = +_, zoom) : tapDistance;
    };

    return zoom;
  }

  const nameStartChar = ':A-Za-z_\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD';
  const nameChar = nameStartChar + '\\-.\\d\\u00B7\\u0300-\\u036F\\u203F-\\u2040';
  const nameRegexp = '[' + nameStartChar + '][' + nameChar + ']*';
  const regexName = new RegExp('^' + nameRegexp + '$');

  function getAllMatches(string, regex) {
    const matches = [];
    let match = regex.exec(string);
    while (match) {
      const allmatches = [];
      allmatches.startIndex = regex.lastIndex - match[0].length;
      const len = match.length;
      for (let index = 0; index < len; index++) {
        allmatches.push(match[index]);
      }
      matches.push(allmatches);
      match = regex.exec(string);
    }
    return matches;
  }

  const isName = function (string) {
    const match = regexName.exec(string);
    return !(match === null || typeof match === 'undefined');
  };

  function isExist(v) {
    return typeof v !== 'undefined';
  }

  /**
   * Dangerous property names that could lead to prototype pollution or security issues
   */
  const DANGEROUS_PROPERTY_NAMES = [
    // '__proto__',
    // 'constructor',
    // 'prototype',
    'hasOwnProperty',
    'toString',
    'valueOf',
    '__defineGetter__',
    '__defineSetter__',
    '__lookupGetter__',
    '__lookupSetter__'
  ];

  const criticalProperties = ["__proto__", "constructor", "prototype"];

  const defaultOptions$1 = {
    allowBooleanAttributes: false, //A tag can have attributes without any value
    unpairedTags: []
  };

  //const tagsPattern = new RegExp("<\\/?([\\w:\\-_\.]+)\\s*\/?>","g");
  function validate(xmlData, options) {
    options = Object.assign({}, defaultOptions$1, options);

    //xmlData = xmlData.replace(/(\r\n|\n|\r)/gm,"");//make it single line
    //xmlData = xmlData.replace(/(^\s*<\?xml.*?\?>)/g,"");//Remove XML starting tag
    //xmlData = xmlData.replace(/(<!DOCTYPE[\s\w\"\.\/\-\:]+(\[.*\])*\s*>)/g,"");//Remove DOCTYPE
    const tags = [];
    let tagFound = false;

    //indicates that the root tag has been closed (aka. depth 0 has been reached)
    let reachedRoot = false;

    if (xmlData[0] === '\ufeff') {
      // check for byte order mark (BOM)
      xmlData = xmlData.substr(1);
    }

    for (let i = 0; i < xmlData.length; i++) {

      if (xmlData[i] === '<' && xmlData[i + 1] === '?') {
        i += 2;
        i = readPI(xmlData, i);
        if (i.err) return i;
      } else if (xmlData[i] === '<') {
        //starting of tag
        //read until you reach to '>' avoiding any '>' in attribute value
        let tagStartPos = i;
        i++;

        if (xmlData[i] === '!') {
          i = readCommentAndCDATA(xmlData, i);
          continue;
        } else {
          let closingTag = false;
          if (xmlData[i] === '/') {
            //closing tag
            closingTag = true;
            i++;
          }
          //read tagname
          let tagName = '';
          for (; i < xmlData.length &&
            xmlData[i] !== '>' &&
            xmlData[i] !== ' ' &&
            xmlData[i] !== '\t' &&
            xmlData[i] !== '\n' &&
            xmlData[i] !== '\r'; i++
          ) {
            tagName += xmlData[i];
          }
          tagName = tagName.trim();
          //console.log(tagName);

          if (tagName[tagName.length - 1] === '/') {
            //self closing tag without attributes
            tagName = tagName.substring(0, tagName.length - 1);
            //continue;
            i--;
          }
          if (!validateTagName(tagName)) {
            let msg;
            if (tagName.trim().length === 0) {
              msg = "Invalid space after '<'.";
            } else {
              msg = "Tag '" + tagName + "' is an invalid name.";
            }
            return getErrorObject('InvalidTag', msg, getLineNumberForPosition(xmlData, i));
          }

          const result = readAttributeStr(xmlData, i);
          if (result === false) {
            return getErrorObject('InvalidAttr', "Attributes for '" + tagName + "' have open quote.", getLineNumberForPosition(xmlData, i));
          }
          let attrStr = result.value;
          i = result.index;

          if (attrStr[attrStr.length - 1] === '/') {
            //self closing tag
            const attrStrStart = i - attrStr.length;
            attrStr = attrStr.substring(0, attrStr.length - 1);
            const isValid = validateAttributeString(attrStr, options);
            if (isValid === true) {
              tagFound = true;
              //continue; //text may presents after self closing tag
            } else {
              //the result from the nested function returns the position of the error within the attribute
              //in order to get the 'true' error line, we need to calculate the position where the attribute begins (i - attrStr.length) and then add the position within the attribute
              //this gives us the absolute index in the entire xml, which we can use to find the line at last
              return getErrorObject(isValid.err.code, isValid.err.msg, getLineNumberForPosition(xmlData, attrStrStart + isValid.err.line));
            }
          } else if (closingTag) {
            if (!result.tagClosed) {
              return getErrorObject('InvalidTag', "Closing tag '" + tagName + "' doesn't have proper closing.", getLineNumberForPosition(xmlData, i));
            } else if (attrStr.trim().length > 0) {
              return getErrorObject('InvalidTag', "Closing tag '" + tagName + "' can't have attributes or invalid starting.", getLineNumberForPosition(xmlData, tagStartPos));
            } else if (tags.length === 0) {
              return getErrorObject('InvalidTag', "Closing tag '" + tagName + "' has not been opened.", getLineNumberForPosition(xmlData, tagStartPos));
            } else {
              const otg = tags.pop();
              if (tagName !== otg.tagName) {
                let openPos = getLineNumberForPosition(xmlData, otg.tagStartPos);
                return getErrorObject('InvalidTag',
                  "Expected closing tag '" + otg.tagName + "' (opened in line " + openPos.line + ", col " + openPos.col + ") instead of closing tag '" + tagName + "'.",
                  getLineNumberForPosition(xmlData, tagStartPos));
              }

              //when there are no more tags, we reached the root level.
              if (tags.length == 0) {
                reachedRoot = true;
              }
            }
          } else {
            const isValid = validateAttributeString(attrStr, options);
            if (isValid !== true) {
              //the result from the nested function returns the position of the error within the attribute
              //in order to get the 'true' error line, we need to calculate the position where the attribute begins (i - attrStr.length) and then add the position within the attribute
              //this gives us the absolute index in the entire xml, which we can use to find the line at last
              return getErrorObject(isValid.err.code, isValid.err.msg, getLineNumberForPosition(xmlData, i - attrStr.length + isValid.err.line));
            }

            //if the root level has been reached before ...
            if (reachedRoot === true) {
              return getErrorObject('InvalidXml', 'Multiple possible root nodes found.', getLineNumberForPosition(xmlData, i));
            } else if (options.unpairedTags.indexOf(tagName) !== -1) ; else {
              tags.push({ tagName, tagStartPos });
            }
            tagFound = true;
          }

          //skip tag text value
          //It may include comments and CDATA value
          for (i++; i < xmlData.length; i++) {
            if (xmlData[i] === '<') {
              if (xmlData[i + 1] === '!') {
                //comment or CADATA
                i++;
                i = readCommentAndCDATA(xmlData, i);
                continue;
              } else if (xmlData[i + 1] === '?') {
                i = readPI(xmlData, ++i);
                if (i.err) return i;
              } else {
                break;
              }
            } else if (xmlData[i] === '&') {
              const afterAmp = validateAmpersand(xmlData, i);
              if (afterAmp == -1)
                return getErrorObject('InvalidChar', "char '&' is not expected.", getLineNumberForPosition(xmlData, i));
              i = afterAmp;
            } else {
              if (reachedRoot === true && !isWhiteSpace(xmlData[i])) {
                return getErrorObject('InvalidXml', "Extra text at the end", getLineNumberForPosition(xmlData, i));
              }
            }
          } //end of reading tag text value
          if (xmlData[i] === '<') {
            i--;
          }
        }
      } else {
        if (isWhiteSpace(xmlData[i])) {
          continue;
        }
        return getErrorObject('InvalidChar', "char '" + xmlData[i] + "' is not expected.", getLineNumberForPosition(xmlData, i));
      }
    }

    if (!tagFound) {
      return getErrorObject('InvalidXml', 'Start tag expected.', 1);
    } else if (tags.length == 1) {
      return getErrorObject('InvalidTag', "Unclosed tag '" + tags[0].tagName + "'.", getLineNumberForPosition(xmlData, tags[0].tagStartPos));
    } else if (tags.length > 0) {
      return getErrorObject('InvalidXml', "Invalid '" +
        JSON.stringify(tags.map(t => t.tagName), null, 4).replace(/\r?\n/g, '') +
        "' found.", { line: 1, col: 1 });
    }

    return true;
  }
  function isWhiteSpace(char) {
    return char === ' ' || char === '\t' || char === '\n' || char === '\r';
  }
  /**
   * Read Processing insstructions and skip
   * @param {*} xmlData
   * @param {*} i
   */
  function readPI(xmlData, i) {
    const start = i;
    for (; i < xmlData.length; i++) {
      if (xmlData[i] == '?' || xmlData[i] == ' ') {
        //tagname
        const tagname = xmlData.substr(start, i - start);
        if (i > 5 && tagname === 'xml') {
          return getErrorObject('InvalidXml', 'XML declaration allowed only at the start of the document.', getLineNumberForPosition(xmlData, i));
        } else if (xmlData[i] == '?' && xmlData[i + 1] == '>') {
          //check if valid attribut string
          i++;
          break;
        } else {
          continue;
        }
      }
    }
    return i;
  }

  function readCommentAndCDATA(xmlData, i) {
    if (xmlData.length > i + 5 && xmlData[i + 1] === '-' && xmlData[i + 2] === '-') {
      //comment
      for (i += 3; i < xmlData.length; i++) {
        if (xmlData[i] === '-' && xmlData[i + 1] === '-' && xmlData[i + 2] === '>') {
          i += 2;
          break;
        }
      }
    } else if (
      xmlData.length > i + 8 &&
      xmlData[i + 1] === 'D' &&
      xmlData[i + 2] === 'O' &&
      xmlData[i + 3] === 'C' &&
      xmlData[i + 4] === 'T' &&
      xmlData[i + 5] === 'Y' &&
      xmlData[i + 6] === 'P' &&
      xmlData[i + 7] === 'E'
    ) {
      let angleBracketsCount = 1;
      for (i += 8; i < xmlData.length; i++) {
        if (xmlData[i] === '<') {
          angleBracketsCount++;
        } else if (xmlData[i] === '>') {
          angleBracketsCount--;
          if (angleBracketsCount === 0) {
            break;
          }
        }
      }
    } else if (
      xmlData.length > i + 9 &&
      xmlData[i + 1] === '[' &&
      xmlData[i + 2] === 'C' &&
      xmlData[i + 3] === 'D' &&
      xmlData[i + 4] === 'A' &&
      xmlData[i + 5] === 'T' &&
      xmlData[i + 6] === 'A' &&
      xmlData[i + 7] === '['
    ) {
      for (i += 8; i < xmlData.length; i++) {
        if (xmlData[i] === ']' && xmlData[i + 1] === ']' && xmlData[i + 2] === '>') {
          i += 2;
          break;
        }
      }
    }

    return i;
  }

  const doubleQuote = '"';
  const singleQuote = "'";

  /**
   * Keep reading xmlData until '<' is found outside the attribute value.
   * @param {string} xmlData
   * @param {number} i
   */
  function readAttributeStr(xmlData, i) {
    let attrStr = '';
    let startChar = '';
    let tagClosed = false;
    for (; i < xmlData.length; i++) {
      if (xmlData[i] === doubleQuote || xmlData[i] === singleQuote) {
        if (startChar === '') {
          startChar = xmlData[i];
        } else if (startChar !== xmlData[i]) ; else {
          startChar = '';
        }
      } else if (xmlData[i] === '>') {
        if (startChar === '') {
          tagClosed = true;
          break;
        }
      }
      attrStr += xmlData[i];
    }
    if (startChar !== '') {
      return false;
    }

    return {
      value: attrStr,
      index: i,
      tagClosed: tagClosed
    };
  }

  /**
   * Walk `attrStr` once, left to right, splitting it into attribute tokens.
   *
   * This replaces a regex that used to do the same job
   * (`(\s*)([^\s=]+)(\s*=)?(\s*(['"])(([\s\S])*?)\5)?`). That regex led with an
   * optional whitespace group followed by a required "non-whitespace" group.
   * On a long run of whitespace that never resolves into an attribute name
   * (e.g. a tag with thousands of trailing spaces before `>`), the engine
   * backtracks the whitespace group one character at a time before giving up
   * and moving to the next starting position — one full backtrack per
   * position, which is quadratic in the length of the run.
   *
   * The scan is forward-only: the cursor never moves backwards, so each
   * character is visited a constant number of times and the cost is linear
   * in the length of the string.
   *
   * Each returned token mirrors the shape the old regex match array had, so
   * the validation logic below (which reads token[1]..token[6]) didn't need
   * to change:
   *   token.startIndex - where this token begins in attrStr
   *   token[1]          - leading whitespace before the name
   *   token[2]          - the attribute name
   *   token[3]          - whitespace + '=' if present, else undefined
   *   token[4]          - marker (any defined value) if a quoted value was found
   *   token[5]          - the quote character used ('"' or "'")
   *   token[6]          - the value's text, without the surrounding quotes
   *
   * A malformed leading character (e.g. a stray '=' with no name before it)
   * is simply skipped over, one character at a time — the same outcome the
   * old regex produced by failing to match at that position and retrying at
   * the next one.
   */
  function scanAttributeTokens(attrStr) {
    const tokens = [];
    const len = attrStr.length;
    let i = 0;

    while (i < len) {
      const tokenStart = i;

      // Leading whitespace before the name.
      while (i < len && isWhiteSpace(attrStr[i])) i++;
      if (i >= len) break; // trailing whitespace only — nothing left to read

      if (attrStr[i] === '=') {
        // No name before this '=' — not a valid attribute start. Move past
        i++;
        continue;
      }

      const leadingWs = attrStr.slice(tokenStart, i);

      // Attribute name — everything up to the next whitespace or '='.
      const nameStart = i;
      while (i < len && !isWhiteSpace(attrStr[i]) && attrStr[i] !== '=') i++;
      const name = attrStr.slice(nameStart, i);

      // Optional whitespace + '='.
      let equalsGroup; // whitespace + '=' text, or undefined if absent
      let j = i;
      while (j < len && isWhiteSpace(attrStr[j])) j++;
      if (j < len && attrStr[j] === '=') {
        equalsGroup = attrStr.slice(i, j + 1);
        i = j + 1;
      }

      // Optional whitespace + quoted value.
      let quoteChar;
      let value;
      let k = i;
      while (k < len && isWhiteSpace(attrStr[k])) k++;
      if (k < len && (attrStr[k] === '"' || attrStr[k] === "'")) {
        const valueStart = k + 1;
        const closeIdx = attrStr.indexOf(attrStr[k], valueStart);
        if (closeIdx !== -1) {
          quoteChar = attrStr[k];
          value = attrStr.slice(valueStart, closeIdx);
          i = closeIdx + 1;
        }
        // No closing quote found anywhere in the rest of the string — leave
        // quoteChar/value undefined, same as the old regex's group failing
        // to match a backreference-less run.
      }

      const token = { startIndex: tokenStart };
      token[1] = leadingWs;
      token[2] = name;
      token[3] = equalsGroup;
      token[4] = quoteChar !== undefined ? true : undefined;
      token[5] = quoteChar;
      token[6] = value;
      tokens.push(token);
    }

    return tokens;
  }

  //attr, ="sd", a="amit's", a="sd"b="saf", ab  cd=""

  function validateAttributeString(attrStr, options) {
    //console.log("start:"+attrStr+":end");

    //if(attrStr.trim().length === 0) return true; //empty string

    const matches = scanAttributeTokens(attrStr);
    const attrNames = {};

    for (let i = 0; i < matches.length; i++) {
      if (matches[i][1].length === 0) {
        //nospace before attribute name: a="sd"b="saf"
        return getErrorObject('InvalidAttr', "Attribute '" + matches[i][2] + "' has no space in starting.", getPositionFromMatch(matches[i]))
      } else if (matches[i][3] !== undefined && matches[i][4] === undefined) {
        return getErrorObject('InvalidAttr', "Attribute '" + matches[i][2] + "' is without value.", getPositionFromMatch(matches[i]));
      } else if (matches[i][3] === undefined && !options.allowBooleanAttributes) {
        //independent attribute: ab
        return getErrorObject('InvalidAttr', "boolean attribute '" + matches[i][2] + "' is not allowed.", getPositionFromMatch(matches[i]));
      }
      /* else if(matches[i][6] === undefined){//attribute without value: ab=
                      return { err: { code:"InvalidAttr",msg:"attribute " + matches[i][2] + " has no value assigned."}};
                  } */
      const attrName = matches[i][2];
      if (!validateAttrName(attrName)) {
        return getErrorObject('InvalidAttr', "Attribute '" + attrName + "' is an invalid name.", getPositionFromMatch(matches[i]));
      }
      if (!Object.prototype.hasOwnProperty.call(attrNames, attrName)) {
        //check for duplicate attribute.
        attrNames[attrName] = 1;
      } else {
        return getErrorObject('InvalidAttr', "Attribute '" + attrName + "' is repeated.", getPositionFromMatch(matches[i]));
      }
    }

    return true;
  }

  function validateNumberAmpersand(xmlData, i) {
    let re = /\d/;
    if (xmlData[i] === 'x') {
      i++;
      re = /[\da-fA-F]/;
    }
    for (; i < xmlData.length; i++) {
      if (xmlData[i] === ';')
        return i;
      if (!xmlData[i].match(re))
        break;
    }
    return -1;
  }

  function validateAmpersand(xmlData, i) {
    // https://www.w3.org/TR/xml/#dt-charref
    i++;
    if (xmlData[i] === ';')
      return -1;
    if (xmlData[i] === '#') {
      i++;
      return validateNumberAmpersand(xmlData, i);
    }
    let count = 0;
    for (; i < xmlData.length; i++, count++) {
      if (xmlData[i].match(/\w/) && count < 20)
        continue;
      if (xmlData[i] === ';')
        break;
      return -1;
    }
    return i;
  }

  function getErrorObject(code, message, lineNumber) {
    return {
      err: {
        code: code,
        msg: message,
        line: lineNumber.line || lineNumber,
        col: lineNumber.col,
      },
    };
  }

  function validateAttrName(attrName) {
    return isName(attrName);
  }

  // const startsWithXML = /^xml/i;

  function validateTagName(tagname) {
    return isName(tagname) /* && !tagname.match(startsWithXML) */;
  }

  //this function returns the line number for the character at the given index
  function getLineNumberForPosition(xmlData, index) {
    const lines = xmlData.substring(0, index).split(/\r?\n/);
    return {
      line: lines.length,

      // column number is last line's length + 1, because column numbering starts at 1:
      col: lines[lines.length - 1].length + 1
    };
  }

  //this function returns the position of the first character of match within attrStr
  function getPositionFromMatch(match) {
    return match.startIndex + match[1].length;
  }

  // ---------------------------------------------------------------------------
  // Complete HTML5 named entity reference
  // Organized by logical categories for easy maintenance and selective importing
  // ---------------------------------------------------------------------------


  /**
   * Currency Symbols
   * @type {Record<string, string>}
   */
  const CURRENCY = {
    cent: '¢',
    pound: '£',
    curren: '¤',
    yen: '¥',
    euro: '€',
    dollar: '$',
    fnof: 'ƒ',
    inr: '₹',
    af: '؋',
    birr: 'ብር',
    peso: '₱',
    rub: '₽',
    won: '₩',
    yuan: '¥',
    cedil: '¸',
  };

  const XML = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    quot: "\""
  };
  const COMMON_HTML = {
    nbsp: '\u00a0',
    copy: '\u00a9',
    reg: '\u00ae',
    trade: '\u2122',
    mdash: '\u2014',
    ndash: '\u2013',
    hellip: '\u2026',
    laquo: '\u00ab',
    raquo: '\u00bb',
    lsquo: '\u2018',
    rsquo: '\u2019',
    ldquo: '\u201c',
    rdquo: '\u201d',
    bull: '\u2022',
    para: '\u00b6',
    sect: '\u00a7',
    deg: '\u00b0',
    frac12: '\u00bd',
    frac14: '\u00bc',
    frac34: '\u00be',
  };
  // ---------------------------------------------------------------------------
  // Note: NUMERIC_ENTITIES (&#NNN; / &#xHH;) are handled by the scanner directly
  // via String.fromCodePoint() without any map lookup.
  // ---------------------------------------------------------------------------

  // ---------------------------------------------------------------------------
  // Built-in named entity map  (name → replacement string)
  // No regex, no {regex,val} objects — just flat key/value pairs.
  // ---------------------------------------------------------------------------


  // ---------------------------------------------------------------------------
  // Entity hook action constants
  // ---------------------------------------------------------------------------

  /**
   * Action constants for `onExternalEntity` and `onInputEntity` hooks.
   *
   * Use these instead of raw strings to avoid typos:
   *
   * @example
   * import EntityDecoder, { ENTITY_ACTION } from './EntityDecoder.js';
   * const dec = new EntityDecoder({
   *   onInputEntity: (name, value) => ENTITY_ACTION.BLOCK,
   * });
   */
  const ENTITY_ACTION = Object.freeze({
    /** Resolve and expand the entity normally. */
    ALLOW: 'allow',
    /** Silently skip this entity — it will not be registered. */
    BLOCK: 'block',
    /** Throw an error, aborting entity registration entirely. */
    THROW: 'throw',
  });

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  const SPECIAL_CHARS = new Set('!?\\\\/[]$%{}^&*()<>|+');

  /**
   * Validate that an entity name contains no dangerous characters.
   * @param {string} name
   * @returns {string} the name, unchanged
   * @throws {Error} on invalid characters
   */
  function validateEntityName$1(name) {
    if (name[0] === '#') {
      throw new Error(`[EntityReplacer] Invalid character '#' in entity name: "${name}"`);
    }
    for (const ch of name) {
      if (SPECIAL_CHARS.has(ch)) {
        throw new Error(`[EntityReplacer] Invalid character '${ch}' in entity name: "${name}"`);
      }
    }
    return name;
  }

  /**
   * Merge one or more entity maps into a flat name→string map.
   * Accepts either:
   *   - plain string values:             { amp: '&' }
   *   - legacy {regex,val} / {regx,val}: { lt: { regex: /.../, val: '<' } }
   *
   * Values containing '&' are skipped (recursive expansion risk).
   *
   * @param {...object} maps
   * @returns {Record<string, string>}
   */
  function mergeEntityMaps(...maps) {
    const out = Object.create(null);
    for (const map of maps) {
      if (!map) continue;
      for (const key of Object.keys(map)) {
        const raw = map[key];
        if (typeof raw === 'string') {
          out[key] = raw;
        } else if (raw && typeof raw === 'object' && raw.val !== undefined) {
          // Legacy {regex,val} or {regx,val} — extract the string val only
          const val = raw.val;
          if (typeof val === 'string') {
            out[key] = val;
          }
          // function vals are not supported in the scanner — skip
        }
      }
    }
    return out;
  }

  // ---------------------------------------------------------------------------
  // applyLimitsTo helpers
  // ---------------------------------------------------------------------------

  const LIMIT_TIER_EXTERNAL = 'external'; // input/runtime + persistent external maps
  const LIMIT_TIER_BASE = 'base';     // DEFAULT_XML_ENTITIES + namedEntities (system) maps
  const LIMIT_TIER_ALL = 'all';      // every entity regardless of tier

  /**
   * Resolve `applyLimitsTo` option into a normalised Set of tier strings.
   * Accepted values: 'external' | 'base' | 'all' | string[]
   * Default: 'external' (only untrusted injected entities are counted).
   * @param {string|string[]|undefined} raw
   * @returns {Set<string>}
   */
  function parseLimitTiers(raw) {
    if (!raw || raw === LIMIT_TIER_EXTERNAL) return new Set([LIMIT_TIER_EXTERNAL]);
    if (raw === LIMIT_TIER_ALL) return new Set([LIMIT_TIER_ALL]);
    if (raw === LIMIT_TIER_BASE) return new Set([LIMIT_TIER_BASE]);
    if (Array.isArray(raw)) return new Set(raw);
    return new Set([LIMIT_TIER_EXTERNAL]); // safe default for unrecognised values
  }

  // ---------------------------------------------------------------------------
  // NCR (Numeric Character Reference) classification
  // ---------------------------------------------------------------------------

  // Severity order — higher number = stricter action.
  // Used to enforce minimum action levels for specific codepoint ranges.
  const NCR_LEVEL = Object.freeze({ allow: 0, leave: 1, remove: 2, throw: 3 });

  // XML 1.0 §2.2: allowed chars are #x9 | #xA | #xD | [#x20-#xD7FF] | [#xE000-#xFFFD] | [#x10000-#x10FFFF]
  // Restricted C0: U+0001–U+001F excluding U+0009, U+000A, U+000D
  const XML10_ALLOWED_C0 = new Set([0x09, 0x0A, 0x0D]);

  /**
   * Parse the `ncr` constructor option into flat, hot-path-friendly fields.
   * @param {object|undefined} ncr
   * @returns {{ xmlVersion: number, onLevel: number, nullLevel: number }}
   */
  function parseNCRConfig(ncr) {
    if (!ncr) {
      return { xmlVersion: 1.0, onLevel: NCR_LEVEL.allow, nullLevel: NCR_LEVEL.remove };
    }
    const xmlVersion = ncr.xmlVersion === 1.1 ? 1.1 : 1.0;
    const onLevel = NCR_LEVEL[ncr.onNCR] ?? NCR_LEVEL.allow;
    const nullLevel = NCR_LEVEL[ncr.nullNCR] ?? NCR_LEVEL.remove;
    // 'allow' is not meaningful for null — clamp to at least 'remove'
    const clampedNull = Math.max(nullLevel, NCR_LEVEL.remove);
    return { xmlVersion, onLevel, nullLevel: clampedNull };
  }

  // ---------------------------------------------------------------------------
  // EntityReplacer
  // ---------------------------------------------------------------------------

  /**
   * Single-pass, zero-regex entity replacer for XML/HTML content.
   *
   * Algorithm: scan the string once for '&', read to ';', resolve via map
   * or direct codepoint conversion, build output chunks, join once at the end.
   *
   * Entity lookup priority (highest → lowest):
   *   1. input / runtime  (DOCTYPE entities for current document)
   *   2. persistent external (survive across documents)
   *   3. base named map   (DEFAULT_XML_ENTITIES + user-supplied namedEntities)
   *
   * Both input and external resolve as the 'external' tier for limit purposes.
   * Base map entities resolve as the 'base' tier.
   *
   * Numeric / hex references (&#NNN; / &#xHH;) are resolved directly via
   * String.fromCodePoint() — no map needed. They count as 'base' tier.
   *
   * @example
   * const replacer = new EntityReplacer({ namedEntities: COMMON_HTML });
   * replacer.setExternalEntities({ brand: 'Acme' });
   *
   * const instance = replacer.reset();
   * instance.addInputEntities({ version: '1.0' });
   * instance.encode('&brand; v&version; &lt;'); // 'Acme v1.0 <'
   */
  class EntityDecoder {
    /**
     * @param {object} [options]
     * @param {object|null}  [options.namedEntities]        — extra named entities merged into base map
     * @param {object}  [options.limit]                 — security limits
     * @param {number}       [options.limit.maxTotalExpansions=0]  — 0 = unlimited
     * @param {number}       [options.limit.maxExpandedLength=0]   — 0 = unlimited
     * @param {'external'|'base'|'all'|string[]} [options.limit.applyLimitsTo='external']
     *   Which entity tiers count against the security limits:
     *   - 'external' (default) — only input/runtime + persistent external entities
     *   - 'base'               — only DEFAULT_XML_ENTITIES + namedEntities
     *   - 'all'                — every entity regardless of tier
     *   - string[]             — explicit combination, e.g. ['external', 'base']
     * @param {((resolved: string, original: string) => string)|null} [options.postCheck=null]
     * @param {string[]} [options.remove=[]] — entity names (e.g. ['nbsp', '#13']) to delete (replace with empty string)
     * @param {string[]} [options.leave=[]]  — entity names to keep as literal (unchanged in output)
     * @param {object}   [options.ncr]       — Numeric Character Reference controls
     * @param {1.0|1.1}  [options.ncr.xmlVersion=1.0]
     *   XML version governing which codepoint ranges are restricted:
     *   - 1.0 — C0 controls U+0001–U+001F (except U+0009/000A/000D) are prohibited
     *   - 1.1 — C0 controls are allowed when written as NCRs; C1 (U+007F–U+009F) decoded as-is
     * @param {'allow'|'leave'|'remove'|'throw'} [options.ncr.onNCR='allow']
     *   Base action for numeric references. Severity order: allow < leave < remove < throw.
     *   For codepoint ranges that carry a minimum level (surrogates → remove, XML 1.0 C0 → remove),
     *   the effective action is max(onNCR, rangeMinimum).
     * @param {'remove'|'throw'} [options.ncr.nullNCR='remove']
     *   Action for U+0000 (null). 'allow' and 'leave' are clamped to 'remove' since null is never safe.
     * @param {((name: string, value: string) => 'allow'|'block'|'throw')|null} [options.onExternalEntity=null]
     *   Hook called when an external entity is registered via `setExternalEntities()` or
     *   `addExternalEntity()`. Return `ENTITY_ACTION.ALLOW` to accept the entity,
     *   `ENTITY_ACTION.BLOCK` to silently skip it, or `ENTITY_ACTION.THROW` to abort with an error.
     * @param {((name: string, value: string) => 'allow'|'block'|'throw')|null} [options.onInputEntity=null]
     *   Hook called when an input entity is registered via `addInputEntities()`. Return
     *   `ENTITY_ACTION.ALLOW` to accept, `ENTITY_ACTION.BLOCK` to silently skip, or
     *   `ENTITY_ACTION.THROW` to abort with an error.
     */
    constructor(options = {}) {
      this._limit = options.limit || {};
      this._maxTotalExpansions = this._limit.maxTotalExpansions || 0;
      this._maxExpandedLength = this._limit.maxExpandedLength || 0;
      this._postCheck = typeof options.postCheck === 'function' ? options.postCheck : r => r;
      this._limitTiers = parseLimitTiers(this._limit.applyLimitsTo ?? LIMIT_TIER_EXTERNAL);
      this._numericAllowed = options.numericAllowed ?? true;
      // Base map: DEFAULT_XML_ENTITIES + user-supplied extras. Immutable after construction.
      this._baseMap = mergeEntityMaps(XML, options.namedEntities || null);

      // Persistent external entities — survive across documents.
      // Stored as a separate map so reset() never touches them.
      /** @type {Record<string, string>} */
      this._externalMap = Object.create(null);

      // Input / runtime entities — current document only, wiped on reset().
      /** @type {Record<string, string>} */
      this._inputMap = Object.create(null);

      // Per-document counters
      this._totalExpansions = 0;
      this._expandedLength = 0;

      // --- New: remove / leave sets ---
      /** @type {Set<string>} */
      this._removeSet = new Set(options.remove && Array.isArray(options.remove) ? options.remove : []);
      /** @type {Set<string>} */
      this._leaveSet = new Set(options.leave && Array.isArray(options.leave) ? options.leave : []);

      // --- NCR config (parsed into flat fields for hot-path speed) ---
      const ncrCfg = parseNCRConfig(options.ncr);
      this._ncrXmlVersion = ncrCfg.xmlVersion;
      this._ncrOnLevel = ncrCfg.onLevel;
      this._ncrNullLevel = ncrCfg.nullLevel;

      // --- Registration hooks ---
      /** @type {((name: string, value: string) => 'allow'|'block'|'throw')|null} */
      this._onExternalEntity = typeof options.onExternalEntity === 'function'
        ? options.onExternalEntity
        : null;
      /** @type {((name: string, value: string) => 'allow'|'block'|'throw')|null} */
      this._onInputEntity = typeof options.onInputEntity === 'function'
        ? options.onInputEntity
        : null;
    }

    // -------------------------------------------------------------------------
    // Private: registration hook dispatch
    // -------------------------------------------------------------------------

    /**
     * Invoke a registration hook for a single entity name/value pair.
     * Returns true when the entity should be accepted, false when it should be
     * silently skipped (BLOCK), and throws when the hook returns THROW.
     *
     * @param {((name: string, value: string) => 'allow'|'block'|'throw')|null} hook
     * @param {string} name
     * @param {string} value
     * @param {string} context  — used in error messages ('external' | 'input')
     * @returns {boolean}  true = accept, false = skip
     */
    _applyRegistrationHook(hook, name, value, context) {
      if (!hook) return true; // no hook → always accept
      const action = hook(name, value);
      if (action === ENTITY_ACTION.BLOCK) return false;
      if (action === ENTITY_ACTION.THROW) {
        throw new Error(
          `[EntityDecoder] Registration of ${context} entity "&${name};" was rejected by hook`
        );
      }
      return true; // ALLOW or any unknown return value → accept
    }

    // -------------------------------------------------------------------------
    // Persistent external entity registration
    // -------------------------------------------------------------------------

    /**
     * Replace the full set of persistent external entities.
     * All keys are validated — throws on invalid characters.
     * If `onExternalEntity` is set, it is called once per entry; entries that
     * return `ENTITY_ACTION.BLOCK` are silently omitted, `ENTITY_ACTION.THROW`
     * aborts the whole call.
     * @param {Record<string, string | { regex?: RegExp, val: string }>} map
     */
    setExternalEntities(map) {
      if (map) {
        for (const key of Object.keys(map)) {
          validateEntityName$1(key);
        }
      }
      if (!this._onExternalEntity) {
        this._externalMap = mergeEntityMaps(map);
        return;
      }
      // Hook present — resolve values first, then filter
      const flat = mergeEntityMaps(map);
      const filtered = Object.create(null);
      for (const [name, value] of Object.entries(flat)) {
        if (this._applyRegistrationHook(this._onExternalEntity, name, value, 'external')) {
          filtered[name] = value;
        }
      }
      this._externalMap = filtered;
    }

    /**
     * Add a single persistent external entity.
     * If `onExternalEntity` is set it is called before the entity is stored;
     * `ENTITY_ACTION.BLOCK` silently skips storage, `ENTITY_ACTION.THROW` raises.
     * @param {string} key
     * @param {string} value
     */
    addExternalEntity(key, value) {
      validateEntityName$1(key);
      if (typeof value === 'string' && value.indexOf('&') === -1) {
        if (this._applyRegistrationHook(this._onExternalEntity, key, value, 'external')) {
          this._externalMap[key] = value;
        }
      }
    }

    // -------------------------------------------------------------------------
    // Input / runtime entity registration (per document)
    // -------------------------------------------------------------------------

    /**
     * Inject DOCTYPE entities for the current document.
     * Also resets per-document expansion counters.
     * If `onInputEntity` is set it is called once per entry; entries returning
     * `ENTITY_ACTION.BLOCK` are silently omitted, `ENTITY_ACTION.THROW` aborts.
     * @param {Record<string, string | { regx?: RegExp, regex?: RegExp, val: string }>} map
     */
    addInputEntities(map) {
      this._totalExpansions = 0;
      this._expandedLength = 0;
      if (!this._onInputEntity) {
        this._inputMap = mergeEntityMaps(map);
        return;
      }
      const flat = mergeEntityMaps(map);
      const filtered = Object.create(null);
      for (const [name, value] of Object.entries(flat)) {
        if (this._applyRegistrationHook(this._onInputEntity, name, value, 'input')) {
          filtered[name] = value;
        }
      }
      this._inputMap = filtered;
    }

    // -------------------------------------------------------------------------
    // Per-document reset
    // -------------------------------------------------------------------------

    /**
     * Wipe input/runtime entities and reset counters.
     * Call this before processing each new document.
     * @returns {this}
     */
    reset() {
      this._inputMap = Object.create(null);
      this._totalExpansions = 0;
      this._expandedLength = 0;
      return this;
    }

    // -------------------------------------------------------------------------
    // XML version (can be set after construction, e.g. once parser reads <?xml?>)
    // -------------------------------------------------------------------------

    /**
     * Update the XML version used for NCR classification.
     * Call this as soon as the document's `<?xml version="...">` declaration is parsed.
     * @param {1.0|1.1|number} version
     */
    setXmlVersion(version) {
      this._ncrXmlVersion = version === 1.1 ? 1.1 : 1.0;
    }

    // -------------------------------------------------------------------------
    // Primary API
    // -------------------------------------------------------------------------

    /**
     * Replace all entity references in `str` in a single pass.
     *
     * @param {string} str
     * @returns {string}
     */
    decode(str) {
      if (typeof str !== 'string' || str.length === 0) return str;
      //TODO: check if needed
      if (str.indexOf('&') === -1) return str; // fast path — no entities at all

      const original = str;
      const chunks = [];
      const len = str.length;
      let last = 0; // start of next unprocessed literal chunk
      let i = 0;

      const limitExpansions = this._maxTotalExpansions > 0;
      const limitLength = this._maxExpandedLength > 0;
      const checkLimits = limitExpansions || limitLength;

      while (i < len) {
        // Scan forward to next '&'
        if (str.charCodeAt(i) !== 38 /* '&' */) { i++; continue; }

        // --- Found '&' at position i ---

        // Scan forward to ';'
        let j = i + 1;
        while (j < len && str.charCodeAt(j) !== 59 /* ';' */ && (j - i) <= 32) j++;

        if (j >= len || str.charCodeAt(j) !== 59) {
          // No closing ';' within window — treat '&' as literal
          i++;
          continue;
        }

        // Raw token between '&' and ';' (exclusive)
        const token = str.slice(i + 1, j);
        if (token.length === 0) { i++; continue; }

        let replacement;
        let tier; // which limit tier this entity belongs to

        if (this._removeSet.has(token)) {
          // Remove entity: replace with empty string
          replacement = '';
          // If entity was unknown (replacement undefined), we still need a tier for limits.
          // Treat as external tier because it's user-directed removal of an unknown reference.
          if (tier === undefined) {
            tier = LIMIT_TIER_EXTERNAL;
          }
        } else if (this._leaveSet.has(token)) {
          // Do not replace — keep original &token; as literal
          i++;
          continue;
        } else if (token.charCodeAt(0) === 35 /* '#' */) {
          // ---- Numeric / NCR reference ----
          // NCR classification always runs first — prohibited codepoints must be
          // caught regardless of numericAllowed.
          const ncrResult = this._resolveNCR(token);
          if (ncrResult === undefined) {
            // 'leave' action — keep original &token; as-is
            i++;
            continue;
          }
          replacement = ncrResult; // '' for remove, char string for allow
          tier = LIMIT_TIER_BASE;
        } else {
          // ---- Named reference ----
          const resolved = this._resolveName(token);
          replacement = resolved?.value;
          tier = resolved?.tier;
        }

        if (replacement === undefined) {
          // Unknown entity — leave as-is, advance past '&' only
          i++;
          continue;
        }

        // Flush literal chunk before this entity
        if (i > last) chunks.push(str.slice(last, i));
        chunks.push(replacement);
        last = j + 1; // skip past ';'
        i = last;

        // Apply expansion limits only if this tier is being tracked
        if (checkLimits && this._tierCounts(tier)) {
          if (limitExpansions) {
            this._totalExpansions++;
            if (this._totalExpansions > this._maxTotalExpansions) {
              throw new Error(
                `[EntityReplacer] Entity expansion count limit exceeded: ` +
                `${this._totalExpansions} > ${this._maxTotalExpansions}`
              );
            }
          }
          if (limitLength) {
            // delta: replacement.length minus the raw &token; length (token.length + 2 for '&' and ';')
            const delta = replacement.length - (token.length + 2);
            if (delta > 0) {
              this._expandedLength += delta;
              if (this._expandedLength > this._maxExpandedLength) {
                throw new Error(
                  `[EntityReplacer] Expanded content length limit exceeded: ` +
                  `${this._expandedLength} > ${this._maxExpandedLength}`
                );
              }
            }
          }
        }
      }

      // Flush trailing literal
      if (last < len) chunks.push(str.slice(last));

      // If nothing was replaced, chunks is empty — return original
      const result = chunks.length === 0 ? str : chunks.join('');

      return this._postCheck(result, original);
    }

    // -------------------------------------------------------------------------
    // Private: limit tier check
    // -------------------------------------------------------------------------

    /**
     * Returns true if a resolved entity of the given tier should count
     * against the expansion/length limits.
     * @param {string} tier  — LIMIT_TIER_EXTERNAL | LIMIT_TIER_BASE
     * @returns {boolean}
     */
    _tierCounts(tier) {
      if (this._limitTiers.has(LIMIT_TIER_ALL)) return true;
      return this._limitTiers.has(tier);
    }

    // -------------------------------------------------------------------------
    // Private: entity resolution
    // -------------------------------------------------------------------------

    /**
     * Resolve a named entity token (without & and ;).
     * Priority: inputMap > externalMap > baseMap
     * Returns the resolved value tagged with its limit tier.
     *
     * @param {string} name
     * @returns {{ value: string, tier: string }|undefined}
     */
    _resolveName(name) {
      // input and external both count as 'external' tier for limit purposes —
      // they are injected at runtime and are the untrusted surface.
      if (name in this._inputMap) return { value: this._inputMap[name], tier: LIMIT_TIER_EXTERNAL };
      if (name in this._externalMap) return { value: this._externalMap[name], tier: LIMIT_TIER_EXTERNAL };
      if (name in this._baseMap) return { value: this._baseMap[name], tier: LIMIT_TIER_BASE };
      return undefined;
    }

    /**
     * Classify a codepoint and return the minimum action level that must be applied.
     * Returns -1 when no minimum is imposed (normal allow path).
     *
     * Ranges checked (in priority order):
     *   1. U+0000            — null, governed by nullNCR (always ≥ remove)
     *   2. U+D800–U+DFFF     — surrogates, always prohibited (min: remove)
     *   3. U+0001–U+001F \ {0x09,0x0A,0x0D}  — XML 1.0 restricted C0 (min: remove)
     *      (skipped in XML 1.1 — C0 controls are allowed when written as NCRs)
     *
     * @param {number} cp  — codepoint
     * @returns {number}   — minimum NCR_LEVEL value, or -1 for no restriction
     */
    _classifyNCR(cp) {
      // 1. Null
      if (cp === 0) return this._ncrNullLevel;

      // 2. Surrogates — always prohibited, minimum 'remove'
      if (cp >= 0xD800 && cp <= 0xDFFF) return NCR_LEVEL.remove;

      // 3. XML 1.0 restricted C0 controls
      if (this._ncrXmlVersion === 1.0) {
        if (cp >= 0x01 && cp <= 0x1F && !XML10_ALLOWED_C0.has(cp)) return NCR_LEVEL.remove;
      }

      return -1; // no restriction
    }

    /**
     * Execute a resolved NCR action.
     *
     * @param {number} action   — NCR_LEVEL value
     * @param {string} token    — raw token (e.g. '#38') for error messages
     * @param {number} cp       — codepoint, used only for error messages
     * @returns {string|undefined}
     *   - decoded character string  → 'allow'
     *   - ''                        → 'remove'
     *   - undefined                 → 'leave' (caller must skip past '&' only)
     *   - throws Error              → 'throw'
     */
    _applyNCRAction(action, token, cp) {
      switch (action) {
        case NCR_LEVEL.allow: return String.fromCodePoint(cp);
        case NCR_LEVEL.remove: return '';
        case NCR_LEVEL.leave: return undefined; // signal: keep literal
        case NCR_LEVEL.throw:
          throw new Error(
            `[EntityDecoder] Prohibited numeric character reference ` +
            `&${token}; (U+${cp.toString(16).toUpperCase().padStart(4, '0')})`
          );
        default: return String.fromCodePoint(cp);
      }
    }

    /**
     * Full NCR resolution pipeline for a numeric token.
     *
     * Steps:
     *   1. Parse the codepoint (decimal or hex).
     *   2. Validate the raw codepoint range (NaN, <0, >0x10FFFF).
     *   3. If numericAllowed is false and no minimum restriction applies → leave as-is.
     *   4. Classify the codepoint to find the minimum required action level.
     *   5. Resolve effective action = max(onNCR, minimum).
     *   6. Apply and return.
     *
     * @param {string} token  — e.g. '#38', '#x26', '#X26'
     * @returns {string|undefined}
     *   - string (incl. '')  — replacement ('' = remove)
     *   - undefined          — leave original &token; as-is
     */
    _resolveNCR(token) {
      // Step 1: parse codepoint
      const second = token.charCodeAt(1);
      let cp;
      if (second === 120 /* x */ || second === 88 /* X */) {
        cp = parseInt(token.slice(2), 16);
      } else {
        cp = parseInt(token.slice(1), 10);
      }

      // Step 2: out-of-range → leave as-is unconditionally
      if (Number.isNaN(cp) || cp < 0 || cp > 0x10FFFF) return undefined;

      // Step 3: classify to get minimum action level
      const minimum = this._classifyNCR(cp);

      // Step 4: if numericAllowed is false and no hard minimum → leave
      if (!this._numericAllowed && minimum < NCR_LEVEL.remove) return undefined;

      // Step 5: effective action = max(configured onNCR, range minimum)
      const effective = minimum === -1
        ? this._ncrOnLevel
        : Math.max(this._ncrOnLevel, minimum);

      // Step 6: apply
      return this._applyNCRAction(effective, token, cp);
    }
  }

  const defaultOnDangerousProperty = (name) => {
    if (DANGEROUS_PROPERTY_NAMES.includes(name)) {
      return "__" + name;
    }
    return name;
  };


  const defaultOptions = {
    preserveOrder: false,
    attributeNamePrefix: '@_',
    attributesGroupName: false,
    textNodeName: '#text',
    ignoreAttributes: true,
    removeNSPrefix: false, // remove NS from tag name or attribute name if true
    allowBooleanAttributes: false, //a tag can have attributes without any value
    //ignoreRootElement : false,
    parseTagValue: true,
    parseAttributeValue: false,
    trimValues: true, //Trim string values of tag and attributes
    cdataPropName: false,
    numberParseOptions: {
      hex: true,
      leadingZeros: true,
      eNotation: true,
      unicode: false
    },
    tagValueProcessor: function (tagName, val) {
      return val;
    },
    attributeValueProcessor: function (attrName, val) {
      return val;
    },
    stopNodes: [], //nested tags will not be parsed even for errors
    alwaysCreateTextNode: false,
    isArray: () => false,
    commentPropName: false,
    unpairedTags: [],
    processEntities: true,
    htmlEntities: false,
    entityDecoder: null,
    ignoreDeclaration: false,
    ignorePiTags: false,
    transformTagName: false,
    transformAttributeName: false,
    updateTag: function (tagName, jPath, attrs) {
      return tagName
    },
    // skipEmptyListItem: false
    captureMetaData: false,
    maxNestedTags: 100,
    strictReservedNames: true,
    jPath: true, // if true, pass jPath string to callbacks; if false, pass matcher instance
    onDangerousProperty: defaultOnDangerousProperty
  };


  /**
   * Validates that a property name is safe to use
   * @param {string} propertyName - The property name to validate
   * @param {string} optionName - The option field name (for error message)
   * @throws {Error} If property name is dangerous
   */
  function validatePropertyName(propertyName, optionName) {
    if (typeof propertyName !== 'string') {
      return; // Only validate string property names
    }

    const normalized = propertyName.toLowerCase();
    if (DANGEROUS_PROPERTY_NAMES.some(dangerous => normalized === dangerous.toLowerCase())) {
      throw new Error(
        `[SECURITY] Invalid ${optionName}: "${propertyName}" is a reserved JavaScript keyword that could cause prototype pollution`
      );
    }

    if (criticalProperties.some(dangerous => normalized === dangerous.toLowerCase())) {
      throw new Error(
        `[SECURITY] Invalid ${optionName}: "${propertyName}" is a reserved JavaScript keyword that could cause prototype pollution`
      );
    }
  }

  /**
   * Normalizes processEntities option for backward compatibility
   * @param {boolean|object} value 
   * @returns {object} Always returns normalized object
   */
  function normalizeProcessEntities(value, htmlEntities) {
    // Boolean backward compatibility
    if (typeof value === 'boolean') {
      return {
        enabled: value, // true or false
        maxEntitySize: 10000,
        maxExpansionDepth: 10000,
        maxTotalExpansions: Infinity,
        maxExpandedLength: 100000,
        maxEntityCount: 1000,
        allowedTags: null,
        tagFilter: null,
        appliesTo: "all",
      };
    }

    // Object config - merge with defaults
    if (typeof value === 'object' && value !== null) {
      return {
        enabled: value.enabled !== false,
        maxEntitySize: Math.max(1, value.maxEntitySize ?? 10000),
        maxExpansionDepth: Math.max(1, value.maxExpansionDepth ?? 10000),
        maxTotalExpansions: Math.max(1, value.maxTotalExpansions ?? Infinity),
        maxExpandedLength: Math.max(1, value.maxExpandedLength ?? 100000),
        maxEntityCount: Math.max(1, value.maxEntityCount ?? 1000),
        allowedTags: value.allowedTags ?? null,
        tagFilter: value.tagFilter ?? null,
        appliesTo: value.appliesTo ?? "all",
      };
    }

    // Default to enabled with limits
    return normalizeProcessEntities(true);
  }

  const buildOptions = function (options) {
    const built = Object.assign({}, defaultOptions, options);

    // Validate property names to prevent prototype pollution
    const propertyNameOptions = [
      { value: built.attributeNamePrefix, name: 'attributeNamePrefix' },
      { value: built.attributesGroupName, name: 'attributesGroupName' },
      { value: built.textNodeName, name: 'textNodeName' },
      { value: built.cdataPropName, name: 'cdataPropName' },
      { value: built.commentPropName, name: 'commentPropName' }
    ];

    for (const { value, name } of propertyNameOptions) {
      if (value) {
        validatePropertyName(value, name);
      }
    }

    if (built.onDangerousProperty === null) {
      built.onDangerousProperty = defaultOnDangerousProperty;
    }

    // Always normalize processEntities for backward compatibility and validation
    built.processEntities = normalizeProcessEntities(built.processEntities, built.htmlEntities);
    built.unpairedTagsSet = new Set(built.unpairedTags);
    // Convert old-style stopNodes for backward compatibility
    if (built.stopNodes && Array.isArray(built.stopNodes)) {
      built.stopNodes = built.stopNodes.map(node => {
        if (typeof node === 'string' && node.startsWith('*.')) {
          // Old syntax: *.tagname meant "tagname anywhere"
          // Convert to new syntax: ..tagname
          return '..' + node.substring(2);
        }
        return node;
      });
    }
    //console.debug(built.processEntities)
    return built;
  };

  let METADATA_SYMBOL$1;

  if (typeof Symbol !== "function") {
    METADATA_SYMBOL$1 = "@@xmlMetadata";
  } else {
    METADATA_SYMBOL$1 = Symbol("XML Node Metadata");
  }

  class XmlNode {
    constructor(tagname) {
      this.tagname = tagname;
      this.child = []; //nested tags, text, cdata, comments in order
      this[":@"] = Object.create(null); //attributes map
    }
    add(key, val) {
      // this.child.push( {name : key, val: val, isCdata: isCdata });
      if (key === "__proto__") key = "#__proto__";
      this.child.push({ [key]: val });
    }
    addChild(node, startIndex) {
      if (node.tagname === "__proto__") node.tagname = "#__proto__";
      if (node[":@"] && Object.keys(node[":@"]).length > 0) {
        this.child.push({ [node.tagname]: node.child, [":@"]: node[":@"] });
      } else {
        this.child.push({ [node.tagname]: node.child });
      }
      // if requested, add the startIndex
      this.addStartIndex(startIndex);
    }

    addStartIndex(startIndex) {
      if (startIndex !== undefined) {
        // Note: for now we just overwrite the metadata. If we had more complex metadata,
        // we might need to do an object append here:  metadata = { ...metadata, startIndex }
        this.child[this.child.length - 1][METADATA_SYMBOL$1] = { startIndex };
      }
    }

    addEndIndex(endIndex) {
      const lastChild = this.child[this.child.length - 1];
      // endIndex is write-once: when updateTag drops a node, the last child is a
      // previously completed sibling whose endIndex must not be overwritten
      if (lastChild !== undefined && lastChild[METADATA_SYMBOL$1] !== undefined
        && lastChild[METADATA_SYMBOL$1].endIndex === undefined) {
        lastChild[METADATA_SYMBOL$1].endIndex = endIndex;
      }
    }
    /** symbol used for metadata */
    static getMetaDataSymbol() {
      return METADATA_SYMBOL$1;
    }
  }

  /**
   * xml-naming
   * Validates XML Name productions as defined in the XML 1.0 and 1.1 specifications.
   * Covers: Name, NCName, QName, NMToken, NMTokens
   *
   * XML 1.0 spec: https://www.w3.org/TR/xml/#NT-Name
   * XML 1.1 spec: https://www.w3.org/TR/xml11/#NT-NameStartChar
   * XML NS spec:  https://www.w3.org/TR/xml-names/#NT-NCName
   */

  // ---------------------------------------------------------------------------
  // Character class strings — XML 1.0
  //
  // NameStartChar ::= ":" | [A-Z] | "_" | [a-z]
  //   | [#xC0-#xD6]   | [#xD8-#xF6]   | [#xF8-#x2FF]
  //   | [#x370-#x37D] | [#x37F-#x1FFF]    <- split to exclude #x0487
  //   | [#x200C-#x200D]
  //   | [#x2070-#x218F] | [#x2C00-#x2FEF]
  //   | [#x3001-#xD7FF] | [#xF900-#xFDCF] | [#xFDF0-#xFFFD]
  //
  // NameChar ::= NameStartChar | "-" | "." | [0-9]
  //   | #xB7 | [#x0300-#x036F] | [#x203F-#x2040]
  //
  // Note: \u0487 (Combining Cyrillic Millions Sign) was added in Unicode 4.0,
  // after XML 1.0 was defined against Unicode 2.0. It falls inside the range
  // \u037F-\u1FFF but must be excluded. We split that range into
  // \u037F-\u0486 and \u0488-\u1FFF to exclude it explicitly.
  // ---------------------------------------------------------------------------

  const nameStartChar10 =
    ':A-Za-z_' +
    '\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF' +
    '\u0370-\u037D' +
    '\u037F-\u0486\u0488-\u1FFF' +  // split to exclude \u0487
    '\u200C-\u200D' +
    '\u2070-\u218F' +
    '\u2C00-\u2FEF' +
    '\u3001-\uD7FF' +
    '\uF900-\uFDCF' +
    '\uFDF0-\uFFFD';

  const nameChar10 =
    nameStartChar10 +
    '\\-\\.\\d' +
    '\u00B7' +
    '\u0300-\u036F' +
    '\u203F-\u2040';

  // ---------------------------------------------------------------------------
  // Character class strings — XML 1.1
  //
  // Differences from XML 1.0:
  //
  // NameStartChar:
  //   1.0 has split ranges: \u00C0-\u00D6, \u00D8-\u00F6, \u00F8-\u02FF
  //   1.1 merges them into: \u00C0-\u02FF
  //   (\u00D7 x and \u00F7 / are division symbols, excluded in both versions)
  //
  //   1.0 tops out at \uFFFD (BMP only)
  //   1.1 adds \u{10000}-\u{EFFFF} (supplementary planes)
  //   These require the /u flag on the RegExp — see buildRegexes below.
  //
  // NameChar:
  //   1.1 adds \u0487 (Combining Cyrillic Millions Sign, added in Unicode 4.0)
  // ---------------------------------------------------------------------------

  const nameStartChar11 =
    ':A-Za-z_' +
    '\u00C0-\u02FF' +                    // merged — 1.0 had three split ranges here
    '\u0370-\u037D' +
    '\u037F-\u0486\u0488-\u1FFF' +       // split to exclude \u0487 (combining mark, never a NameStartChar)
    '\u200C-\u200D' +
    '\u2070-\u218F' +
    '\u2C00-\u2FEF' +
    '\u3001-\uD7FF' +
    '\uF900-\uFDCF' +
    '\uFDF0-\uFFFD' +
    '\u{10000}-\u{EFFFF}';     // supplementary planes — REQUIRES /u flag on RegExp

  const nameChar11 =
    nameStartChar11 +
    '\\-\\.\\d' +
    '\u00B7' +
    '\u0300-\u036F' +
    '\u0487' +                 // Combining Cyrillic Millions Sign — valid in 1.1, not 1.0
    '\u203F-\u2040';

  // ---------------------------------------------------------------------------
  // Regex builders
  //
  // XML 1.0 regexes: no flags — BMP only, standard JS regex behaviour.
  // XML 1.1 regexes: /u flag — required for \u{10000}-\u{EFFFF} to match actual
  //   supplementary code points rather than lone surrogates (which are illegal XML).
  // ---------------------------------------------------------------------------

  // XML whitespace production S ::= (#x20 | #x9 | #xD | #xA)+ (same in 1.0 and 1.1).
  // Deliberately NOT JS `\s`: `\s` also matches U+1680 and U+FEFF, which are valid
  // NameChars, so `[NameChar]+(?:\s+[NameChar]+)*` has overlapping quantifiers and
  // backtracks exponentially on a failing match (ReDoS). The separator class must
  // stay disjoint from the NameChar class.
  const XML_WS = '\\x20\\x09\\x0D\\x0A';

  const buildRegexes = (startChar, char, flags = '') => {
    const ncStart = startChar.replace(':', '');
    const ncChar = char.replace(':', '');
    const ncNamePat = `[${ncStart}][${ncChar}]*`;

    return {
      name: new RegExp(`^[${startChar}][${char}]*$`, flags),
      ncName: new RegExp(`^${ncNamePat}$`, flags),
      qName: new RegExp(`^${ncNamePat}(?::${ncNamePat})?$`, flags),
      nmToken: new RegExp(`^[${char}]+$`, flags),
      nmTokens: new RegExp(`^[${char}]+(?:[${XML_WS}]+[${char}]+)*$`, flags),
    };
  };

  const regexes10 = buildRegexes(nameStartChar10, nameChar10);       // no /u — BMP only
  const regexes11 = buildRegexes(nameStartChar11, nameChar11, 'u');  // /u — enables \u{10000}-\u{EFFFF}

  // ---------------------------------------------------------------------------
  // ASCII-only fast path (opt-in, off by default)
  //
  // The XML 1.0 vs 1.1 NameStartChar/NameChar productions differ *only* in
  // their non-ASCII ranges (merged vs split Latin-1 ranges, \u0487, and
  // supplementary planes). Restricted to ASCII, both versions collapse to the
  // same character classes, so a single regex pair covers both xmlVersion
  // values — no /u flag needed.
  //
  // Rationale: unicode-aware regexes (the /u flag, required for XML 1.1's
  // supplementary-plane range) are measurably slower in V8 than plain
  // non-unicode regexes on the same input, even when the input is pure ASCII.
  // For the common case — HTML/SVG ids, XML tags — names are ASCII, so callers
  // who know this can opt in to skip the unicode-aware matching path entirely.
  // This is a real but *conditional* win: mainly for XML 1.1 input (avoids /u),
  // or at scale where the larger unicode character classes add engine
  // overhead. It also changes behaviour (rejects legitimate non-ASCII XML
  // 1.0/1.1 names), so it must never be silently enabled — hence off by
  // default.
  // ---------------------------------------------------------------------------

  const nameStartCharAscii = ':A-Za-z_';
  const nameCharAscii = nameStartCharAscii + '\\-\\.\\d';

  const regexesAscii = buildRegexes(nameStartCharAscii, nameCharAscii); // no /u — ASCII only

  const getRegexes = (xmlVersion = '1.0', asciiOnly = false) => {
    if (asciiOnly) return regexesAscii;
    return xmlVersion === '1.1' ? regexes11 : regexes10;
  };

  /**
   * Returns true if the string is a valid QName (Qualified Name).
   * Allows exactly one colon as a prefix separator: prefix:localName.
   * Used for: element and attribute names in namespace-aware XML/SVG.
   *
   * @param {{ xmlVersion?: '1.0'|'1.1', asciiOnly?: boolean }} [opts]
   *   asciiOnly: skip unicode-aware matching, ASCII names only (default false).
   */
  const qName = (str, { xmlVersion = '1.0', asciiOnly = false } = {}) =>
    typeof str === 'string' && getRegexes(xmlVersion, asciiOnly).qName.test(str);

  class DocTypeReader {
      constructor(options, xmlVersion) {
          this.suppressValidationErr = !options;
          this.options = options;
          this.xmlVersion = xmlVersion || 1.0;
      }

      setXmlVersion(xmlVersion = 1.0) {
          this.xmlVersion = xmlVersion;
      }
      readDocType(xmlData, i) {
          const entities = Object.create(null);
          let entityCount = 0;

          if (xmlData[i + 3] === 'O' &&
              xmlData[i + 4] === 'C' &&
              xmlData[i + 5] === 'T' &&
              xmlData[i + 6] === 'Y' &&
              xmlData[i + 7] === 'P' &&
              xmlData[i + 8] === 'E') {
              i = i + 9;
              let angleBracketsCount = 1;
              let hasBody = false, comment = false;
              let quoteChar = null; // tracks an open SYSTEM/PUBLIC literal before the '[' body
              let exp = "";
              for (; i < xmlData.length; i++) {
                  // Inside a quoted external-identifier literal — XML allows '<'
                  // and '>' as plain data here, so they must not be interpreted
                  // as DOCTYPE structure until the matching quote closes.
                  if (quoteChar !== null) {
                      if (xmlData[i] === quoteChar) quoteChar = null;
                      exp += xmlData[i];
                      continue;
                  }
                  if (!hasBody && !comment && (xmlData[i] === '"' || xmlData[i] === "'")) {
                      quoteChar = xmlData[i];
                      exp += xmlData[i];
                      continue;
                  }

                  if (xmlData[i] === '<' && !comment) { //Determine the tag type
                      if (hasBody && hasSeq(xmlData, "!ENTITY", i)) {
                          i += 7;
                          let entityName, val;
                          [entityName, val, i] = this.readEntityExp(xmlData, i + 1, this.suppressValidationErr);
                          if (val.indexOf("&") === -1) { //Parameter entities are not supported
                              if (this.options.enabled !== false &&
                                  this.options.maxEntityCount != null &&
                                  entityCount >= this.options.maxEntityCount) {
                                  throw new Error(
                                      `Entity count (${entityCount + 1}) exceeds maximum allowed (${this.options.maxEntityCount})`
                                  );
                              }
                              //const escaped = entityName.replace(/[.\-+*:]/g, '\\.');
                              //const escaped = entityName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                              entities[entityName] = val;
                              entityCount++;
                          }
                      }
                      else if (hasBody && hasSeq(xmlData, "!ELEMENT", i)) {
                          i += 8;//Not supported
                          const { index } = this.readElementExp(xmlData, i + 1);
                          i = index;
                      } else if (hasBody && hasSeq(xmlData, "!ATTLIST", i)) {
                          i += 8;//Not supported
                          // const {index} = this.readAttlistExp(xmlData,i+1);
                          // i = index;
                      } else if (hasBody && hasSeq(xmlData, "!NOTATION", i)) {
                          i += 9;//Not supported
                          const { index } = this.readNotationExp(xmlData, i + 1, this.suppressValidationErr);
                          i = index;
                      } else if (hasSeq(xmlData, "!--", i)) comment = true;
                      else throw new Error(`Invalid DOCTYPE`);

                      angleBracketsCount++;
                      exp = "";
                  } else if (xmlData[i] === '>') { //Read tag content
                      if (comment) {
                          if (xmlData[i - 1] === "-" && xmlData[i - 2] === "-") {
                              comment = false;
                              angleBracketsCount--;
                          }
                      } else {
                          angleBracketsCount--;
                      }
                      if (angleBracketsCount === 0) {
                          break;
                      }
                  } else if (xmlData[i] === '[') {
                      hasBody = true;
                  } else {
                      exp += xmlData[i];
                  }
              }
              if (quoteChar !== null || angleBracketsCount !== 0) {
                  throw new Error(`Unclosed DOCTYPE`);
              }
          } else {
              throw new Error(`Invalid Tag instead of DOCTYPE`);
          }
          return { entities, i };
      }
      readEntityExp(xmlData, i) {
          //External entities are not supported
          //    <!ENTITY ext SYSTEM "http://normal-website.com" >

          //Parameter entities are not supported
          //    <!ENTITY entityname "&anotherElement;">

          //Internal entities are supported
          //    <!ENTITY entityname "replacement text">

          // Skip leading whitespace after <!ENTITY
          i = skipWhitespace(xmlData, i);

          // Read entity name
          const startIndex = i;
          while (i < xmlData.length && !/\s/.test(xmlData[i]) && xmlData[i] !== '"' && xmlData[i] !== "'") {
              i++;
          }
          let entityName = xmlData.substring(startIndex, i);

          validateEntityName(entityName, { xmlVersion: this.xmlVersion });

          // Skip whitespace after entity name
          i = skipWhitespace(xmlData, i);

          // Check for unsupported constructs (external entities or parameter entities)
          if (!this.suppressValidationErr) {
              if (xmlData.substring(i, i + 6).toUpperCase() === "SYSTEM") {
                  throw new Error("External entities are not supported");
              } else if (xmlData[i] === "%") {
                  throw new Error("Parameter entities are not supported");
              }
          }

          // Read entity value (internal entity)
          let entityValue = "";
          [i, entityValue] = this.readIdentifierVal(xmlData, i, "entity");

          // Validate entity size
          if (this.options.enabled !== false &&
              this.options.maxEntitySize != null &&
              entityValue.length > this.options.maxEntitySize) {
              throw new Error(
                  `Entity "${entityName}" size (${entityValue.length}) exceeds maximum allowed size (${this.options.maxEntitySize})`
              );
          }

          i--;
          return [entityName, entityValue, i];
      }

      readNotationExp(xmlData, i) {
          // Skip leading whitespace after <!NOTATION
          i = skipWhitespace(xmlData, i);

          // Read notation name

          const startIndex = i;
          while (i < xmlData.length && !/\s/.test(xmlData[i])) {
              i++;
          }
          let notationName = xmlData.substring(startIndex, i);

          !this.suppressValidationErr && validateEntityName(notationName, { xmlVersion: this.xmlVersion });

          // Skip whitespace after notation name
          i = skipWhitespace(xmlData, i);

          // Check identifier type (SYSTEM or PUBLIC)
          const identifierType = xmlData.substring(i, i + 6).toUpperCase();
          if (!this.suppressValidationErr && identifierType !== "SYSTEM" && identifierType !== "PUBLIC") {
              throw new Error(`Expected SYSTEM or PUBLIC, found "${identifierType}"`);
          }
          i += identifierType.length;

          // Skip whitespace after identifier type
          i = skipWhitespace(xmlData, i);

          // Read public identifier (if PUBLIC)
          let publicIdentifier = null;
          let systemIdentifier = null;

          if (identifierType === "PUBLIC") {
              [i, publicIdentifier] = this.readIdentifierVal(xmlData, i, "publicIdentifier");

              // Skip whitespace after public identifier
              i = skipWhitespace(xmlData, i);

              // Optionally read system identifier
              if (xmlData[i] === '"' || xmlData[i] === "'") {
                  [i, systemIdentifier] = this.readIdentifierVal(xmlData, i, "systemIdentifier");
              }
          } else if (identifierType === "SYSTEM") {
              // Read system identifier (mandatory for SYSTEM)
              [i, systemIdentifier] = this.readIdentifierVal(xmlData, i, "systemIdentifier");

              if (!this.suppressValidationErr && !systemIdentifier) {
                  throw new Error("Missing mandatory system identifier for SYSTEM notation");
              }
          }

          return { notationName, publicIdentifier, systemIdentifier, index: --i };
      }

      readIdentifierVal(xmlData, i, type) {
          let identifierVal = "";
          const startChar = xmlData[i];
          if (startChar !== '"' && startChar !== "'") {
              throw new Error(`Expected quoted string, found "${startChar}"`);
          }
          i++;

          const startIndex = i;
          while (i < xmlData.length && xmlData[i] !== startChar) {
              i++;
          }
          identifierVal = xmlData.substring(startIndex, i);

          if (xmlData[i] !== startChar) {
              throw new Error(`Unterminated ${type} value`);
          }
          i++;
          return [i, identifierVal];
      }

      readElementExp(xmlData, i) {
          // <!ELEMENT br EMPTY>
          // <!ELEMENT div ANY>
          // <!ELEMENT title (#PCDATA)>
          // <!ELEMENT book (title, author+)>
          // <!ELEMENT name (content-model)>

          // Skip leading whitespace after <!ELEMENT
          i = skipWhitespace(xmlData, i);

          // Read element name
          const startIndex = i;
          while (i < xmlData.length && !/\s/.test(xmlData[i])) {
              i++;
          }
          let elementName = xmlData.substring(startIndex, i);

          // Validate element name
          if (!this.suppressValidationErr && !qName(elementName, { xmlVersion: this.xmlVersion })) {
              throw new Error(`Invalid element name: "${elementName}"`);
          }

          // Skip whitespace after element name
          i = skipWhitespace(xmlData, i);
          let contentModel = "";
          // Expect '(' to start content model
          if (xmlData[i] === "E" && hasSeq(xmlData, "MPTY", i)) i += 4;
          else if (xmlData[i] === "A" && hasSeq(xmlData, "NY", i)) i += 2;
          else if (xmlData[i] === "(") {
              i++; // Move past '('

              // Read content model
              const startIndex = i;
              while (i < xmlData.length && xmlData[i] !== ")") {
                  i++;
              }
              contentModel = xmlData.substring(startIndex, i);

              if (xmlData[i] !== ")") {
                  throw new Error("Unterminated content model");
              }

          } else if (!this.suppressValidationErr) {
              throw new Error(`Invalid Element Expression, found "${xmlData[i]}"`);
          }

          return {
              elementName,
              contentModel: contentModel.trim(),
              index: i
          };
      }

      readAttlistExp(xmlData, i) {
          // Skip leading whitespace after <!ATTLIST
          i = skipWhitespace(xmlData, i);

          // Read element name
          let startIndex = i;
          while (i < xmlData.length && !/\s/.test(xmlData[i])) {
              i++;
          }
          let elementName = xmlData.substring(startIndex, i);

          // Validate element name
          validateEntityName(elementName, { xmlVersion: this.xmlVersion });

          // Skip whitespace after element name
          i = skipWhitespace(xmlData, i);

          // Read attribute name
          startIndex = i;
          while (i < xmlData.length && !/\s/.test(xmlData[i])) {
              i++;
          }
          let attributeName = xmlData.substring(startIndex, i);

          // Validate attribute name
          if (!validateEntityName(attributeName, { xmlVersion: this.xmlVersion })) {
              throw new Error(`Invalid attribute name: "${attributeName}"`);
          }

          // Skip whitespace after attribute name
          i = skipWhitespace(xmlData, i);

          // Read attribute type
          let attributeType = "";
          if (xmlData.substring(i, i + 8).toUpperCase() === "NOTATION") {
              attributeType = "NOTATION";
              i += 8; // Move past "NOTATION"

              // Skip whitespace after "NOTATION"
              i = skipWhitespace(xmlData, i);

              // Expect '(' to start the list of notations
              if (xmlData[i] !== "(") {
                  throw new Error(`Expected '(', found "${xmlData[i]}"`);
              }
              i++; // Move past '('

              // Read the list of allowed notations
              let allowedNotations = [];
              while (i < xmlData.length && xmlData[i] !== ")") {


                  const startIndex = i;
                  while (i < xmlData.length && xmlData[i] !== "|" && xmlData[i] !== ")") {
                      i++;
                  }
                  let notation = xmlData.substring(startIndex, i);

                  // Validate notation name
                  notation = notation.trim();
                  if (!validateEntityName(notation, { xmlVersion: this.xmlVersion })) {
                      throw new Error(`Invalid notation name: "${notation}"`);
                  }

                  allowedNotations.push(notation);

                  // Skip '|' separator or exit loop
                  if (xmlData[i] === "|") {
                      i++; // Move past '|'
                      i = skipWhitespace(xmlData, i); // Skip optional whitespace after '|'
                  }
              }

              if (xmlData[i] !== ")") {
                  throw new Error("Unterminated list of notations");
              }
              i++; // Move past ')'

              // Store the allowed notations as part of the attribute type
              attributeType += " (" + allowedNotations.join("|") + ")";
          } else {
              // Handle simple types (e.g., CDATA, ID, IDREF, etc.)
              const startIndex = i;
              while (i < xmlData.length && !/\s/.test(xmlData[i])) {
                  i++;
              }
              attributeType += xmlData.substring(startIndex, i);

              // Validate simple attribute type
              const validTypes = ["CDATA", "ID", "IDREF", "IDREFS", "ENTITY", "ENTITIES", "NMTOKEN", "NMTOKENS"];
              if (!this.suppressValidationErr && !validTypes.includes(attributeType.toUpperCase())) {
                  throw new Error(`Invalid attribute type: "${attributeType}"`);
              }
          }

          // Skip whitespace after attribute type
          i = skipWhitespace(xmlData, i);

          // Read default value
          let defaultValue = "";
          if (xmlData.substring(i, i + 8).toUpperCase() === "#REQUIRED") {
              defaultValue = "#REQUIRED";
              i += 8;
          } else if (xmlData.substring(i, i + 7).toUpperCase() === "#IMPLIED") {
              defaultValue = "#IMPLIED";
              i += 7;
          } else {
              [i, defaultValue] = this.readIdentifierVal(xmlData, i, "ATTLIST");
          }

          return {
              elementName,
              attributeName,
              attributeType,
              defaultValue,
              index: i
          }
      }
  }



  const skipWhitespace = (data, index) => {
      while (index < data.length && /\s/.test(data[index])) {
          index++;
      }
      return index;
  };



  function hasSeq(data, seq, i) {
      for (let j = 0; j < seq.length; j++) {
          if (seq[j] !== data[i + j + 1]) return false;
      }
      return true;
  }

  function validateEntityName(name, xmlVersion) {
      if (qName(name, { xmlVersion: xmlVersion }))
          return name;
      else
          throw new Error(`Invalid entity name ${name}`);
  }

  /**
   * Flat lookup table: maps Unicode code point → ASCII digit (0-9).
   * Only decimal digit characters (Unicode category Nd) are included.
   *
   * Strategy: Int32Array of size (maxCodePoint - minCodePoint + 1).
   * Value 0xFF means "not a digit". Value 0-9 is the ASCII digit value.
   * This gives O(1) lookup with no branching, no bisect, no loop.
   *
   * Memory: range is 0x0660 to 0x1FBF0 → ~129,936 entries × 1 byte = ~127 KB.
   * Acceptable for a one-time init; lookup is a single array index.
   */

  // All known Unicode Nd (decimal digit) script zero code points.
  // Each script has exactly 10 consecutive digits: zero+0 .. zero+9.
  const SCRIPT_ZEROS = [
    // Basic Latin (ASCII) — included for completeness / pass-through
    0x0030, // 0-9

    // Arabic scripts
    0x0660, // Arabic-Indic ٠١٢٣٤٥٦٧٨٩
    0x06F0, // Extended Arabic-Indic (Urdu/Persian/Sindhi) ۰۱۲۳

    // Indic scripts
    0x0966, // Devanagari ०१२३४५६७८९
    0x09E6, // Bengali ০১২৩৪৫৬৭৮৯
    0x0A66, // Gurmukhi ੦੧੨੩੪੫੬੭੮੯
    0x0AE6, // Gujarati ૦૧૨૩૪૫૬૭૮૯
    0x0B66, // Odia ୦୧୨୩୪୫୬୭୮୯
    0x0BE6, // Tamil ௦௧௨௩௪௫௬௭௮௯
    0x0C66, // Telugu ౦౧౨౩౪౫౬౭౮౯
    0x0CE6, // Kannada ೦೧೨೩೪೫೬೭೮೯
    0x0D66, // Malayalam ൦൧൨൩൪൫൬൭൮൯
    0x0DE6, // Sinhala Archaic ෦෧෨෩෪෫෬෭෮෯

    // Southeast Asian scripts
    0x0E50, // Thai ๐๑๒๓๔๕๖๗๘๙
    0x0ED0, // Lao ໐໑໒໓໔໕໖໗໘໙
    0x0F20, // Tibetan ༠༡༢༣༤༥༦༧༨༩
    0x1040, // Myanmar ၀၁၂၃၄၅၆၇၈၉
    0x1090, // Myanmar Shan ႐႑႒႓႔႕႖႗႘႙
    0x17E0, // Khmer ០១២៣៤៥៦៧៨៩
    0x1810, // Mongolian ᠐᠑᠒᠓᠔᠕᠖᠗᠘᠙
    0x1946, // Limbu ᥆᥇᥈᥉᥊᥋᥌᥍᥎᥏
    0x19D0, // New Tai Lue ᧐᧑᧒᧓᧔᧕᧖᧗᧘᧙
    0x1A80, // Tai Tham Hora ᪀᪁᪂᪃᪄᪅᪆᪇᪈᪉
    0x1A90, // Tai Tham Tham ᪐᪑᪒᪓᪔᪕᪖᪗᪘᪙
    0x1B50, // Balinese ᭐᭑᭒᭓᭔᭕᭖᭗᭘᭙
    0x1BB0, // Sundanese ᮰᮱᮲᮳᮴᮵᮶᮷᮸᮹
    0x1C40, // Lepcha ᱀᱁᱂᱃᱄᱅᱆᱇᱈᱉
    0x1C50, // Ol Chiki ᱐᱑᱒᱓᱔᱕᱖᱗᱘᱙

    // Fullwidth (CJK context)
    0xFF10, // Fullwidth ０１２３４５６７８９

    // Mathematical digit variants (Unicode math block)
    0x1D7CE, // Mathematical Bold
    0x1D7D8, // Mathematical Double-Struck
    0x1D7E2, // Mathematical Sans-Serif
    0x1D7EC, // Mathematical Sans-Serif Bold
    0x1D7F6, // Mathematical Monospace

    // Other scripts
    0x104A0, // Osmanya 𐒠𐒡𐒢𐒣𐒤𐒥𐒦𐒧𐒨𐒩
    0x10D30, // Hanifi Rohingya 𐴰𐴱𐴲𐴳𐴴𐴵𐴶𐴷𐴸𐴹
    0x11066, // Brahmi 𑁦𑁧𑁨𑁩𑁪𑁫𑁬𑁭𑁮𑁯
    0x110F0, // Sora Sompeng 𑃰𑃱𑃲𑃳𑃴𑃵𑃶𑃷𑃸𑃹
    0x11136, // Chakma 𑄶𑄷𑄸𑄹𑄺𑄻𑄼𑄽𑄾𑄿
    0x111D0, // Sharada 𑇐𑇑𑇒𑇓𑇔𑇕𑇖𑇗𑇘𑇙
    0x112F0, // Khudawadi 𑋰𑋱𑋲𑋳𑋴𑋵𑋶𑋷𑋸𑋹
    0x11450, // Newa 𑑐𑑑𑑒𑑓𑑔𑑕𑑖𑑗𑑘𑑙
    0x114D0, // Tirhuta 𑓐𑓑𑓒𑓓𑓔𑓕𑓖𑓗𑓘𑓙
    0x11650, // Modi 𑙐𑙑𑙒𑙓𑙔𑙕𑙖𑙗𑙘𑙙
    0x116C0, // Takri 𑛀𑛁𑛂𑛃𑛄𑛅𑛆𑛇𑛈𑛉
    0x11730, // Ahom 𑜰𑜱𑜲𑜳𑜴𑜵𑜶𑜷𑜸𑜹
    0x118E0, // Warang Citi 𑣠𑣡𑣢𑣣𑣤𑣥𑣦𑣧𑣨𑣩
    0x11950, // Dives Akuru 𑥐𑥑𑥒𑥓𑥔𑥕𑥖𑥗𑥘𑥙
    0x11BF0, // Khitan Small Script 𑯰𑯱𑯲𑯳𑯴𑯵𑯶𑯷𑯸𑯹
    0x11C50, // Bhaiksuki 𑱐𑱑𑱒𑱓𑱔𑱕𑱖𑱗𑱘𑱙
    0x11D50, // Masaram Gondi 𑵐𑵑𑵒𑵓𑵔𑵕𑵖𑵗𑵘𑵙
    0x11DA0, // Gunjala Gondi 𑶠𑶡𑶢𑶣𑶤𑶥𑶦𑶧𑶨𑶩
    0x11F50, // Kawi 𑽐𑽑𑽒𑽓𑽔𑽕𑽖𑽗𑽘𑽙
    0x16A60, // Mro 𖩠𖩡𖩢𖩣𖩤𖩥𖩦𖩧𖩨𖩩
    0x16AC0, // Tangsa 𖫀𖫁𖫂𖫃𖫄𖫅𖫆𖫇𖫈𖫉
    0x16B50, // Pahawh Hmong 𖭐𖭑𖭒𖭓𖭔𖭕𖭖𖭗𖭘𖭙
    0x1E140, // Nyiakeng Puachue Hmong 𞅀𞅁𞅂𞅃𞅄𞅅𞅆𞅇𞅈𞅉
    0x1E2F0, // Wancho 𞋰𞋱𞋲𞋳𞋴𞋵𞋶𞋷𞋸𞋹
    0x1E4F0, // Nag Mundari 𞓰𞓱𞓲𞓳𞓴𞓵𞓶𞓷𞓸𞓹
    0x1E950, // Adlam 𞥐𞥑𞥒𞥓𞥔𞥕𞥖𞥗𞥘𞥙
    0x1FBF0, // Segmented digit symbols 🯰🯱🯲🯳🯴🯵🯶🯷🯸🯹
  ];

  // Build a sparse Map for scripts above 0xFFFF (surrogate-pair range).
  // These can't go into a flat Uint8Array indexed by code point efficiently.
  const NOT_DIGIT = 0xFF;
  const HIGH_MAP = new Map(); // codePoint → digit value (0-9)

  const LOW_MAX = 0xFFFF;
  const LOW_MIN = 0x0660; // first non-ASCII digit script

  // Flat Uint8Array covering 0x0660 .. 0xFFFF
  const TABLE_OFFSET = LOW_MIN;
  const TABLE_SIZE = LOW_MAX - LOW_MIN + 1;
  const TABLE = new Uint8Array(TABLE_SIZE).fill(NOT_DIGIT);

  for (const zero of SCRIPT_ZEROS) {
    for (let d = 0; d < 10; d++) {
      const cp = zero + d;
      if (cp <= LOW_MAX) {
        TABLE[cp - TABLE_OFFSET] = d;
      } else {
        HIGH_MAP.set(cp, d);
      }
    }
  }

  const CHAR_0 = 48; // '0'.charCodeAt(0)
  const CHAR_9 = 57; // '9'.charCodeAt(0)
  const CHAR_MINUS = 45; // '-'.charCodeAt(0)

  // Unicode minus/hyphen variants worth normalizing to ASCII '-' in numeric context:
  //   U+2212  MINUS SIGN       − (mathematically correct minus)
  //   U+FF0D  FULLWIDTH HYPHEN-MINUS  － (Japanese fullwidth context)
  //   U+FE63  SMALL HYPHEN-MINUS     ﹣ (small form variant)
  //
  // NOT normalized (deliberate):
  //   U+2013  EN DASH  –  (punctuation, not a numeric sign)
  //   U+2014  EM DASH  —  (punctuation)
  //   U+2010  HYPHEN   ‐  (typographic hyphen)
  //
  // Rationale: only characters a human or locale formatter would plausibly use
  // as a numeric minus sign are normalized. Dashes used for punctuation are left
  // alone to avoid mangling non-numeric strings.
  const MINUS_SET = new Set([0x2212, 0xFF0D, 0xFE63]);

  /**
   * Normalize all Unicode decimal digit characters in a string to ASCII (0-9),
   * and normalize Unicode minus variants to ASCII '-' (U+002D).
   *
   * Non-digit, non-minus characters are passed through unchanged.
   *
   * Performance design:
   * - Fast path: if the string has no convertible characters, return it unchanged
   *   (zero allocation).
   * - BMP digits (0x0660..0xFFFF excl. surrogates): flat Uint8Array lookup (O(1)).
   * - Supplementary plane digits (> 0xFFFF, encoded as surrogate pairs): Map lookup.
   * - Minus variants: checked inline with a small fixed Set.
   *
   * @param {string} str
   * @returns {string}
   */
  function anynum(str) {
    if (typeof str !== 'string') return str;

    const len = str.length;
    if (len === 0) return str;

    // Scan for first character needing conversion.
    // If none found, return original string (zero allocation).
    let firstHit = -1;

    for (let i = 0; i < len; i++) {
      const cc = str.charCodeAt(i);

      // ASCII digit or ASCII minus — already normalized, skip fast
      if ((cc >= CHAR_0 && cc <= CHAR_9) || cc === CHAR_MINUS) continue;

      // Below first unicode digit script — check minus variants only
      if (cc < TABLE_OFFSET) {
        if (MINUS_SET.has(cc)) { firstHit = i; break; }
        continue;
      }

      // Surrogate pairs live in BMP range 0xD800-0xDFFF — check before TABLE
      if (cc >= 0xD800 && cc <= 0xDBFF) {
        if (i + 1 < len) {
          const low = str.charCodeAt(i + 1);
          if (low >= 0xDC00 && low <= 0xDFFF) {
            const cp = 0x10000 + ((cc - 0xD800) << 10) + (low - 0xDC00);
            if (HIGH_MAP.has(cp)) { firstHit = i; break; }
          }
        }
        continue;
      }

      // BMP non-surrogate: flat table lookup; also check minus variants in this range
      if (TABLE[cc - TABLE_OFFSET] !== NOT_DIGIT || MINUS_SET.has(cc)) {
        firstHit = i;
        break;
      }
    }

    // Nothing to replace — return original, zero allocation
    if (firstHit === -1) return str;

    // Build result: copy unchanged prefix, then convert from firstHit onward
    const chars = [];

    if (firstHit > 0) chars.push(str.slice(0, firstHit));

    for (let i = firstHit; i < len; i++) {
      const cc = str.charCodeAt(i);

      // ASCII digit or ASCII minus — pass through
      if ((cc >= CHAR_0 && cc <= CHAR_9) || cc === CHAR_MINUS) {
        chars.push(str[i]);
        continue;
      }

      // Below TABLE_OFFSET — check minus variants, else pass through
      if (cc < TABLE_OFFSET) {
        chars.push(MINUS_SET.has(cc) ? '-' : str[i]);
        continue;
      }

      // Surrogate pairs
      if (cc >= 0xD800 && cc <= 0xDBFF) {
        if (i + 1 < len) {
          const low = str.charCodeAt(i + 1);
          if (low >= 0xDC00 && low <= 0xDFFF) {
            const cp = 0x10000 + ((cc - 0xD800) << 10) + (low - 0xDC00);
            const d = HIGH_MAP.get(cp);
            if (d !== undefined) {
              chars.push(String.fromCharCode(d + 48));
              i++; // consume low surrogate
              continue;
            }
          }
        }
        chars.push(str[i]);
        continue;
      }

      // BMP non-surrogate: flat table lookup + minus variants
      if (MINUS_SET.has(cc)) {
        chars.push('-');
        continue;
      }
      const d = TABLE[cc - TABLE_OFFSET];
      chars.push(d !== NOT_DIGIT ? String.fromCharCode(d + 48) : str[i]);
    }

    return chars.join('');
  }

  const hexRegex = /^[-+]?0x[a-fA-F0-9]+$/;
  const binRegex = /^0b[01]+$/;
  const octRegex = /^0o[0-7]+$/;
  const numRegex = /^([\-\+])?(0*)([0-9]*(\.[0-9]*)?)$/;

  const consider = {
      hex: true,
      binary: false,
      octal: false,
      leadingZeros: true,
      decimalPoint: "\.",
      eNotation: true,
      //skipLike: /regex/,
      infinity: "original", // "null", "infinity" (Infinity type), "string" ("Infinity" (the string literal))
      unicode: false,
  };

  function toNumber(str, options = {}) {
      options = Object.assign({}, consider, options);
      if (!str || typeof str !== "string") return str;

      let trimmedStr = str.trim();

      if (trimmedStr.length === 0) return str;
      else if (options.skipLike !== undefined && options.skipLike.test(trimmedStr)) return str;
      else if (trimmedStr === "0") return 0;

      if (options.unicode) {
          trimmedStr = anynum(trimmedStr);
          if (trimmedStr === "0") return 0; // re-check after normalization
      }
      if (options.hex && hexRegex.test(trimmedStr)) {
          return parse_int(trimmedStr, 16);
      } else if (options.binary && binRegex.test(trimmedStr)) {
          return parse_int(trimmedStr, 2);
      } else if (options.octal && octRegex.test(trimmedStr)) {
          return parse_int(trimmedStr, 8);
      } else if (!isFinite(trimmedStr)) { //Infinity or not a number
          const num = Number(trimmedStr);
          if (Number.isNaN(num)) return str; //not a number: always the original string
          return handleInfinity(str, num, options); //only +/-Infinity reaches here
      } else if (trimmedStr.includes('e') || trimmedStr.includes('E')) { //eNotation
          return resolveEnotation(str, trimmedStr, options);
      } else {
          //separate negative sign, leading zeros, and rest number
          const match = numRegex.exec(trimmedStr);
          // +00.123 => [ , '+', '00', '.123', ..
          if (match) {
              const sign = match[1] || "";
              const leadingZeros = match[2];
              let numTrimmedByZeros = trimZeros(match[3]); //complete num without leading zeros
              const decimalAdjacentToLeadingZeros = sign ? // 0., -00., 000.
                  trimmedStr[leadingZeros.length + 1] === "."
                  : trimmedStr[leadingZeros.length] === ".";

              //trim ending zeros for floating number
              if (!options.leadingZeros //leading zeros are not allowed
                  && (leadingZeros.length > 1
                      || (leadingZeros.length === 1 && !decimalAdjacentToLeadingZeros))) {
                  // 00, 00.3, +03.24, 03, 03.24
                  return str;
              }
              else {//no leading zeros or leading zeros are allowed
                  const num = Number(trimmedStr);
                  const parsedStr = String(num);

                  if (num === 0) return num;
                  if (parsedStr.search(/[eE]/) !== -1) { //given number is long and parsed to eNotation
                      if (options.eNotation) return num;
                      else return str;
                  } else if (trimmedStr.indexOf(".") !== -1) { //floating number
                      if (parsedStr === "0") return num; //0.0
                      else if (parsedStr === numTrimmedByZeros) return num; //0.456. 0.79000
                      else if (parsedStr === `${sign}${numTrimmedByZeros}`) return num;
                      else return str;
                  }

                  let n = leadingZeros ? numTrimmedByZeros : trimmedStr;
                  if (leadingZeros) {
                      // -009 => -9
                      return (n === parsedStr) || (sign + n === parsedStr) ? num : str
                  } else {
                      // +9
                      return (n === parsedStr) || (n === sign + parsedStr) ? num : str
                  }
              }
          } else { //non-numeric string
              return str;
          }
      }
  }

  const eNotationRegx = /^([-+])?(0*)(\d*(\.\d*)?[eE][-\+]?\d+)$/;
  function resolveEnotation(str, trimmedStr, options) {
      if (!options.eNotation) return str;
      const notation = trimmedStr.match(eNotationRegx);
      if (notation) {
          let sign = notation[1] || "";
          const eChar = notation[3].indexOf("e") === -1 ? "E" : "e";
          const leadingZeros = notation[2];
          const eAdjacentToLeadingZeros = sign ? // 0E.
              trimmedStr[leadingZeros.length + 1] === eChar
              : trimmedStr[leadingZeros.length] === eChar;

          if (leadingZeros.length > 1 && eAdjacentToLeadingZeros) return str;
          else if (leadingZeros.length === 1
              && (notation[3].startsWith(`.${eChar}`) || notation[3][0] === eChar)) {
              return Number(trimmedStr);
          } else if (leadingZeros.length > 0) {
              // Has leading zeros — only accept if leadingZeros option allows it
              if (options.leadingZeros && !eAdjacentToLeadingZeros) {
                  return Number(trimmedStr); // Number() accepts leading zeros; stripping can leave a mantissa-less ".e0"
              } else return str;
          } else {
              // No leading zeros — always valid e-notation, parse it
              return Number(trimmedStr);
          }
      } else {
          return str;
      }
  }

  /**
   * 
   * @param {string} numStr without leading zeros
   * @returns 
   */
  function trimZeros(numStr) {
      if (numStr && numStr.indexOf(".") !== -1) {//float
          //remove ending zeros without the O(n^2) backtracking that /0+$/ hits
          //when the string doesn't end in 0 but has a long internal zero-run
          let end = numStr.length;
          while (end > 0 && numStr.charCodeAt(end - 1) === 48 /* '0' */) end--;
          numStr = numStr.slice(0, end);
          if (numStr === ".") numStr = "0";
          else if (numStr[0] === ".") numStr = "0" + numStr;
          else if (numStr[numStr.length - 1] === ".") numStr = numStr.substring(0, numStr.length - 1);
          return numStr;
      }
      return numStr;
  }

  function parse_int(numStr, base) {
      const str = numStr.trim();
      if (base === 2 || base === 8) numStr = str.substring(2);

      if (parseInt) return parseInt(numStr, base);
      else if (Number.parseInt) return Number.parseInt(numStr, base);
      else if (window && window.parseInt) return window.parseInt(numStr, base);
      else throw new Error("parseInt, Number.parseInt, window.parseInt are not supported");
  }

  /**
   * Handle infinite values based on user option
   * @param {string} str - original input string
   * @param {number} num - parsed number (Infinity or -Infinity)
   * @param {object} options - user options
   * @returns {string|number|null} based on infinity option
   */
  function handleInfinity(str, num, options) {
      const isPositive = num === Infinity;

      switch (options.infinity.toLowerCase()) {
          case "null":
              return null;
          case "infinity":
              return num; // Return Infinity or -Infinity
          case "string":
              return isPositive ? "Infinity" : "-Infinity";
          case "original":
          default:
              return str; // Return original string like "1e1000"
      }
  }

  function getIgnoreAttributesFn(ignoreAttributes) {
      if (typeof ignoreAttributes === 'function') {
          return ignoreAttributes
      }
      if (Array.isArray(ignoreAttributes)) {
          return (attrName) => {
              for (const pattern of ignoreAttributes) {
                  if (typeof pattern === 'string' && attrName === pattern) {
                      return true
                  }
                  if (pattern instanceof RegExp && pattern.test(attrName)) {
                      return true
                  }
              }
          }
      }
      return () => false
  }

  /**
   * Expression - Parses and stores a tag pattern expression
   * 
   * Patterns are parsed once and stored in an optimized structure for fast matching.
   * 
   * @example
   * const expr = new Expression("root.users.user");
   * const expr2 = new Expression("..user[id]:first");
   * const expr3 = new Expression("root/users/user", { separator: '/' });
   */
  class Expression {
    /**
     * Create a new Expression
     * @param {string} pattern - Pattern string (e.g., "root.users.user", "..user[id]")
     * @param {Object} options - Configuration options
     * @param {string} options.separator - Path separator (default: '.')
     */
    constructor(pattern, options = {}, data) {
      this.pattern = pattern;
      this.separator = options.separator || '.';
      this.segments = this._parse(pattern);
      this.data = data;
      // Cache expensive checks for performance (O(1) instead of O(n))
      this._hasDeepWildcard = this.segments.some(seg => seg.type === 'deep-wildcard');
      this._hasAttributeCondition = this.segments.some(seg => seg.attrName !== undefined);
      this._hasPositionSelector = this.segments.some(seg => seg.position !== undefined);
    }

    /**
     * Parse pattern string into segments
     * @private
     * @param {string} pattern - Pattern to parse
     * @returns {Array} Array of segment objects
     */
    _parse(pattern) {
      const segments = [];

      // Split by separator but handle ".." specially
      let i = 0;
      let currentPart = '';

      while (i < pattern.length) {
        if (pattern[i] === this.separator) {
          // Check if next char is also separator (deep wildcard)
          if (i + 1 < pattern.length && pattern[i + 1] === this.separator) {
            // Flush current part if any
            if (currentPart.trim()) {
              segments.push(this._parseSegment(currentPart.trim()));
              currentPart = '';
            }
            // Add deep wildcard
            segments.push({ type: 'deep-wildcard' });
            i += 2; // Skip both separators
          } else {
            // Regular separator
            if (currentPart.trim()) {
              segments.push(this._parseSegment(currentPart.trim()));
            }
            currentPart = '';
            i++;
          }
        } else {
          currentPart += pattern[i];
          i++;
        }
      }

      // Flush remaining part
      if (currentPart.trim()) {
        segments.push(this._parseSegment(currentPart.trim()));
      }

      return segments;
    }

    /**
     * Parse a single segment
     * @private
     * @param {string} part - Segment string (e.g., "user", "ns::user", "user[id]", "ns::user:first")
     * @returns {Object} Segment object
     */
    _parseSegment(part) {
      const segment = { type: 'tag' };

      // NEW NAMESPACE SYNTAX (v2.0):
      // ============================
      // Namespace uses DOUBLE colon (::)
      // Position uses SINGLE colon (:)
      // 
      // Examples:
      //   "user"              → tag
      //   "user:first"        → tag + position
      //   "user[id]"          → tag + attribute
      //   "user[id]:first"    → tag + attribute + position
      //   "ns::user"          → namespace + tag
      //   "ns::user:first"    → namespace + tag + position
      //   "ns::user[id]"      → namespace + tag + attribute
      //   "ns::user[id]:first" → namespace + tag + attribute + position
      //   "ns::first"         → namespace + tag named "first" (NO ambiguity!)
      //
      // This eliminates all ambiguity:
      //   :: = namespace separator
      //   :  = position selector
      //   [] = attributes

      // Step 1: Extract brackets [attr] or [attr=value]
      let bracketContent = null;
      let withoutBrackets = part;

      const bracketMatch = part.match(/^([^\[]+)(\[[^\]]*\])(.*)$/);
      if (bracketMatch) {
        withoutBrackets = bracketMatch[1] + bracketMatch[3];
        if (bracketMatch[2]) {
          const content = bracketMatch[2].slice(1, -1);
          if (content) {
            bracketContent = content;
          }
        }
      }

      // Step 2: Check for namespace (double colon ::)
      let namespace = undefined;
      let tagAndPosition = withoutBrackets;

      if (withoutBrackets.includes('::')) {
        const nsIndex = withoutBrackets.indexOf('::');
        namespace = withoutBrackets.substring(0, nsIndex).trim();
        tagAndPosition = withoutBrackets.substring(nsIndex + 2).trim(); // Skip ::

        if (!namespace) {
          throw new Error(`Invalid namespace in pattern: ${part}`);
        }
      }

      // Step 3: Parse tag and position (single colon :)
      let tag = undefined;
      let positionMatch = null;

      if (tagAndPosition.includes(':')) {
        const colonIndex = tagAndPosition.lastIndexOf(':'); // Use last colon for position
        const tagPart = tagAndPosition.substring(0, colonIndex).trim();
        const posPart = tagAndPosition.substring(colonIndex + 1).trim();

        // Verify position is a valid keyword
        const isPositionKeyword = ['first', 'last', 'odd', 'even'].includes(posPart) ||
          /^nth\(\d+\)$/.test(posPart);

        if (isPositionKeyword) {
          tag = tagPart;
          positionMatch = posPart;
        } else {
          // Not a valid position keyword, treat whole thing as tag
          tag = tagAndPosition;
        }
      } else {
        tag = tagAndPosition;
      }

      if (!tag) {
        throw new Error(`Invalid segment pattern: ${part}`);
      }

      segment.tag = tag;
      if (namespace) {
        segment.namespace = namespace;
      }

      // Step 4: Parse attributes
      if (bracketContent) {
        if (bracketContent.includes('=')) {
          const eqIndex = bracketContent.indexOf('=');
          segment.attrName = bracketContent.substring(0, eqIndex).trim();
          segment.attrValue = bracketContent.substring(eqIndex + 1).trim();
        } else {
          segment.attrName = bracketContent.trim();
        }
      }

      // Step 5: Parse position selector
      if (positionMatch) {
        const nthMatch = positionMatch.match(/^nth\((\d+)\)$/);
        if (nthMatch) {
          segment.position = 'nth';
          segment.positionValue = parseInt(nthMatch[1], 10);
        } else {
          segment.position = positionMatch;
        }
      }

      return segment;
    }

    /**
     * Get the number of segments
     * @returns {number}
     */
    get length() {
      return this.segments.length;
    }

    /**
     * Check if expression contains deep wildcard
     * @returns {boolean}
     */
    hasDeepWildcard() {
      return this._hasDeepWildcard;
    }

    /**
     * Check if expression has attribute conditions
     * @returns {boolean}
     */
    hasAttributeCondition() {
      return this._hasAttributeCondition;
    }

    /**
     * Check if expression has position selectors
     * @returns {boolean}
     */
    hasPositionSelector() {
      return this._hasPositionSelector;
    }

    /**
     * Get string representation
     * @returns {string}
     */
    toString() {
      return this.pattern;
    }
  }

  /**
   * ExpressionSet - An indexed collection of Expressions for efficient bulk matching
   *
   * Instead of iterating all expressions on every tag, ExpressionSet pre-indexes
   * them at insertion time by depth and terminal tag name. At match time, only
   * the relevant bucket is evaluated — typically reducing checks from O(E) to O(1)
   * lookup plus O(small bucket) matches.
   *
   * Three buckets are maintained:
   *  - `_byDepthAndTag`  — exact depth + exact tag name  (tightest, used first)
   *  - `_wildcardByDepth` — exact depth + wildcard tag `*` (depth-matched only)
   *  - `_deepWildcards`  — expressions containing `..`  (cannot be depth-indexed)
   *
   * @example
   * import { Expression, ExpressionSet } from 'fast-xml-tagger';
   *
   * // Build once at config time
   * const stopNodes = new ExpressionSet();
   * stopNodes.add(new Expression('root.users.user'));
   * stopNodes.add(new Expression('root.config.setting'));
   * stopNodes.add(new Expression('..script'));
   *
   * // Query on every tag — hot path
   * if (stopNodes.matchesAny(matcher)) { ... }
   */
  class ExpressionSet {
    constructor() {
      /** @type {Map<string, import('./Expression.js').default[]>} depth:tag → expressions */
      this._byDepthAndTag = new Map();

      /** @type {Map<number, import('./Expression.js').default[]>} depth → wildcard-tag expressions */
      this._wildcardByDepth = new Map();

      /** @type {import('./Expression.js').default[]} expressions containing deep wildcard (..) */
      this._deepWildcards = [];

      /** @type {Map<string, import('./Expression.js').default[]>} terminalTag → deep wildcard expressions */
      this._deepByTerminalTag = new Map();

      /** @type {Set<string>} pattern strings already added — used for deduplication */
      this._patterns = new Set();

      /** @type {boolean} whether the set is sealed against further additions */
      this._sealed = false;
    }

    /**
     * Add an Expression to the set.
     * Duplicate patterns (same pattern string) are silently ignored.
     *
     * @param {import('./Expression.js').default} expression - A pre-constructed Expression instance
     * @returns {this} for chaining
     * @throws {TypeError} if called after seal()
     *
     * @example
     * set.add(new Expression('root.users.user'));
     * set.add(new Expression('..script'));
     */
    add(expression) {
      if (this._sealed) {
        throw new TypeError(
          'ExpressionSet is sealed. Create a new ExpressionSet to add more expressions.'
        );
      }

      // Deduplicate by pattern string
      if (this._patterns.has(expression.pattern)) return this;
      this._patterns.add(expression.pattern);

      if (expression.hasDeepWildcard()) {
        const lastSeg = expression.segments[expression.segments.length - 1];
        if (lastSeg && lastSeg.type !== 'deep-wildcard' && lastSeg.tag !== '*') {
          const tag = lastSeg.tag;
          if (!this._deepByTerminalTag.has(tag)) this._deepByTerminalTag.set(tag, []);
          this._deepByTerminalTag.get(tag).push(expression);
        } else {
          this._deepWildcards.push(expression);
        }
        return this;
      }

      const depth = expression.length;
      const lastSeg = expression.segments[expression.segments.length - 1];
      const tag = lastSeg?.tag;

      if (!tag || tag === '*') {
        // Can index by depth but not by tag
        if (!this._wildcardByDepth.has(depth)) this._wildcardByDepth.set(depth, []);
        this._wildcardByDepth.get(depth).push(expression);
      } else {
        // Tightest bucket: depth + tag
        const key = `${depth}:${tag}`;
        if (!this._byDepthAndTag.has(key)) this._byDepthAndTag.set(key, []);
        this._byDepthAndTag.get(key).push(expression);
      }

      return this;
    }

    /**
     * Add multiple expressions at once.
     *
     * @param {import('./Expression.js').default[]} expressions - Array of Expression instances
     * @returns {this} for chaining
     *
     * @example
     * set.addAll([
     *   new Expression('root.users.user'),
     *   new Expression('root.config.setting'),
     * ]);
     */
    addAll(expressions) {
      for (const expr of expressions) this.add(expr);
      return this;
    }

    /**
     * Check whether a pattern string is already present in the set.
     *
     * @param {import('./Expression.js').default} expression
     * @returns {boolean}
     */
    has(expression) {
      return this._patterns.has(expression.pattern);
    }

    /**
     * Number of expressions in the set.
     * @type {number}
     */
    get size() {
      return this._patterns.size;
    }

    /**
     * Seal the set against further modifications.
     * Useful to prevent accidental mutations after config is built.
     * Calling add() or addAll() on a sealed set throws a TypeError.
     *
     * @returns {this}
     */
    seal() {
      this._sealed = true;
      return this;
    }

    /**
     * Whether the set has been sealed.
     * @type {boolean}
     */
    get isSealed() {
      return this._sealed;
    }

    /**
     * Test whether the matcher's current path matches any expression in the set.
     *
     * Evaluation order (cheapest → most expensive):
     *  1. Exact depth + tag bucket  — O(1) lookup, typically 0–2 expressions
     *  2. Depth-only wildcard bucket — O(1) lookup, rare
     *  3. Deep-wildcard list         — always checked, but usually small
     *
     * @param {import('./Matcher.js').default} matcher - Matcher instance (or readOnly view)
     * @returns {boolean} true if any expression matches the current path
     *
     * @example
     * if (stopNodes.matchesAny(matcher)) {
     *   // handle stop node
     * }
     */
    matchesAny(matcher) {
      return this.findMatch(matcher) !== null;
    }
    /**
   * Find and return the first Expression that matches the matcher's current path.
   *
   * Uses the same evaluation order as matchesAny (cheapest → most expensive):
   *  1. Exact depth + tag bucket
   *  2. Depth-only wildcard bucket
   *  3. Deep-wildcard list
   *
   * @param {import('./Matcher.js').default} matcher - Matcher instance (or readOnly view)
   * @returns {import('./Expression.js').default | null} the first matching Expression, or null
   *
   * @example
   * const expr = stopNodes.findMatch(matcher);
   * if (expr) {
   *   // access expr.config, expr.pattern, etc.
   * }
   */
    findMatch(matcher) {
      const depth = matcher.getDepth();
      const tag = matcher.getCurrentTag();

      // 1. Tightest bucket — most expressions live here
      const exactKey = `${depth}:${tag}`;
      const exactBucket = this._byDepthAndTag.get(exactKey);
      if (exactBucket) {
        for (let i = 0; i < exactBucket.length; i++) {
          if (matcher.matches(exactBucket[i])) return exactBucket[i];
        }
      }

      // 2. Depth-matched wildcard-tag expressions
      const wildcardBucket = this._wildcardByDepth.get(depth);
      if (wildcardBucket) {
        for (let i = 0; i < wildcardBucket.length; i++) {
          if (matcher.matches(wildcardBucket[i])) return wildcardBucket[i];
        }
      }

      // 3. Deep wildcards — indexed by terminal tag, then unindexed fallback
      const deepBucket = this._deepByTerminalTag.get(tag);
      if (deepBucket) {
        for (let i = 0; i < deepBucket.length; i++) {
          if (matcher.matches(deepBucket[i])) return deepBucket[i];
        }
      }
      for (let i = 0; i < this._deepWildcards.length; i++) {
        if (matcher.matches(this._deepWildcards[i])) return this._deepWildcards[i];
      }

      return null;
    }
  }

  /**
   * MatcherView - A lightweight read-only view over a Matcher's internal state.
   *
   * Created once by Matcher and reused across all callbacks. Holds a direct
   * reference to the parent Matcher so it always reflects current parser state
   * with zero copying or freezing overhead.
   *
   * Users receive this via {@link Matcher#readOnly} or directly from parser
   * callbacks. It exposes all query and matching methods but has no mutation
   * methods — misuse is caught at the TypeScript level rather than at runtime.
   *
   * @example
   * const matcher = new Matcher();
   * const view = matcher.readOnly();
   *
   * matcher.push("root", {});
   * view.getCurrentTag(); // "root"
   * view.getDepth();      // 1
   */
  class MatcherView {
    /**
     * @param {Matcher} matcher - The parent Matcher instance to read from.
     */
    constructor(matcher) {
      this._matcher = matcher;
    }

    /**
     * Get the path separator used by the parent matcher.
     * @returns {string}
     */
    get separator() {
      return this._matcher.separator;
    }

    /**
     * Get current tag name.
     * @returns {string|undefined}
     */
    getCurrentTag() {
      const path = this._matcher.path;
      return path.length > 0 ? path[path.length - 1].tag : undefined;
    }

    /**
     * Get current namespace.
     * @returns {string|undefined}
     */
    getCurrentNamespace() {
      const path = this._matcher.path;
      return path.length > 0 ? path[path.length - 1].namespace : undefined;
    }

    /**
     * Get current node's attribute value.
     * @param {string} attrName
     * @returns {*}
     */
    getAttrValue(attrName) {
      const path = this._matcher.path;
      if (path.length === 0) return undefined;
      return path[path.length - 1].values?.[attrName];
    }

    /**
     * Check if current node has an attribute.
     * @param {string} attrName
     * @returns {boolean}
     */
    hasAttr(attrName) {
      const path = this._matcher.path;
      if (path.length === 0) return false;
      const current = path[path.length - 1];
      return current.values !== undefined && attrName in current.values;
    }

    /**
     * Get the value of a "kept" attribute from the nearest ancestor (or
     * current node) that declared it via `push(tag, attrs, ns, { keep: [...] })`.
     * @param {string} attrName
     * @returns {*}
     */
    getAnyParentAttr(attrName) {
      return this._matcher.getAnyParentAttr(attrName);
    }

    /**
     * Check whether any ancestor (or the current node) kept the given
     * attribute via `push(tag, attrs, ns, { keep: [...] })`.
     * @param {string} attrName
     * @returns {boolean}
     */
    hasAnyParentAttr(attrName) {
      return this._matcher.hasAnyParentAttr(attrName);
    }

    /**
     * Get current node's sibling position (child index in parent).
     * @returns {number}
     */
    getPosition() {
      const path = this._matcher.path;
      if (path.length === 0) return -1;
      return path[path.length - 1].position ?? 0;
    }

    /**
     * Get current node's repeat counter (occurrence count of this tag name).
     * @returns {number}
     */
    getCounter() {
      const path = this._matcher.path;
      if (path.length === 0) return -1;
      return path[path.length - 1].counter ?? 0;
    }

    /**
     * Get current node's sibling index (alias for getPosition).
     * @returns {number}
     * @deprecated Use getPosition() or getCounter() instead
     */
    getIndex() {
      return this.getPosition();
    }

    /**
     * Get current path depth.
     * @returns {number}
     */
    getDepth() {
      return this._matcher.path.length;
    }

    /**
     * Get path as string.
     * @param {string} [separator] - Optional separator (uses default if not provided)
     * @param {boolean} [includeNamespace=true]
     * @returns {string}
     */
    toString(separator, includeNamespace = true) {
      return this._matcher.toString(separator, includeNamespace);
    }

    /**
     * Get path as array of tag names.
     * @returns {string[]}
     */
    toArray() {
      return this._matcher.path.map(n => n.tag);
    }

    /**
     * Match current path against an Expression.
     * @param {Expression} expression
     * @returns {boolean}
     */
    matches(expression) {
      return this._matcher.matches(expression);
    }

    /**
     * Match any expression in the given set against the current path.
     * @param {ExpressionSet} exprSet
     * @returns {boolean}
     */
    matchesAny(exprSet) {
      return exprSet.matchesAny(this._matcher);
    }
  }

  /**
   * Matcher - Tracks current path in XML/JSON tree and matches against Expressions.
   *
   * The matcher maintains a stack of nodes representing the current path from root to
   * current tag. It only stores attribute values for the current (top) node to minimize
   * memory usage. Sibling tracking is used to auto-calculate position and counter.
   *
   * Use {@link Matcher#readOnly} to obtain a {@link MatcherView} safe to pass to
   * user callbacks — it always reflects current state with no Proxy overhead.
   *
   * @example
   * const matcher = new Matcher();
   * matcher.push("root", {});
   * matcher.push("users", {});
   * matcher.push("user", { id: "123", type: "admin" });
   *
   * const expr = new Expression("root.users.user");
   * matcher.matches(expr); // true
   */
  class Matcher {
    /**
     * Create a new Matcher.
     * @param {Object} [options={}]
     * @param {string} [options.separator='.'] - Default path separator
     */
    constructor(options = {}) {
      this.separator = options.separator || '.';
      this.path = [];
      this.siblingStacks = [];
      // Each path node: { tag, values, position, counter, namespace? }
      // values only present for current (last) node
      // Each siblingStacks entry: Map<tagName, count> tracking occurrences at each level
      this._pathStringCache = null;
      this._view = new MatcherView(this);

      // Kept-attribute stack: only populated when push() is called with options.keep.
      this._keptAttrs = [];
    }

    /**
     * Push a new tag onto the path.
     * @param {string} tagName
     * @param {Object|null} [attrValues=null]
     * @param {string|null} [namespace=null]
     * @param {Object|null} [options=null]
     * @param {string[]} [options.keep] - Names of attributes (from attrValues)
     */
    push(tagName, attrValues = null, namespace = null, options = null) {
      this._pathStringCache = null;

      // Remove values from previous current node (now becoming ancestor)
      if (this.path.length > 0) {
        this.path[this.path.length - 1].values = undefined;
      }

      // Get or create sibling tracking for current level
      const currentLevel = this.path.length;
      let level = this.siblingStacks[currentLevel];
      if (!level) {
        // `counts` tells same-name siblings apart (the "counter" — nth <item>
        // among other <item>s). `total` is every child seen at this level so
        // far, kept as a running number instead of re-added from `counts` on
        // every push — a parent with many differently-named children would
        // otherwise cost more per child the more distinct names it has.
        level = { counts: new Map(), total: 0 };
        this.siblingStacks[currentLevel] = level;
      }

      // Create a unique key for sibling tracking that includes namespace
      const siblingKey = namespace ? `${namespace}:${tagName}` : tagName;

      // Calculate counter (how many times this tag appeared at this level)
      const counter = level.counts.get(siblingKey) || 0;

      // Position = total children at this level seen before this one.
      const position = level.total;

      // Update sibling count for this tag, and the level's running total.
      level.counts.set(siblingKey, counter + 1);
      level.total++;

      // Create new node
      const node = {
        tag: tagName,
        position: position,
        counter: counter
      };

      if (namespace !== null && namespace !== undefined) {
        node.namespace = namespace;
      }

      if (attrValues !== null && attrValues !== undefined) {
        node.values = attrValues;
      }

      this.path.push(node);

      // Depth of the node we just pushed (1-based, matches this.path.length)
      const depth = this.path.length;

      // Copy only the requested attributes into the kept-attrs stack. This is
      // the one part of push() whose cost scales with input (O(keep.length))
      // rather than being O(1) — by design, since the caller is explicitly
      // opting in for specific attribute names. No options/keep => zero added
      // cost beyond the two property reads below.
      const keep = options !== null ? options.keep : null;
      if (keep !== null && keep !== undefined && keep.length > 0 && attrValues) {
        for (let i = 0; i < keep.length; i++) {
          const name = keep[i];
          if (attrValues[name] !== undefined) {
            this._keptAttrs.push({ depth, name, value: attrValues[name] });
          }
        }
      }
    }

    /**
     * Pop the last tag from the path.
     * @returns {Object|undefined} The popped node
     */
    pop() {
      if (this.path.length === 0) return undefined;
      this._pathStringCache = null;

      const node = this.path.pop();

      if (this.siblingStacks.length > this.path.length + 1) {
        this.siblingStacks.length = this.path.length + 1;
      }

      // Drop any kept attributes that belonged to the popped node (or deeper).
      // _keptAttrs is depth-ordered (push only ever appends increasing depths),
      // so this is a backward scan that stops at the first surviving entry —
      // typically O(1) since kept attrs are rare by design.
      const poppedDepth = this.path.length + 1;
      while (
        this._keptAttrs.length > 0 &&
        this._keptAttrs[this._keptAttrs.length - 1].depth >= poppedDepth
      ) {
        this._keptAttrs.pop();
      }

      return node;
    }

    /**
     * Update current node's attribute values.
     * Useful when attributes are parsed after push.
     * @param {Object} attrValues
     */
    updateCurrent(attrValues) {
      if (this.path.length > 0) {
        const current = this.path[this.path.length - 1];
        if (attrValues !== null && attrValues !== undefined) {
          current.values = attrValues;
        }
      }
    }

    /**
     * Get current tag name.
     * @returns {string|undefined}
     */
    getCurrentTag() {
      return this.path.length > 0 ? this.path[this.path.length - 1].tag : undefined;
    }

    /**
     * Get current namespace.
     * @returns {string|undefined}
     */
    getCurrentNamespace() {
      return this.path.length > 0 ? this.path[this.path.length - 1].namespace : undefined;
    }

    /**
     * Get current node's attribute value.
     * @param {string} attrName
     * @returns {*}
     */
    getAttrValue(attrName) {
      if (this.path.length === 0) return undefined;
      return this.path[this.path.length - 1].values?.[attrName];
    }

    /**
     * Check if current node has an attribute.
     * @param {string} attrName
     * @returns {boolean}
     */
    hasAttr(attrName) {
      if (this.path.length === 0) return false;
      const current = this.path[this.path.length - 1];
      return current.values !== undefined && attrName in current.values;
    }

    /**
     * Get the value of a "kept" attribute from the nearest ancestor (or
     * current node) that declared it via `push(tag, attrs, ns, { keep: [...] })`.
     * Unlike getAttrValue(), this works regardless of how deep the path has
     * gone since the attribute was pushed — but only for attribute names that
     * were explicitly marked with `keep` at push time. Cost is proportional to
     * the number of currently-kept attributes (typically 0-3), not path depth.
     * @param {string} attrName
     * @returns {*} the value, or undefined if no ancestor kept this attribute
     */
    getAnyParentAttr(attrName) {
      const kept = this._keptAttrs;
      for (let i = kept.length - 1; i >= 0; i--) {
        if (kept[i].name === attrName) return kept[i].value;
      }
      return undefined;
    }

    /**
     * Check whether any ancestor (or the current node) kept the given
     * attribute via `push(tag, attrs, ns, { keep: [...] })`.
     * @param {string} attrName
     * @returns {boolean}
     */
    hasAnyParentAttr(attrName) {
      const kept = this._keptAttrs;
      for (let i = kept.length - 1; i >= 0; i--) {
        if (kept[i].name === attrName) return true;
      }
      return false;
    }

    /**
     * Get current node's sibling position (child index in parent).
     * @returns {number}
     */
    getPosition() {
      if (this.path.length === 0) return -1;
      return this.path[this.path.length - 1].position ?? 0;
    }

    /**
     * Get current node's repeat counter (occurrence count of this tag name).
     * @returns {number}
     */
    getCounter() {
      if (this.path.length === 0) return -1;
      return this.path[this.path.length - 1].counter ?? 0;
    }

    /**
     * Get current node's sibling index (alias for getPosition).
     * @returns {number}
     * @deprecated Use getPosition() or getCounter() instead
     */
    getIndex() {
      return this.getPosition();
    }

    /**
     * Get current path depth.
     * @returns {number}
     */
    getDepth() {
      return this.path.length;
    }

    /**
     * Get path as string.
     * @param {string} [separator] - Optional separator (uses default if not provided)
     * @param {boolean} [includeNamespace=true]
     * @returns {string}
     */
    toString(separator, includeNamespace = true) {
      const sep = separator || this.separator;
      const isDefault = (sep === this.separator && includeNamespace === true);

      if (isDefault) {
        if (this._pathStringCache !== null) {
          return this._pathStringCache;
        }
        const result = this.path.map(n =>
          (n.namespace) ? `${n.namespace}:${n.tag}` : n.tag
        ).join(sep);
        this._pathStringCache = result;
        return result;
      }

      return this.path.map(n =>
        (includeNamespace && n.namespace) ? `${n.namespace}:${n.tag}` : n.tag
      ).join(sep);
    }

    /**
     * Get path as array of tag names.
     * @returns {string[]}
     */
    toArray() {
      return this.path.map(n => n.tag);
    }

    /**
     * Reset the path to empty.
     */
    reset() {
      this._pathStringCache = null;
      this.path = [];
      this.siblingStacks = [];
      this._keptAttrs = [];
    }

    /**
     * Match current path against an Expression.
     * @param {Expression} expression
     * @returns {boolean}
     */
    matches(expression) {
      const segments = expression.segments;

      if (segments.length === 0) {
        return false;
      }

      if (expression.hasDeepWildcard()) {
        return this._matchWithDeepWildcard(segments);
      }

      return this._matchSimple(segments);
    }

    /**
     * @private
     */
    _matchSimple(segments) {
      if (this.path.length !== segments.length) {
        return false;
      }

      for (let i = 0; i < segments.length; i++) {
        if (!this._matchSegment(segments[i], this.path[i], i === this.path.length - 1)) {
          return false;
        }
      }

      return true;
    }

    /**
     * @private
     */
    _matchWithDeepWildcard(segments) {
      let pathIdx = this.path.length - 1;
      let segIdx = segments.length - 1;

      while (segIdx >= 0 && pathIdx >= 0) {
        const segment = segments[segIdx];

        if (segment.type === 'deep-wildcard') {
          segIdx--;

          if (segIdx < 0) {
            return true;
          }

          const nextSeg = segments[segIdx];
          let found = false;

          for (let i = pathIdx; i >= 0; i--) {
            if (this._matchSegment(nextSeg, this.path[i], i === this.path.length - 1)) {
              pathIdx = i - 1;
              segIdx--;
              found = true;
              break;
            }
          }

          if (!found) {
            return false;
          }
        } else {
          if (!this._matchSegment(segment, this.path[pathIdx], pathIdx === this.path.length - 1)) {
            return false;
          }
          pathIdx--;
          segIdx--;
        }
      }

      return segIdx < 0;
    }

    /**
     * @private
     */
    _matchSegment(segment, node, isCurrentNode) {
      if (segment.tag !== '*' && segment.tag !== node.tag) {
        return false;
      }

      if (segment.namespace !== undefined) {
        if (segment.namespace !== '*' && segment.namespace !== node.namespace) {
          return false;
        }
      }

      if (segment.attrName !== undefined) {
        if (!isCurrentNode) {
          return false;
        }

        if (!node.values || !(segment.attrName in node.values)) {
          return false;
        }

        if (segment.attrValue !== undefined) {
          if (String(node.values[segment.attrName]) !== String(segment.attrValue)) {
            return false;
          }
        }
      }

      if (segment.position !== undefined) {
        if (!isCurrentNode) {
          return false;
        }

        const counter = node.counter ?? 0;

        if (segment.position === 'first' && counter !== 0) {
          return false;
        } else if (segment.position === 'odd' && counter % 2 !== 1) {
          return false;
        } else if (segment.position === 'even' && counter % 2 !== 0) {
          return false;
        } else if (segment.position === 'nth' && counter !== segment.positionValue) {
          return false;
        }
      }

      return true;
    }

    /**
     * Match any expression in the given set against the current path.
     * @param {ExpressionSet} exprSet
     * @returns {boolean}
     */
    matchesAny(exprSet) {
      return exprSet.matchesAny(this);
    }

    /**
     * Create a snapshot of current state.
     * @returns {Object}
     */
    snapshot() {
      return {
        path: this.path.map(node => ({ ...node })),
        siblingStacks: this.siblingStacks.map(level => level ? { counts: new Map(level.counts), total: level.total } : level),
        keptAttrs: this._keptAttrs.map(entry => ({ ...entry }))
      };
    }

    /**
     * Restore state from snapshot.
     * @param {Object} snapshot
     */
    restore(snapshot) {
      this._pathStringCache = null;
      this.path = snapshot.path.map(node => ({ ...node }));
      this.siblingStacks = snapshot.siblingStacks.map(level => level ? { counts: new Map(level.counts), total: level.total } : level);
      this._keptAttrs = (snapshot.keptAttrs || []).map(entry => ({ ...entry }));
    }

    /**
     * Return the read-only {@link MatcherView} for this matcher.
     *
     * The same instance is returned on every call — no allocation occurs.
     * It always reflects the current parser state and is safe to pass to
     * user callbacks without risk of accidental mutation.
     *
     * @returns {MatcherView}
     *
     * @example
     * const view = matcher.readOnly();
     * // pass view to callbacks — it stays in sync automatically
     * view.matches(expr);       // ✓
     * view.getCurrentTag();     // ✓
     * // view.push(...)         // ✗ method does not exist — caught by TypeScript
     */
    readOnly() {
      return this._view;
    }
  }

  /**
   * HTML context patterns.
   *
   * Detects XSS vectors that are dangerous when a string ends up rendered as HTML.
   * All patterns use bounded quantifiers to ensure linear-time matching (ReDoS-safe).
   *
   * Each entry is { pattern: RegExp, id: string, description: string }
   * so callers can inspect which rule fired if they need to.
   */

  const HTML_PATTERNS = [
    {
      id: 'html-script-open',
      description: '<script opening tag',
      pattern: /<script[\s>/]/i,
    },
    {
      id: 'html-script-close',
      description: '</script closing tag',
      pattern: /<\/script[\s>]/i,
    },
    {
      id: 'html-javascript-protocol',
      description: 'javascript: URI scheme (with optional whitespace/encoding)',
      // Handles j&#x61;vascript:, j\u0061vascript:, and whitespace variants
      pattern: /j[\t\n\r ]*a[\t\n\r ]*v[\t\n\r ]*a[\t\n\r ]*s[\t\n\r ]*c[\t\n\r ]*r[\t\n\r ]*i[\t\n\r ]*p[\t\n\r ]*t[\t\n\r ]*:/i,
    },
    {
      id: 'html-vbscript-protocol',
      description: 'vbscript: URI scheme',
      pattern: /vbscript[\t\n\r ]*:/i,
    },
    {
      id: 'html-data-html',
      description: 'data:text/html URI — can execute scripts in browsers',
      pattern: /data[\t\n\r ]*:[\t\n\r ]*text\/html/i,
    },
    {
      id: 'html-data-xhtml',
      description: 'data:application/xhtml+xml URI',
      pattern: /data[\t\n\r ]*:[\t\n\r ]*application\/xhtml/i,
    },
    {
      id: 'html-data-svg',
      description: 'data:image/svg+xml URI — can execute scripts',
      pattern: /data[\t\n\r ]*:[\t\n\r ]*image\/svg\+xml/i,
    },
    {
      id: 'html-inline-event-handler',
      description: 'Inline event handler attributes: onclick=, onerror=, onload=, etc.',
      // \bon ensures we match a word boundary so "phonetic=" is not caught
      pattern: /\bon\w{1,30}\s*=/i,
    },
    {
      id: 'html-entity-obfuscated-script',
      description: 'HTML-entity-encoded <script (e.g. &#x3C;script or &lt;script)',
      // Entities include optional trailing semicolon: &#x3C; or &#x3C (both valid in HTML5)
      pattern: /(?:&#x0*3[Cc];?|&#0*60;?|&lt;)\s*script/i,
    },
    {
      id: 'html-entity-obfuscated-javascript',
      description: 'HTML-entity-encoded javascript: (partial — catches common &#106; or &#x6a; for "j")',
      pattern: /(?:&#x0*6[Aa];?|&#0*106;?)\s*(?:&#x0*61;?|a)[\s\S]{0,80}script\s*:/i,
    },
    {
      id: 'html-style-expression',
      description: 'CSS expression() — IE-era code execution in style attributes',
      pattern: /style[\s\S]{0,20}expression\s*\(/i,
    },
    {
      id: 'html-object-embed',
      description: '<object or <embed tags that can load active content',
      pattern: /<(?:object|embed)[\s>/]/i,
    },
    {
      id: 'html-base-tag',
      description: '<base href= — can hijack all relative URLs on a page',
      pattern: /<base[\s>]/i,
    },
    {
      id: 'html-meta-refresh',
      description: '<meta http-equiv="refresh" — can redirect users',
      pattern: /<meta[\s\S]{0,40}http-equiv[\s\S]{0,20}refresh/i,
    },
    {
      id: 'html-srcdoc',
      description: 'srcdoc= attribute on iframes — embeds HTML that can run scripts',
      pattern: /srcdoc\s*=/i,
    },
    {
      id: 'html-iframe',
      description: '<iframe tag',
      pattern: /<iframe[\s>/]/i,
    },
    {
      id: 'html-form',
      description: '<form tag — can be used for phishing / credential harvesting injection',
      pattern: /<form[\s>/]/i,
    },
  ];

  /**
   * XML context patterns.
   *
   * Detects injection vectors that are specifically dangerous when a string
   * is inserted into an XML document (not HTML rendering context).
   *
   * Key distinction from HTML: these patterns target parser-level attacks —
   * things that can confuse or subvert an XML parser, trigger external entity
   * resolution, or inject DTD content. HTML rendering concerns (XSS) belong
   * in the HTML context.
   */

  const XML_PATTERNS = [
    {
      id: 'xml-cdata-injection',
      description: 'CDATA section injection: <![CDATA[ breaks out of text node context',
      pattern: /<!\[CDATA\[/i,
    },
    {
      id: 'xml-cdata-close',
      description: 'CDATA close sequence: ]]> can terminate an enclosing CDATA section',
      pattern: /\]\]>/,
    },
    {
      id: 'xml-processing-instruction',
      description: 'XML processing instruction: <?xml-stylesheet or <?php etc.',
      pattern: /<\?(?:xml[\- ]|php|asp)/i,
    },
    {
      id: 'xml-doctype-injection',
      description: 'DOCTYPE declaration embedded in content — can define entities',
      // Match <!DOCTYPE followed by end-of-string, whitespace, or [ (internal subset)
      pattern: /<!DOCTYPE(?:[\s[]|$)/i,
    },
    {
      id: 'xml-entity-system',
      description: 'SYSTEM keyword — used in external entity declarations (XXE)',
      pattern: /\bSYSTEM\s+["']/i,
    },
    {
      id: 'xml-entity-public',
      description: 'PUBLIC keyword — used in external entity declarations (XXE)',
      pattern: /\bPUBLIC\s+["']/i,
    },
    {
      id: 'xml-entity-declaration',
      description: '<!ENTITY declaration — defines entities, potential XXE or entity expansion',
      pattern: /<!ENTITY[\s%]/i,
    },
    {
      id: 'xml-billion-laughs',
      description: 'Entity reference chaining / billion laughs: repeated &eX; style references',
      // Heuristic: 3+ consecutive entity refs suggests expansion attack
      pattern: /(?:&\w{1,20};){3,}/,
    },
    {
      id: 'xml-namespace-confusion',
      description: 'xmlns: attribute injection — can redefine namespaces to confuse parsers',
      // pattern: /\bxmlns\s*(?::\w{1,40})?\s*=/i,
      pattern: /\bxmlns(?::\w{1,40})?\s*=/i,
    },
    {
      id: 'xml-comment-injection',
      description: '<!-- comment injection — can hide content from some parsers',
      pattern: /<!--/,
    },
    {
      id: 'xml-comment-close',
      description: '--> closes an enclosing XML comment',
      pattern: /-->/,
    },
    {
      id: 'xml-pi-close',
      description: '?> closes an enclosing processing instruction',
      pattern: /\?>/,
    },
  ];

  /**
   * SVG context patterns.
   *
   * SVG is XML-based but renders in browsers, giving it a unique attack surface
   * that combines XML parser behaviour with browser rendering and JavaScript execution.
   *
   * Many of these vectors bypass HTML sanitizers that don't understand SVG semantics
   * (DOMPurify has documented bypass vulnerabilities specifically in SVG/XML context).
   */

  const SVG_PATTERNS = [
    {
      id: 'svg-script-element',
      description: '<script element inside SVG executes JavaScript',
      pattern: /<script[\s>/]/i,
    },
    {
      id: 'svg-xlink-href-javascript',
      description: 'xlink:href with javascript: — classic SVG XSS via <a> or <use>',
      pattern: /xlink\s*:\s*href\s*=\s*["']?\s*javascript\s*:/i,
    },
    {
      id: 'svg-href-javascript',
      description: 'href= with javascript: in SVG context (<a>, <animate>, etc.)',
      pattern: /href\s*=\s*["']?\s*javascript\s*:/i,
    },
    {
      id: 'svg-foreignobject',
      description: '<foreignObject embeds HTML inside SVG — can execute scripts',
      pattern: /<foreignObject[\s>/]/i,
    },
    {
      id: 'svg-use-external',
      description: '<use xlink:href or href pointing to external resource (non-fragment URL)',
      // Match <use with href= where the value starts with a non-# character (external URL)
      // [\"'][^#] catches quoted values not starting with #; [^\"'#\s>] catches unquoted
      pattern: /<use[\s\S]{0,60}(?:xlink\s*:\s*)?href\s*=\s*(?:["'][^#]|[^"'#\s>])/i,
    },
    {
      id: 'svg-animate-href',
      description: '<animate attributeName="href" — can dynamically change href to javascript:',
      pattern: /<animate[\s\S]{0,80}attributeName\s*=\s*["'][\s]*href["']/i,
    },
    {
      id: 'svg-animate-xlinkhref',
      description: '<animate attributeName="xlink:href"',
      pattern: /<animate[\s\S]{0,80}attributeName\s*=\s*["'][\s]*xlink\s*:\s*href["']/i,
    },
    {
      id: 'svg-set-javascript',
      description: '<set to="javascript:..." — sets an attribute to a javascript: URI',
      pattern: /<set[\s\S]{0,80}to\s*=\s*["']?\s*javascript\s*:/i,
    },
    {
      id: 'svg-event-handler',
      description: 'SVG-specific event handler attributes: onload=, onerror=, onactivate=, etc.',
      pattern: /\bon(?:load|error|activate|begin|end|repeat|focus|blur|click|mouse\w{1,20}|key\w{1,20})\s*=/i,
    },
    {
      id: 'svg-handler-generic',
      description: 'Generic on* handler catch-all for SVG attributes',
      pattern: /\bon\w{1,30}\s*=/i,
    },
    {
      id: 'svg-filter-feimage',
      description: '<feImage href= — filter primitive that can load external resources',
      pattern: /<feImage[\s\S]{0,80}(?:xlink\s*:\s*)?href\s*=/i,
    },
    {
      id: 'svg-image-external',
      description: '<image xlink:href with http/https or javascript protocol',
      pattern: /<image[\s\S]{0,80}(?:xlink\s*:\s*)?href\s*=\s*["']?\s*(?:https?|javascript)\s*:/i,
    },
    {
      id: 'svg-style-javascript',
      description: 'style= attribute containing javascript: (e.g. background:url(javascript:...))',
      pattern: /style\s*=[\s\S]{0,60}javascript\s*:/i,
    },
  ];

  /**
   * SQL context patterns — high-precision rules only.
   *
   * These rules have very low false-positive risk and are safe to apply to
   * general user text (names, descriptions, search queries, etc.).
   * All patterns are ReDoS-safe — unlike the `sql-injection` npm package
   * which has an active CVE on its own detection regexes.
   *
   * For exhaustive coverage including noisier heuristics (comment sequences,
   * hex literals, stacked queries with semicolons), use 'SQL-STRICT' instead.
   * Apply 'SQL-STRICT' only to strings that are specifically SQL fragments,
   * not to general free-text fields.
   */

  const SQL_PATTERNS = [
    {
      id: 'sql-block-comment-open',
      description: 'SQL block comment open: /* ... */ — unusual in legitimate user text',
      pattern: /\/\*/,
    },
    {
      id: 'sql-union-select',
      description: 'UNION SELECT — most common SQL injection aggregation attack',
      pattern: /\bUNION\s{1,20}(?:ALL\s{1,20})?SELECT\b/i,
    },
    {
      id: 'sql-drop-table',
      description: 'DROP TABLE — destructive DDL injection',
      pattern: /\bDROP\s{1,20}TABLE\b/i,
    },
    {
      id: 'sql-drop-database',
      description: 'DROP DATABASE — destructive DDL injection',
      pattern: /\bDROP\s{1,20}DATABASE\b/i,
    },
    {
      id: 'sql-insert-into',
      description: 'INSERT INTO — data injection',
      pattern: /\bINSERT\s{1,20}INTO\b/i,
    },
    {
      id: 'sql-delete-from',
      description: 'DELETE FROM — data deletion injection',
      pattern: /\bDELETE\s{1,20}FROM\b/i,
    },
    {
      id: 'sql-update-set',
      description: 'UPDATE ... SET — data modification injection',
      // Allows arbitrary content between UPDATE and SET (table name, alias, etc.)
      pattern: /\bUPDATE\b[\s\S]{1,60}\bSET\b/i,
    },
    {
      id: 'sql-exec-xp',
      description: 'EXEC xp_ — MSSQL extended stored procedure execution',
      pattern: /\bEXEC(?:UTE)?\s{1,20}xp_/i,
    },
    {
      id: 'sql-tautology-string',
      description: "Classic string tautology: ' OR '1'='1 or \" OR \"1\"=\"1\"",
      // Last quote is optional — injection may truncate it: ' OR '1'='1--
      pattern: /'\s{0,10}OR\s{0,10}'[^']{0,20}'\s*=\s*'[^']{0,20}/i,
    },
    {
      id: 'sql-tautology-numeric',
      description: 'Numeric tautology: OR 1=1',
      pattern: /\bOR\s{1,10}1\s*=\s*1\b/i,
    },
    {
      id: 'sql-always-true-zero',
      description: 'Numeric tautology: OR 0=0',
      pattern: /\bOR\s{1,10}0\s*=\s*0\b/i,
    },
    {
      id: 'sql-sleep-benchmark',
      description: 'Time-based blind injection: SLEEP() or BENCHMARK()',
      pattern: /\b(?:SLEEP|BENCHMARK)\s*\(/i,
    },
    {
      id: 'sql-waitfor-delay',
      description: 'MSSQL time-based blind injection: WAITFOR DELAY',
      pattern: /\bWAITFOR\s{1,20}DELAY\b/i,
    },
    {
      id: 'sql-char-function',
      description: 'CHAR() function — used to obfuscate injected strings',
      pattern: /\bCHAR\s*\(\s*\d{1,3}/i,
    },
    {
      id: 'sql-information-schema',
      description: 'INFORMATION_SCHEMA — reconnaissance query for table/column enumeration',
      pattern: /\bINFORMATION_SCHEMA\b/i,
    },
  ];

  /**
   * SHELL context patterns.
   *
   * Detects shell injection vectors and path traversal patterns.
   * Designed for use when a string will be passed to a shell command,
   * used as a file path, or interpolated into OS-level operations.
   */

  const SHELL_PATTERNS = [
    {
      id: 'shell-path-traversal-unix',
      description: 'Unix path traversal: ../  — climbing the directory tree',
      pattern: /\.\.\//,
    },
    {
      id: 'shell-path-traversal-windows',
      description: 'Windows path traversal: ..\\ — climbing the directory tree',
      pattern: /\.\.\\/,
    },
    {
      id: 'shell-path-traversal-encoded',
      description: 'URL-encoded path traversal: %2e%2e or %2f variants',
      pattern: /%2e%2e|%2f\.\.|\.\.%2f/i,
    },
    {
      id: 'shell-null-byte',
      description: 'Null byte injection: \\x00 or %00 — truncates strings in C-backed functions',
      pattern: /\x00|%00/,
    },
    {
      id: 'shell-semicolon',
      description: 'Semicolon command separator: cmd1; cmd2',
      pattern: /;/,
    },
    {
      id: 'shell-pipe',
      description: 'Pipe operator: cmd1 | cmd2',
      pattern: /\|/,
    },
    {
      id: 'shell-and-operator',
      description: 'AND operator: cmd1 && cmd2',
      pattern: /&&/,
    },
    {
      id: 'shell-or-operator',
      description: 'OR operator: cmd1 || cmd2',
      pattern: /\|\|/,
    },
    {
      id: 'shell-backtick',
      description: 'Backtick command substitution: `cmd`',
      pattern: /`/,
    },
    {
      id: 'shell-dollar-paren',
      description: 'Dollar-paren command substitution: $(cmd)',
      pattern: /\$\(/,
    },
    {
      id: 'shell-dollar-brace',
      description: 'Dollar-brace variable expansion: ${var} — can be abused for injection',
      pattern: /\$\{/,
    },
    {
      id: 'shell-redirect-out',
      description: 'Output redirection: cmd > file or cmd >> file',
      pattern: />{1,2}/,
    },
    {
      id: 'shell-redirect-in',
      description: 'Input redirection: cmd < file',
      pattern: /</,
    },
    {
      id: 'shell-newline-injection',
      description: 'Newline injection: \\n or \\r — can inject new shell commands',
      pattern: /[\n\r]/,
    },
    {
      id: 'shell-glob-star',
      description: 'Glob expansion: * or ? — can expand to unintended files',
      // Only flag when combined with path separators to reduce false positives
      pattern: /[/\\][*?]/,
    },
    {
      id: 'shell-absolute-root',
      description: 'Absolute root path injection: string starting with / or \\ (Windows UNC)',
      pattern: /^(?:\/|\\\\)/,
    },
    {
      id: 'shell-windows-drive',
      description: 'Windows drive letter path injection: C:\\ or D:/',
      pattern: /^[a-zA-Z]:[/\\]/,
    },
    {
      id: 'shell-curl-wget',
      description: 'curl/wget with URL or flags — can exfiltrate data or download payloads',
      // Require a URL scheme (http/https/ftp) or a flag (-) to reduce false positives
      // "curl is a tool" won't match; "curl http://..." or "curl -s ..." will
      pattern: /\b(?:curl|wget)\s+(?:https?:\/\/|ftp:\/\/|-)/i,
    },
  ];

  /**
   * REDOS context patterns.
   *
   * Detects strings that, if used as regular expressions, could cause
   * catastrophic backtracking (ReDoS — Regular Expression Denial of Service).
   *
   * These patterns detect the structural forms that lead to exponential or
   * polynomial backtracking in NFA-based regex engines (V8, PCRE, Java, etc.).
   *
   * Use this context when user-supplied strings will be compiled into RegExp objects.
   */

  const REDOS_PATTERNS = [
    {
      id: 'redos-nested-quantifier-plus',
      description: 'Nested + quantifier inside a group with outer quantifier: (a+)+, (.+b)*, etc.',
      // Matches any group containing a + quantifier, with an outer * or + — catches (a+)+, (.+b)*, etc.
      pattern: /\([^)]*\+[^)]*\)[+*]/,
    },
    {
      id: 'redos-nested-quantifier-star',
      description: 'Nested * quantifier: (a*)* or (a*)+ — catastrophic backtracking',
      pattern: /\([^)]*\*[^)]*\)[*+]/,
    },
    {
      id: 'redos-nested-groups',
      description: 'Doubly nested quantified groups: ((a+)+) — guaranteed catastrophic',
      pattern: /\(\([^)]{0,40}\)[+*]\)[+*]/,
    },
    {
      id: 'redos-alternation-overlap',
      description: 'Overlapping alternation under quantifier: (a|a)+ — ambiguous NFA paths',
      // Detect repeated identical alternatives under a quantifier
      pattern: /\(([^|()]{1,20})\|(?:\1)(?:\|[^|()]{1,20}){0,5}\)[+*?]{1,2}/,
    },
    {
      id: 'redos-star-plus-concat',
      description: '(x*x)+ pattern — triggers super-linear backtracking',
      pattern: /\([^)]{0,10}\*[^)]{0,10}\)[+*]/,
    },
    {
      id: 'redos-dot-star-greedy',
      description: '(.*){n,} or (.+){n,} — repeated greedy dot quantifiers',
      pattern: /\(\.[*+]\)\{?\d/,
    },
    {
      id: 'redos-large-repetition',
      description: 'Very large fixed or range repetition count {1000,} or {1000,n} — denial of service via backtracking',
      // Matches { followed by 4+ digits (≥1000), then optional ,digits }
      pattern: /\{\d{4,}(?:,\d*)?\}/,
    },
    {
      id: 'redos-catastrophic-alternation',
      description: 'Long alternation with many similar branches — polynomial backtracking risk',
      // Heuristic: 10+ pipe-separated alternatives in a single group
      pattern: /\([^)]{0,200}(?:\|[^|)]{0,50}){9,}\)/,
    },
  ];

  /**
   * NOSQL context patterns.
   *
   * Detects injection vectors specific to NoSQL databases (primarily MongoDB)
   * and JavaScript-evaluated queries.
   *
   * Attack categories:
   *   1. MongoDB query operator injection: $where, $ne, $gt, $regex, $or, $and, etc.
   *      These operators, when injected into a JSON query object, can bypass
   *      authentication or exfiltrate data without knowing passwords.
   *
   *   2. JavaScript execution: $where clauses execute arbitrary JS server-side.
   *
   *   3. Prototype pollution: __proto__, constructor.prototype — can corrupt
   *      the prototype chain of all objects in the Node.js process.
   *
   * Pattern note: MongoDB operators appear as JSON keys. In JSON, keys are
   * quoted: {"$where": ...} so the pattern must allow an optional closing
   * quote between the operator name and the colon: /\$where["'\s]*:/
   */

  const sep = '["\'\\s]*:';

  const NOSQL_PATTERNS = [
    // ─── MongoDB $ operator injection ────────────────────────────────────────
    {
      id: 'nosql-where-operator',
      description: '$where — executes arbitrary JavaScript server-side in MongoDB',
      pattern: new RegExp(`\\$where${sep}`, 'i'),
    },
    {
      id: 'nosql-ne-operator',
      description: '$ne — "not equal" operator used to bypass equality checks',
      pattern: new RegExp(`\\$ne${sep}`, 'i'),
    },
    {
      id: 'nosql-gt-operator',
      description: '$gt — "greater than" used to bypass password/value checks',
      pattern: new RegExp(`\\$gte?${sep}`, 'i'),
    },
    {
      id: 'nosql-lt-operator',
      description: '$lt / $lte — "less than" bypass variants',
      pattern: new RegExp(`\\$lte?${sep}`, 'i'),
    },
    {
      id: 'nosql-regex-operator',
      description: '$regex — can be used to extract data character by character (blind injection)',
      pattern: new RegExp(`\\$regex${sep}`, 'i'),
    },
    {
      id: 'nosql-or-operator',
      description: '$or — logical OR; used to create always-true conditions',
      pattern: new RegExp(`\\$or${sep}\\s*\\[`, 'i'),
    },
    {
      id: 'nosql-and-operator',
      description: '$and — logical AND operator injection',
      pattern: new RegExp(`\\$and${sep}\\s*\\[`, 'i'),
    },
    {
      id: 'nosql-nor-operator',
      description: '$nor — logical NOR operator injection',
      pattern: new RegExp(`\\$nor${sep}\\s*\\[`, 'i'),
    },
    {
      id: 'nosql-exists-operator',
      description: '$exists — can enumerate fields to determine schema',
      pattern: new RegExp(`\\$exists${sep}`, 'i'),
    },
    {
      id: 'nosql-in-operator',
      description: '$in — matches any value in a list; can enumerate values',
      pattern: new RegExp(`\\$in${sep}\\s*\\[`, 'i'),
    },
    {
      id: 'nosql-expr-operator',
      description: '$expr — allows aggregation expressions in queries (MongoDB 3.6+)',
      pattern: new RegExp(`\\$expr${sep}`, 'i'),
    },
    {
      id: 'nosql-function-operator',
      description: '$function — executes arbitrary JavaScript in MongoDB 4.4+',
      pattern: new RegExp(`\\$function${sep}`, 'i'),
    },
    {
      id: 'nosql-accumulator-operator',
      description: '$accumulator — custom aggregation with arbitrary JS execution',
      pattern: new RegExp(`\\$accumulator${sep}`, 'i'),
    },
    // ─── Prototype pollution ─────────────────────────────────────────────────
    {
      id: 'nosql-proto-pollution',
      description: '__proto__ — prototype pollution via object key injection',
      pattern: /__proto__/,
    },
    {
      id: 'nosql-constructor-prototype',
      description: 'constructor.prototype — alternative prototype pollution vector (dot notation or JSON key)',
      // Matches dot-notation (obj.constructor.prototype) and JSON key adjacency
      // ("constructor": {"prototype": ...})
      pattern: /constructor[\s"':.,{\[]*prototype/i,
    },
    {
      id: 'nosql-proto-bracket',
      description: '["__proto__"] — bracket-notation prototype pollution',
      pattern: /\[["']__proto__["']\]/,
    },
  ];

  /**
   * LOG context patterns.
   *
   * Detects injection vectors that are dangerous when a string is written
   * to a log file, passed to a logging framework, or interpolated into
   * a log message that will be parsed or displayed.
   *
   * Attack categories:
   *   1. CRLF injection — injects fake log lines by embedding newlines
   *   2. Log4Shell (CVE-2021-44228) — ${jndi:...} triggers JNDI lookup in Log4j
   *   3. SSTI in log templates — {{...}}, #{...} trigger template evaluation
   *      if the log message is passed through a template engine
   *   4. Null byte injection — truncates log entries in some implementations
   *   5. ANSI escape injection — manipulates terminal output when logs are
   *      tailed in a terminal (colour codes, cursor movement, etc.)
   *
   * Note: Newline characters (\n, \r) will produce false positives for
   * multi-line legitimate values. Use this context only for single-line
   * log field values (usernames, IDs, request parameters, etc.).
   */

  const LOG_PATTERNS = [
    // ─── CRLF / newline injection ─────────────────────────────────────────────
    {
      id: 'log-crlf-injection',
      description: 'CRLF injection: literal \\r or \\n embeds fake log lines',
      pattern: /[\r\n]/,
    },
    {
      id: 'log-url-encoded-crlf',
      description: 'URL-encoded CRLF: %0d, %0a, %0D, %0A — decoded by some log parsers',
      pattern: /%0[dDaA]/,
    },
    {
      id: 'log-unicode-newline',
      description: 'Unicode newline variants: U+2028 (line separator), U+2029 (paragraph separator)',
      pattern: /[\u2028\u2029]/,
    },

    // ─── Log4Shell / JNDI injection (CVE-2021-44228) ─────────────────────────
    {
      id: 'log-log4shell-jndi',
      description: 'Log4Shell: ${jndi:...} triggers remote code execution in Apache Log4j',
      pattern: /\$\{jndi\s*:/i,
    },
    {
      id: 'log-log4shell-obfuscated',
      description: 'Obfuscated Log4Shell: ${::-j}... lookup-bypass prefix used to evade WAF detection',
      // ${::- is the Log4j lookup-bypass escape sequence; presence alone is suspicious
      pattern: /\$\{::-/,
    },
    {
      id: 'log-log4j-lookup',
      description: 'Log4j lookup syntax: ${env:...}, ${sys:...}, ${ctx:...} — data exfiltration',
      pattern: /\$\{(?:env|sys|ctx|main|map|sd|web|docker|k8s|spring)\s*:/i,
    },

    // ─── Server-Side Template Injection (SSTI) in log messages ───────────────
    {
      id: 'log-ssti-double-brace',
      description: 'SSTI double-brace: {{expression}} — Jinja2, Twig, Handlebars, etc.',
      pattern: /\{\{[\s\S]{0,80}\}\}/,
    },
    {
      id: 'log-ssti-hash-brace',
      description: 'SSTI hash-brace: #{expression} — Thymeleaf, Velocity, Ruby ERB',
      pattern: /#\{[\s\S]{0,80}\}/,
    },
    {
      id: 'log-ssti-dollar-brace',
      description: 'SSTI/EL injection: ${expression with operators or method calls} — JSP EL, Freemarker, SpEL',
      // Require that the ${...} content looks like an expression, not a plain variable name.
      // Flags if the content contains: . ( * + operators, or known SSTI keywords.
      // This avoids flagging ${PATH}, ${HOME} etc. (plain shell variables).
      pattern: /\$\{[^}]*(?:\.|\(|\*|\+|\bclass\b|\bruntime\b|\bprocess\b|\bexec\b)[^}]{0,80}\}/i,
    },
    {
      id: 'log-ssti-percent-tag',
      description: 'SSTI ERB/ASP tag: <%= expression %> — Ruby ERB, ASP',
      pattern: /<%=[\s\S]{0,80}%>/,
    },

    // ─── Null byte ────────────────────────────────────────────────────────────
    {
      id: 'log-null-byte',
      description: 'Null byte: \\x00 or %00 — can truncate log entries in C-backed loggers',
      pattern: /\x00|%00/,
    },

    // ─── ANSI escape injection ────────────────────────────────────────────────
    {
      id: 'log-ansi-escape',
      description: 'ANSI escape sequence: ESC[ — can manipulate terminal output when logs are tailed',
      pattern: /\x1b\[/,
    },
  ];

  /**
   * SQL-STRICT context patterns.
   *
   * Extends the base 'SQL' context with three additional rules that are
   * effective at detecting real injections but carry a higher false-positive
   * risk on general free-text input.
   *
   * Use 'SQL-STRICT' when:
   *   - The string is specifically a SQL fragment or database identifier
   *   - You control the input domain (e.g. a dedicated SQL search field)
   *   - You can tolerate occasional false positives in exchange for broader coverage
   *
   * Use 'SQL' (not STRICT) when:
   *   - The field is general user text (names, descriptions, comments)
   *   - False positives would block legitimate content (e.g. "see note -- above")
   *
   * Rules moved here from 'SQL' due to false-positive risk:
   *
   *   sql-line-comment   — "--" fires on "see note -- above", "value--", CSS var(--primary)
   *   sql-stacked-query  — "; SELECT" fires on legitimate prose with semicolons + SQL words
   *   sql-hex-encoding   — "0xDEAD" fires on hex values in technical docs and log output
   */


  const SQL_STRICT_EXTRA = [
    {
      id: 'sql-line-comment',
      description: 'SQL line comment: -- followed by whitespace or end of string',
      pattern: /--(?:\s|$)/,
    },
    {
      id: 'sql-stacked-query',
      description: 'Stacked queries: semicolon immediately followed by a SQL keyword',
      pattern: /;\s{0,10}(?:SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC)\b/i,
    },
    {
      id: 'sql-hex-encoding',
      description: 'Hex-encoded string injection: 0x41414141 style (MySQL)',
      pattern: /\b0x[0-9a-f]{4,}/i,
    },
  ];

  // SQL-STRICT = all base SQL rules + the three noisy extras
  const SQL_STRICT_PATTERNS = [...SQL_PATTERNS, ...SQL_STRICT_EXTRA];

  /**
   * Decode the HTML character references that matter for markup-context
   * detection.
   *
   * Browsers decode character references in attribute values before they
   * interpret a URL, so `javascript&#58;alert(1)` in an href is the
   * `javascript:` scheme. The HTML/XML/SVG rules match literal characters, so
   * without this step such payloads slip through.
   *
   * Deliberately NOT a full entity decoder. It decodes only:
   *   - decimal refs  &#58;  &#058;  &#00000058;  &#58   (any leading zeros,
   *                   trailing ; optional — browsers accept both)
   *   - hex refs      &#x3a; &#X3A; &#x0000003a; &#x3a   (same)
   *   - named refs    &colon;  &Tab;  &NewLine;
   *       Named refs are CASE-SENSITIVE and REQUIRE the trailing ';', exactly
   *       like a browser (so `&COLON;` and `&colon` are not decoded).
   *       &Tab; / &NewLine; matter because the URL parser strips tab/newline,
   *       so `java&Tab;script:` is still a javascript: URL.
   *
   * It does NOT decode &amp; (single pass only), so double-encoded text such as
   * "&amp;lt;script&amp;gt;" stays literal — a browser renders that as text.
   *
   * All quantifiers are bounded; no ReDoS risk.
   *
   * @param {string} input
   * @returns {string}
   */
  const NAMED = Object.freeze({
    colon: ':',
    Tab: '\t',
    NewLine: '\n',
  });

  const ENTITY_RE =
    /&(?:#[xX]0*([0-9a-fA-F]{1,6});?|#0*([0-9]{1,7});?|([a-zA-Z][a-zA-Z0-9]{1,15});)/g;

  function decodeEntities(input) {
    if (input.indexOf('&') === -1) return input;

    return input.replace(ENTITY_RE, (match, hex, dec, name) => {
      if (name !== undefined) {
        return Object.prototype.hasOwnProperty.call(NAMED, name) ? NAMED[name] : match;
      }
      const cp = hex !== undefined ? parseInt(hex, 16) : parseInt(dec, 10);
      if (!Number.isFinite(cp) || cp > 0x10ffff) return match;
      return String.fromCodePoint(cp);
    });
  }

  /**
   * is-unsafe v2
   *
   * Zero-dependency, DOM-free, pure predicate for detecting unsafe strings
   * across HTML, XML, SVG, SQL, SQL-STRICT, SHELL, REDOS, NOSQL, and LOG contexts.
   *
   * v2 change: contexts are imported as named pattern arrays rather than resolved
   * via a string-keyed registry. This makes each context independently
   * tree-shakeable — bundlers can drop any context you never import.
   *
   * @module is-unsafe
   */


  // ─── Attach labels to named contexts ──────────────────────────────────────
  // Each built-in PatternList carries its canonical name so matchList can read
  // list.label directly — no registry lookup needed at match time.
  // Custom PatternLists default to 'CUSTOM' unless the caller sets list.label.

  HTML_PATTERNS.label       = 'HTML';
  XML_PATTERNS.label        = 'XML';
  SVG_PATTERNS.label        = 'SVG';

  // Markup contexts: also test an entity-decoded copy (see util/decode-entities.js).
  // Non-markup contexts (SQL, SHELL, LOG, …) are matched byte-for-byte as supplied.
  HTML_PATTERNS.decodeEntities = true;
  XML_PATTERNS.decodeEntities  = true;
  SVG_PATTERNS.decodeEntities  = true;
  SQL_PATTERNS.label        = 'SQL';
  SQL_STRICT_PATTERNS.label = 'SQL-STRICT';
  SHELL_PATTERNS.label      = 'SHELL';
  REDOS_PATTERNS.label      = 'REDOS';
  NOSQL_PATTERNS.label      = 'NOSQL';
  LOG_PATTERNS.label        = 'LOG';

  // ─── Types ────────────────────────────────────────────────────────────────

  /**
   * @typedef {{ id: string, description: string, pattern: RegExp }} Rule
   */

  /**
   * @typedef {Rule[]} PatternList
   */

  /**
   * @typedef {Object} MatchResult
   * @property {string} context     - Label identifying which context matched ('HTML', 'CUSTOM', etc.)
   * @property {string} id          - Rule identifier
   * @property {string} description - Human-readable description of what was matched
   * @property {RegExp} pattern     - The pattern that matched
   */

  // ─── Internal helpers ──────────────────────────────────────────────────────

  /**
   * @param {unknown} value
   */
  function assertString(value) {
    if (typeof value !== 'string') {
      throw new TypeError(
        `is-unsafe: first argument must be a string, got ${typeof value}`
      );
    }
  }

  /**
   * @param {unknown} context
   */
  function assertContext(context) {
    if (context instanceof RegExp) return;

    if (Array.isArray(context)) {
      if (context.length === 0) {
        throw new TypeError('is-unsafe: context must not be an empty array');
      }
      // Detect array-of-arrays vs flat pattern list
      if (Array.isArray(context[0])) {
        // Array of PatternLists
        for (const list of context) {
          if (!Array.isArray(list) || list.length === 0) {
            throw new TypeError(
              'is-unsafe: each context in the array must be a non-empty pattern array (PatternList)'
            );
          }
        }
      }
      // else: flat PatternList — trust it, no deep validation needed
      return;
    }

    throw new TypeError(
      `is-unsafe: second argument must be a PatternList (e.g. HTML), ` +
      `an array of PatternLists (e.g. [HTML, XML]), or a RegExp. Got: ${typeof context}`
    );
  }

  /**
   * Normalise any valid context arg into an array of PatternLists.
   *
   * @param {Rule[]|Rule[][]|RegExp} context
   * @returns {{ lists: Rule[][]|null, regex: RegExp|null }}
   */
  function normalise(context) {
    if (context instanceof RegExp) return { lists: null, regex: context };
    // Distinguish PatternList (array of rule objects) from array of PatternLists
    if (Array.isArray(context[0])) return { lists: context, regex: null };
    return { lists: [context], regex: null };
  }

  /**
   * For markup contexts, return an entity-decoded copy of `value` to test
   * alongside the raw input, or null when there is nothing extra to test.
   *
   * @param {string} value
   * @param {Rule[]} list
   * @returns {string|null}
   */
  function decodedCopy(value, list) {
    if (!list.decodeEntities) return null;
    const decoded = decodeEntities(value);
    return decoded === value ? null : decoded;
  }

  /**
   * Test value against a single PatternList. Returns the first MatchResult or null.
   *
   * @param {string} value
   * @param {Rule[]} list
   * @returns {MatchResult|null}
   */
  function matchList(value, list) {
    const label = list.label ?? 'CUSTOM';
    const decoded = decodedCopy(value, list);
    for (const rule of list) {
      if (rule.pattern.test(value) || (decoded !== null && rule.pattern.test(decoded))) {
        return { context: label, id: rule.id, description: rule.description, pattern: rule.pattern };
      }
    }
    return null;
  }

  // ─── Public API ───────────────────────────────────────────────────────────

  /**
   * Returns `true` if `value` is unsafe in the given context(s), `false` otherwise.
   *
   * @param {string} value - The string to test
   * @param {PatternList | PatternList[] | RegExp} context
   *   - A PatternList imported from is-unsafe (e.g. `HTML`, `XML`)
   *   - An array of PatternLists — returns true if unsafe in **any** of them
   *   - A custom RegExp — returns true if the pattern matches
   * @returns {boolean}
   *
   * @example
   * import { isUnsafe, HTML, SQL } from 'is-unsafe';
   *
   * isUnsafe('<script>alert(1)</script>', HTML)       // true
   * isUnsafe('hello world', HTML)                     // false
   * isUnsafe('value', [HTML, SQL])                    // false
   * isUnsafe('value', /my-pattern/i)                  // false
   */
  function isUnsafe(value, context) {
    assertString(value);
    assertContext(context);

    const { lists, regex } = normalise(context);

    if (regex) return regex.test(value);

    for (const list of lists) {
      if (matchList(value, list) !== null) return true;
    }
    return false;
  }

  // const regx =
  //   '<((!\\[CDATA\\[([\\s\\S]*?)(]]>))|((NAME:)?(NAME))([^>]*)>|((\\/)(NAME)\\s*>))([^<]*)'
  //   .replace(/NAME/g, util.nameRegexp);

  //const tagsRegx = new RegExp("<(\\/?[\\w:\\-\._]+)([^>]*)>(\\s*"+cdataRegx+")*([^<]+)?","g");
  //const tagsRegx = new RegExp("<(\\/?)((\\w*:)?([\\w:\\-\._]+))([^>]*)>([^<]*)("+cdataRegx+"([^<]*))*([^<]+)?","g");

  // Helper functions for attribute and namespace handling

  /**
   * Extract raw attributes (without prefix) from prefixed attribute map
   * @param {object} prefixedAttrs - Attributes with prefix from buildAttributesMap
   * @param {object} options - Parser options containing attributeNamePrefix
   * @returns {object} Raw attributes for matcher
   */
  function extractRawAttributes(prefixedAttrs, options) {
    if (!prefixedAttrs) return {};

    // Handle attributesGroupName option
    const attrs = options.attributesGroupName
      ? prefixedAttrs[options.attributesGroupName]
      : prefixedAttrs;

    if (!attrs) return {};

    const rawAttrs = {};
    for (const key in attrs) {
      // Remove the attribute prefix to get raw name
      if (key.startsWith(options.attributeNamePrefix)) {
        const rawName = key.substring(options.attributeNamePrefix.length);
        rawAttrs[rawName] = attrs[key];
      } else {
        // Attribute without prefix (shouldn't normally happen, but be safe)
        rawAttrs[key] = attrs[key];
      }
    }
    return rawAttrs;
  }

  /**
   * Extract namespace from raw tag name
   * @param {string} rawTagName - Tag name possibly with namespace (e.g., "soap:Envelope")
   * @returns {string|undefined} Namespace or undefined
   */
  function extractNamespace(rawTagName) {
    if (!rawTagName || typeof rawTagName !== 'string') return undefined;

    const colonIndex = rawTagName.indexOf(':');
    if (colonIndex !== -1 && colonIndex > 0) {
      const ns = rawTagName.substring(0, colonIndex);
      // Don't treat xmlns as a namespace
      if (ns !== 'xmlns') {
        return ns;
      }
    }
    return undefined;
  }

  class OrderedObjParser {
    constructor(options, externalEntities) {
      this.options = options;
      this.currentNode = null;
      this.tagsNodeStack = [];
      this.parseXml = parseXml;
      this.parseTextData = parseTextData;
      this.resolveNameSpace = resolveNameSpace;
      this.buildAttributesMap = buildAttributesMap;
      this.isItStopNode = isItStopNode;
      this.replaceEntitiesValue = replaceEntitiesValue;
      this.readStopNodeData = readStopNodeData;
      this.saveTextToParentTag = saveTextToParentTag;
      this.addChild = addChild$1;
      this.ignoreAttributesFn = getIgnoreAttributesFn(this.options.ignoreAttributes);
      this.entityExpansionCount = 0;
      this.currentExpandedLength = 0;
      this.doctypefound = false;
      let namedEntities = { ...XML };
      if (this.options.entityDecoder) {
        this.entityDecoder = this.options.entityDecoder;
      } else {
        if (typeof this.options.htmlEntities === "object") namedEntities = this.options.htmlEntities;
        else if (this.options.htmlEntities === true) namedEntities = { ...COMMON_HTML, ...CURRENCY };
        this.entityDecoder = new EntityDecoder({
          namedEntities: { ...namedEntities, ...externalEntities },
          numericAllowed: this.options.htmlEntities,
          limit: {
            maxTotalExpansions: this.options.processEntities.maxTotalExpansions,
            maxExpandedLength: this.options.processEntities.maxExpandedLength,
            applyLimitsTo: this.options.processEntities.appliesTo,
          },
          // onExternalEntity: (name, value) => isUnsafe(value) ? 'block' : 'allow',
          onInputEntity: (name, value) =>
            //TODO: VALID_CONTEXTS.HTML should be set only if this.options.htmlEntities
            isUnsafe(value, [HTML_PATTERNS, XML_PATTERNS]) ? ENTITY_ACTION.BLOCK : ENTITY_ACTION.ALLOW,

          //postCheck: resolved => resolved
        });
      }

      // Initialize path matcher for path-expression-matcher
      this.matcher = new Matcher();
      this.readonlyMatcher = this.matcher.readOnly();

      // Flag to track if current node is a stop node (optimization)
      this.isCurrentNodeStopNode = false;

      // Pre-compile stopNodes expressions
      this.stopNodeExpressionsSet = new ExpressionSet();
      const stopNodesOpts = this.options.stopNodes;
      if (stopNodesOpts && stopNodesOpts.length > 0) {
        for (let i = 0; i < stopNodesOpts.length; i++) {
          const stopNodeExp = stopNodesOpts[i];
          if (typeof stopNodeExp === 'string') {
            // Convert string to Expression object
            this.stopNodeExpressionsSet.add(new Expression(stopNodeExp));
          } else if (stopNodeExp instanceof Expression) {
            // Already an Expression object
            this.stopNodeExpressionsSet.add(stopNodeExp);
          }
        }
        this.stopNodeExpressionsSet.seal();
      }
    }

  }


  /**
   * @param {string} val
   * @param {string} tagName
   * @param {string|Matcher} jPath - jPath string or Matcher instance based on options.jPath
   * @param {boolean} dontTrim
   * @param {boolean} hasAttributes
   * @param {boolean} isLeafNode
   * @param {boolean} escapeEntities
   */
  function parseTextData(val, tagName, jPath, dontTrim, hasAttributes, isLeafNode, escapeEntities) {
    const options = this.options;
    if (val !== undefined) {
      if (options.trimValues && !dontTrim) {
        val = val.trim();
      }
      if (val.length > 0) {
        if (!escapeEntities) val = this.replaceEntitiesValue(val, tagName, jPath);

        // Pass jPath string or matcher based on options.jPath setting
        const jPathOrMatcher = options.jPath ? jPath.toString() : jPath;
        const newval = options.tagValueProcessor(tagName, val, jPathOrMatcher, hasAttributes, isLeafNode);
        if (newval === null || newval === undefined) {
          //don't parse
          return val;
        } else if (typeof newval !== typeof val || newval !== val) {
          //overwrite
          return newval;
        } else if (options.trimValues) {
          return parseValue(val, options.parseTagValue, options.numberParseOptions);
        } else {
          const trimmedVal = val.trim();
          if (trimmedVal === val) {
            return parseValue(val, options.parseTagValue, options.numberParseOptions);
          } else {
            return val;
          }
        }
      }
    }
  }

  function resolveNameSpace(tagname) {
    if (this.options.removeNSPrefix) {
      const tags = tagname.split(':');
      const prefix = tagname.charAt(0) === '/' ? '/' : '';
      if (tags[0] === 'xmlns') {
        return '';
      }
      if (tags.length === 2) {
        tagname = prefix + tags[1];
      }
    }
    return tagname;
  }

  //TODO: change regex to capture NS
  //const attrsRegx = new RegExp("([\\w\\-\\.\\:]+)\\s*=\\s*(['\"])((.|\n)*?)\\2","gm");
  // The value is matched with a negated class per quote type rather than a lazy `[\s\S]*?` up to a
  // backreference, which is much slower on long values (SVG paths, data URIs)
  const attrsRegx = /([^\s=]+)\s*(=\s*(?:"([^"]*)"|'([^']*)'))?/gm;

  // value inside double quotes, or inside single quotes, or undefined when there is no value
  function attrValue(match) {
    return match[3] !== undefined ? match[3] : match[4];
  }

  function buildAttributesMap(attrStr, jPath, tagName, force = false) {
    const options = this.options;
    if (force === true || (options.ignoreAttributes !== true && typeof attrStr === 'string')) {
      // attrStr = attrStr.replace(/\r?\n/g, ' ');
      //attrStr = attrStr || attrStr.trim();

      const matches = getAllMatches(attrStr, attrsRegx);
      const len = matches.length; //don't make it inline
      const attrs = {};

      // Pre-process values once: trim + entity replacement
      // Reused in both matcher update and second pass
      const processedVals = new Array(len);
      let hasRawAttrs = false;
      const rawAttrsForMatcher = {};

      for (let i = 0; i < len; i++) {
        const attrName = this.resolveNameSpace(matches[i][1]);
        const oldVal = attrValue(matches[i]);

        if (attrName.length && oldVal !== undefined) {
          let val = oldVal;
          if (options.trimValues) val = val.trim();
          val = this.replaceEntitiesValue(val, tagName, this.readonlyMatcher);
          processedVals[i] = val;

          rawAttrsForMatcher[attrName] = val;
          hasRawAttrs = true;
        }
      }

      // Update matcher ONCE before second pass, if applicable
      if (hasRawAttrs && typeof jPath === 'object' && jPath.updateCurrent) {
        jPath.updateCurrent(rawAttrsForMatcher);
      }

      // Hoist toString() once — path doesn't change during attribute processing
      const jPathStr = options.jPath ? jPath.toString() : this.readonlyMatcher;

      // Second pass: apply processors, build final attrs
      let hasAttrs = false;
      for (let i = 0; i < len; i++) {
        const attrName = this.resolveNameSpace(matches[i][1]);

        if (this.ignoreAttributesFn(attrName, jPathStr)) continue;

        let aName = options.attributeNamePrefix + attrName;

        if (attrName.length) {
          if (options.transformAttributeName) {
            aName = options.transformAttributeName(aName);
          }
          aName = sanitizeName(aName, options);

          if (attrValue(matches[i]) !== undefined) {
            // Reuse already-processed value — no double entity replacement
            const oldVal = processedVals[i];

            const newVal = options.attributeValueProcessor(attrName, oldVal, jPathStr);
            if (newVal === null || newVal === undefined) {
              attrs[aName] = oldVal;
            } else if (typeof newVal !== typeof oldVal || newVal !== oldVal) {
              attrs[aName] = newVal;
            } else {
              attrs[aName] = parseValue(oldVal, options.parseAttributeValue, options.numberParseOptions);
            }
            hasAttrs = true;
          } else if (options.allowBooleanAttributes) {
            attrs[aName] = true;
            hasAttrs = true;
          }
        }
      }

      if (!hasAttrs) return;

      if (options.attributesGroupName && !options.preserveOrder) {
        const attrCollection = {};
        attrCollection[options.attributesGroupName] = attrs;
        return attrCollection;
      }
      return attrs;
    }
  }
  const parseXml = function (xmlData) {
    const options = this.options;
    const crlfPositions = options.captureMetaData ? [] : undefined;
    xmlData = xmlData.replace(/\r\n?/g, options.captureMetaData ? (newline, index) => {
      if (newline.length === 2) {
        // Store the position after earlier CRLF pairs have been normalized.
        crlfPositions.push(index - crlfPositions.length);
      }
      return "\n";
    } : "\n");
    const xmlObj = new XmlNode('!xml');
    let currentNode = xmlObj;
    let textData = "";

    // Reset matcher for new document
    this.matcher.reset();
    this.entityDecoder.reset();

    // Reset entity expansion counters for this document
    this.entityExpansionCount = 0;
    this.currentExpandedLength = 0;
    this.doctypefound = false;
    const docTypeReader = new DocTypeReader(options.processEntities);
    const xmlLen = xmlData.length;
    for (let i = 0; i < xmlLen; i++) {//for each char in XML data
      const ch = xmlData[i];
      if (ch === '<') {
        // const nextIndex = i+1;
        // const _2ndChar = xmlData[nextIndex];
        const c1 = xmlData.charCodeAt(i + 1);
        if (c1 === 47) {//Closing Tag '/'
          const closeIndex = findClosingIndex(xmlData, ">", i, "Closing Tag is not closed.");
          let tagName = xmlData.substring(i + 2, closeIndex).trim();

          if (options.removeNSPrefix) {
            const colonIndex = tagName.indexOf(":");
            if (colonIndex !== -1) {
              tagName = tagName.substr(colonIndex + 1);
            }
          }

          tagName = transformTagName(options.transformTagName, tagName, "", options).tagName;

          if (currentNode) {
            textData = this.saveTextToParentTag(textData, currentNode, this.readonlyMatcher);
          }

          //check if last tag of nested tag was unpaired tag
          const lastTagName = this.matcher.getCurrentTag();
          if (tagName && options.unpairedTagsSet.has(tagName)) {
            throw new Error(`Unpaired tag can not be used as closing tag: </${tagName}>`);
          }
          if (lastTagName && options.unpairedTagsSet.has(lastTagName)) {
            // Pop the unpaired tag
            this.matcher.pop();
            this.tagsNodeStack.pop();
          }
          // Pop the closing tag
          this.matcher.pop();
          this.isCurrentNodeStopNode = false; // Reset flag when closing tag

          //a closing tag with no matching opening tag leaves the stack empty
          currentNode = this.tagsNodeStack.pop() || xmlObj;//avoid recursion, set the parent tag scope

          if (options.captureMetaData && currentNode) {
            currentNode.addEndIndex(getOriginalIndex(closeIndex + 1, crlfPositions));
          }
          textData = "";
          i = closeIndex;
        } else if (c1 === 63) { //'?'

          let tagData = readTagExp(xmlData, i, false, "?>");
          if (!tagData) throw new Error("Pi Tag is not closed.");

          textData = this.saveTextToParentTag(textData, currentNode, this.readonlyMatcher);
          const attsMap = this.buildAttributesMap(tagData.tagExp, this.matcher, tagData.tagName, true);
          if (attsMap) {
            const ver = attsMap[this.options.attributeNamePrefix + "version"];
            this.entityDecoder.setXmlVersion(Number(ver) || 1.0);
            docTypeReader.setXmlVersion(Number(ver) || 1.0);
          }
          if ((options.ignoreDeclaration && tagData.tagName === "?xml") || options.ignorePiTags) ; else {

            const childNode = new XmlNode(tagData.tagName);
            childNode.add(options.textNodeName, "");

            if (tagData.tagName !== tagData.tagExp && tagData.attrExpPresent && options.ignoreAttributes !== true) {
              childNode[":@"] = attsMap;
            }
            const startIndex = options.captureMetaData ? getOriginalIndex(i, crlfPositions) : i;
            this.addChild(currentNode, childNode, this.readonlyMatcher, startIndex);

            if (options.captureMetaData) {
              // closeIndex points at '?' of the closing '?>'
              currentNode.addEndIndex(getOriginalIndex(tagData.closeIndex + 2, crlfPositions));
            }
          }


          i = tagData.closeIndex + 1;
        } else if (c1 === 33
          && xmlData.charCodeAt(i + 2) === 45
          && xmlData.charCodeAt(i + 3) === 45) { //'!--'
          const endIndex = findClosingIndex(xmlData, "-->", i + 4, "Comment is not closed.");
          if (options.commentPropName) {
            const comment = xmlData.substring(i + 4, endIndex - 2);

            textData = this.saveTextToParentTag(textData, currentNode, this.readonlyMatcher);

            currentNode.add(options.commentPropName, [{ [options.textNodeName]: comment }]);
          }
          i = endIndex;
        } else if (c1 === 33
          && xmlData.charCodeAt(i + 2) === 68) { //'!D'
          if (this.doctypefound) throw new Error("Multiple DOCTYPE declarations found.");
          this.doctypefound = true;
          const result = docTypeReader.readDocType(xmlData, i);
          this.entityDecoder.addInputEntities(result.entities);
          i = result.i;
        } else if (c1 === 33
          && xmlData.charCodeAt(i + 2) === 91) { // '!['
          const closeIndex = findClosingIndex(xmlData, "]]>", i, "CDATA is not closed.") - 2;
          const tagExp = xmlData.substring(i + 9, closeIndex);

          textData = this.saveTextToParentTag(textData, currentNode, this.readonlyMatcher);

          let val = this.parseTextData(tagExp, currentNode.tagname, this.readonlyMatcher, true, false, true, true);
          if (val == undefined) val = "";

          //cdata should be set even if it is 0 length string
          if (options.cdataPropName) {
            currentNode.add(options.cdataPropName, [{ [options.textNodeName]: tagExp }]);
          } else {
            currentNode.add(options.textNodeName, val);
          }

          i = closeIndex + 2;
        } else {//Opening tag
          let result = readTagExp(xmlData, i, options.removeNSPrefix);

          // Safety check: readTagExp can return undefined
          if (!result) {
            // Log context for debugging
            const context = xmlData.substring(Math.max(0, i - 50), Math.min(xmlLen, i + 50));
            throw new Error(`readTagExp returned undefined at position ${i}. Context: "${context}"`);
          }

          let tagName = result.tagName;
          const rawTagName = result.rawTagName;
          let tagExp = result.tagExp;
          let attrExpPresent = result.attrExpPresent;
          let closeIndex = result.closeIndex;

          ({ tagName, tagExp } = transformTagName(options.transformTagName, tagName, tagExp, options));

          if (options.strictReservedNames &&
            (tagName === options.commentPropName
              || tagName === options.cdataPropName
              || tagName === options.textNodeName
              || tagName === options.attributesGroupName
            )) {
            throw new Error(`Invalid tag name: ${tagName}`);
          }

          //save text as child node
          if (currentNode && textData) {
            if (currentNode.tagname !== '!xml') {
              //when nested tag is found
              textData = this.saveTextToParentTag(textData, currentNode, this.readonlyMatcher, false);
            }
          }

          //check if last tag was unpaired tag
          const lastTag = currentNode;
          if (lastTag && options.unpairedTagsSet.has(lastTag.tagname)) {
            currentNode = this.tagsNodeStack.pop();
            this.matcher.pop();
          }

          // Clean up self-closing syntax BEFORE processing attributes
          // This is where tagExp gets the trailing / removed
          let isSelfClosing = false;
          if (tagExp.length > 0 && tagExp.lastIndexOf("/") === tagExp.length - 1) {
            isSelfClosing = true;
            if (tagName[tagName.length - 1] === "/") {
              tagName = tagName.substr(0, tagName.length - 1);
              tagExp = tagName;
            } else {
              tagExp = tagExp.substr(0, tagExp.length - 1);
            }

            // Re-check attrExpPresent after cleaning
            attrExpPresent = (tagName !== tagExp);
          }

          // Now process attributes with CLEAN tagExp (no trailing /)
          let prefixedAttrs = null;
          let namespace = undefined;

          // Extract namespace from rawTagName
          namespace = extractNamespace(rawTagName);

          // Push tag to matcher FIRST (with empty attrs for now) so callbacks see correct path
          if (tagName !== xmlObj.tagname) {
            this.matcher.push(tagName, {}, namespace);
          }

          // Now build attributes - callbacks will see correct matcher state
          if (tagName !== tagExp && attrExpPresent) {
            // Build attributes (returns prefixed attributes for the tree)
            // Note: buildAttributesMap now internally updates the matcher with raw attributes
            prefixedAttrs = this.buildAttributesMap(tagExp, this.matcher, tagName);

            if (prefixedAttrs) {
              // Extract raw attributes (without prefix) for our use
              //TODO: seems a performance overhead
              extractRawAttributes(prefixedAttrs, options);
            }
          }

          // Now check if this is a stop node (after attributes are set)
          if (tagName !== xmlObj.tagname) {
            this.isCurrentNodeStopNode = this.isItStopNode();
          }

          const startIndex = options.captureMetaData ? getOriginalIndex(i, crlfPositions) : i;
          if (this.isCurrentNodeStopNode) {
            let tagContent = "";

            // For self-closing tags, content is empty
            if (isSelfClosing) {
              i = result.closeIndex;
            }
            //unpaired tag
            else if (options.unpairedTagsSet.has(tagName)) {
              i = result.closeIndex;
            }
            //normal tag
            else {
              //read until closing tag is found
              const result = this.readStopNodeData(xmlData, rawTagName, closeIndex + 1);
              if (!result) throw new Error(`Unexpected end of ${rawTagName}`);
              i = result.i;
              tagContent = result.tagContent;
            }

            const childNode = new XmlNode(tagName);

            if (prefixedAttrs) {
              childNode[":@"] = prefixedAttrs;
            }

            // For stop nodes, store raw content as-is without any processing
            childNode.add(options.textNodeName, tagContent);

            this.matcher.pop(); // Pop the stop node tag
            this.isCurrentNodeStopNode = false; // Reset flag

            this.addChild(currentNode, childNode, this.readonlyMatcher, startIndex);

            if (options.captureMetaData) {
              currentNode.addEndIndex(getOriginalIndex(i + 1, crlfPositions));
            }
          } else {
            //selfClosing tag
            if (isSelfClosing) {
              ({ tagName, tagExp } = transformTagName(options.transformTagName, tagName, tagExp, options));

              const childNode = new XmlNode(tagName);
              if (prefixedAttrs) {
                childNode[":@"] = prefixedAttrs;
              }
              this.addChild(currentNode, childNode, this.readonlyMatcher, startIndex);

              if (options.captureMetaData) {
                currentNode.addEndIndex(getOriginalIndex(closeIndex + 1, crlfPositions));
              }
              this.matcher.pop(); // Pop self-closing tag
              this.isCurrentNodeStopNode = false; // Reset flag
            }
            else if (options.unpairedTagsSet.has(tagName)) {//unpaired tag
              const childNode = new XmlNode(tagName);
              if (prefixedAttrs) {
                childNode[":@"] = prefixedAttrs;
              }
              this.addChild(currentNode, childNode, this.readonlyMatcher, startIndex);

              if (options.captureMetaData) {
                currentNode.addEndIndex(getOriginalIndex(result.closeIndex + 1, crlfPositions));
              }
              this.matcher.pop(); // Pop unpaired tag
              this.isCurrentNodeStopNode = false; // Reset flag
              i = result.closeIndex;
              // Continue to next iteration without changing currentNode
              continue;
            }
            //opening tag
            else {
              const childNode = new XmlNode(tagName);
              if (this.tagsNodeStack.length > options.maxNestedTags) {
                throw new Error("Maximum nested tags exceeded");
              }
              this.tagsNodeStack.push(currentNode);

              if (prefixedAttrs) {
                childNode[":@"] = prefixedAttrs;
              }
              this.addChild(currentNode, childNode, this.readonlyMatcher, startIndex);
              currentNode = childNode;
            }
            textData = "";
            i = closeIndex;
          }
        }
      } else {
        textData += xmlData[i];
      }
    }
    return xmlObj.child;
  };

  function getOriginalIndex(index, crlfPositions) {
    let low = 0;
    let high = crlfPositions.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (crlfPositions[middle] < index) low = middle + 1;
      else high = middle;
    }
    return index + low;
  }

  function addChild$1(currentNode, childNode, matcher, startIndex) {
    // unset startIndex if not requested
    if (!this.options.captureMetaData) startIndex = undefined;

    // Pass jPath string or matcher based on options.jPath setting
    const jPathOrMatcher = this.options.jPath ? matcher.toString() : matcher;
    const result = this.options.updateTag(childNode.tagname, jPathOrMatcher, childNode[":@"]);
    if (result === false) ; else if (typeof result === "string") {
      childNode.tagname = result;
      currentNode.addChild(childNode, startIndex);
    } else {
      currentNode.addChild(childNode, startIndex);
    }
  }

  /**
   * @param {object} val - Entity object with regex and val properties
   * @param {string} tagName - Tag name
   * @param {string|Matcher} jPath - jPath string or Matcher instance based on options.jPath
   */
  function replaceEntitiesValue(val, tagName, jPath) {
    const entityConfig = this.options.processEntities;

    if (!entityConfig || !entityConfig.enabled) {
      return val;
    }

    // Check if tag is allowed to contain entities
    if (entityConfig.allowedTags) {
      const jPathOrMatcher = this.options.jPath ? jPath.toString() : jPath;
      const allowed = Array.isArray(entityConfig.allowedTags)
        ? entityConfig.allowedTags.includes(tagName)
        : entityConfig.allowedTags(tagName, jPathOrMatcher);

      if (!allowed) {
        return val;
      }
    }

    // Apply custom tag filter if provided
    if (entityConfig.tagFilter) {
      const jPathOrMatcher = this.options.jPath ? jPath.toString() : jPath;
      if (!entityConfig.tagFilter(tagName, jPathOrMatcher)) {
        return val; // Skip based on custom filter
      }
    }

    return this.entityDecoder.decode(val);
  }


  function saveTextToParentTag(textData, parentNode, matcher, isLeafNode) {
    if (textData) { //store previously collected data as textNode
      if (isLeafNode === undefined) isLeafNode = parentNode.child.length === 0;

      textData = this.parseTextData(textData,
        parentNode.tagname,
        matcher,
        false,
        parentNode[":@"] ? Object.keys(parentNode[":@"]).length !== 0 : false,
        isLeafNode);

      if (textData !== undefined && textData !== "")
        parentNode.add(this.options.textNodeName, textData);
      textData = "";
    }
    return textData;
  }

  /**
   * @param {Array<Expression>} stopNodeExpressions - Array of compiled Expression objects
   * @param {Matcher} matcher - Current path matcher
   */
  function isItStopNode() {
    if (this.stopNodeExpressionsSet.size === 0) return false;

    return this.matcher.matchesAny(this.stopNodeExpressionsSet);
  }

  /**
   * Returns the tag Expression and where it is ending handling single-double quotes situation
   * @param {string} xmlData 
   * @param {number} i starting index
   * @returns 
   */
  function tagExpWithClosingIndex(xmlData, i, closingChar = ">") {
    //TODO: ignore boolean attributes in tag expression
    //TODO: if ignore attributes, dont read full attribute expression but the end. But read for xml declaration
    const len = xmlData.length;
    const closeCode0 = closingChar.charCodeAt(0);
    const closeCode1 = closingChar.length > 1 ? closingChar.charCodeAt(1) : -1;

    let result = '';
    let segmentStart = i;

    for (let index = i; index < len; index++) {
      const code = xmlData.charCodeAt(index);

      if (code === 34 || code === 39) { // " or '
        // Skip the quoted value in one step: nothing inside it can close the tag
        index = xmlData.indexOf(xmlData[index], index + 1);
        if (index === -1) return;
      } else if (code === closeCode0) {
        if (closeCode1 !== -1) {
          if (xmlData.charCodeAt(index + 1) === closeCode1) {
            result += xmlData.substring(segmentStart, index);
            return { data: result, index };
          }
        } else {
          result += xmlData.substring(segmentStart, index);
          return { data: result, index };
        }
      } else if (code === 9) { // \t - only replace with space outside attribute values
        // Flush accumulated segment, add space, start new segment
        result += xmlData.substring(segmentStart, index) + ' ';
        segmentStart = index + 1;
      }
    }
  }

  function findClosingIndex(xmlData, str, i, errMsg) {
    const closingIndex = xmlData.indexOf(str, i);
    if (closingIndex === -1) {
      throw new Error(errMsg)
    } else {
      return closingIndex + str.length - 1;
    }
  }

  function findClosingChar(xmlData, char, i, errMsg) {
    const closingIndex = xmlData.indexOf(char, i);
    if (closingIndex === -1) throw new Error(errMsg);
    return closingIndex; // no offset needed
  }

  function readTagExp(xmlData, i, removeNSPrefix, closingChar = ">") {
    const result = tagExpWithClosingIndex(xmlData, i + 1, closingChar);
    if (!result) return;
    let tagExp = result.data;
    const closeIndex = result.index;
    const separatorIndex = tagExp.search(/\s/);
    let tagName = tagExp;
    let attrExpPresent = true;
    if (separatorIndex !== -1) {//separate tag name and attributes expression
      tagName = tagExp.substring(0, separatorIndex);
      tagExp = tagExp.substring(separatorIndex + 1).trimStart();
    }

    const rawTagName = tagName;
    if (removeNSPrefix) {
      const colonIndex = tagName.indexOf(":");
      if (colonIndex !== -1) {
        tagName = tagName.substr(colonIndex + 1);
        attrExpPresent = tagName !== result.data.substr(colonIndex + 1);
      }
    }

    return {
      tagName: tagName,
      tagExp: tagExp,
      closeIndex: closeIndex,
      attrExpPresent: attrExpPresent,
      rawTagName: rawTagName,
    }
  }
  /**
   * find paired tag for a stop node
   * @param {string} xmlData 
   * @param {string} tagName 
   * @param {number} i 
   */
  function readStopNodeData(xmlData, tagName, i) {
    const startIndex = i;
    // Starting at 1 since we already have an open tag
    let openTagCount = 1;
    let lenient = false; // set once a quote-aware tag scan fails
    let nextGt = -1; // cached index of the next '>'

    const xmllen = xmlData.length;
    for (; i < xmllen; i++) {
      if (xmlData[i] === "<") {
        const c1 = xmlData.charCodeAt(i + 1);
        if (c1 === 47) {//close tag '/'
          const closeIndex = findClosingChar(xmlData, ">", i, `${tagName} is not closed`);
          let closeTagName = xmlData.substring(i + 2, closeIndex).trim();
          if (closeTagName === tagName) {
            openTagCount--;
            if (openTagCount === 0) {
              return {
                tagContent: xmlData.substring(startIndex, i),
                i: closeIndex
              }
            }
          }
          i = closeIndex;
        } else if (c1 === 63) { //?
          const closeIndex = findClosingIndex(xmlData, "?>", i + 1, "StopNode is not closed.");
          i = closeIndex;
        } else if (c1 === 33
          && xmlData.charCodeAt(i + 2) === 45
          && xmlData.charCodeAt(i + 3) === 45) { // '!--'
          const closeIndex = findClosingIndex(xmlData, "-->", i + 3, "StopNode is not closed.");
          i = closeIndex;
        } else if (c1 === 33
          && xmlData.charCodeAt(i + 2) === 91) { // '!['
          const closeIndex = findClosingIndex(xmlData, "]]>", i, "StopNode is not closed.") - 2;
          i = closeIndex;
        } else {
          const tagData = lenient ? undefined : readTagExp(xmlData, i, false);

          if (tagData) {
            const openTagName = tagData.tagName;
            if (openTagName === tagName && tagData.tagExp[tagData.tagExp.length - 1] !== "/") {
              openTagCount++;
            }
            i = tagData.closeIndex;
          } else {
            // no closing '>'. use lenient approach to find '<' instead of readTagExp, to avoid repeated rescans.
            lenient = true;
            if (nextGt < i) {
              nextGt = xmlData.indexOf(">", i);
              if (nextGt === -1) return; // no '>' left, so no closing tag can follow
            }
            const nextLt = xmlData.indexOf("<", i + 1);
            if (nextLt === -1 || nextLt > nextGt) { // looks like a real tag
              const exp = xmlData.substring(i + 1, nextGt);
              const sep = exp.search(/\s/);
              const name = sep === -1 ? exp : exp.substring(0, sep);
              if (name === tagName && exp[exp.length - 1] !== "/") openTagCount++;
              i = nextGt;
            } // else: treat this '<' as plain text
          }
        }
      }
    }//end for loop
  }

  function parseValue(val, shouldParse, options) {
    if (shouldParse && typeof val === 'string') {
      //console.log(options)
      const newval = val.trim();
      if (newval === 'true') return true;
      else if (newval === 'false') return false;
      else return toNumber(val, options);
    } else {
      if (isExist(val)) {
        return val;
      } else {
        return '';
      }
    }
  }

  function transformTagName(fn, tagName, tagExp, options) {
    if (fn) {
      const newTagName = fn(tagName);
      if (tagExp === tagName) {
        tagExp = newTagName;
      }
      tagName = newTagName;
    }
    tagName = sanitizeName(tagName, options);
    return { tagName, tagExp };
  }



  function sanitizeName(name, options) {
    if (criticalProperties.includes(name)) {
      throw new Error(`[SECURITY] Invalid name: "${name}" is a reserved JavaScript keyword that could cause prototype pollution`);
    } else if (DANGEROUS_PROPERTY_NAMES.includes(name)) {
      return options.onDangerousProperty(name);
    }
    return name;
  }

  const METADATA_SYMBOL = XmlNode.getMetaDataSymbol();

  /**
   * Helper function to strip attribute prefix from attribute map
   * @param {object} attrs - Attributes with prefix (e.g., {"@_class": "code"})
   * @param {string} prefix - Attribute prefix to remove (e.g., "@_")
   * @returns {object} Attributes without prefix (e.g., {"class": "code"})
   */
  function stripAttributePrefix(attrs, prefix) {
    if (!attrs || typeof attrs !== 'object') return {};
    if (!prefix) return attrs;

    const rawAttrs = {};
    for (const key in attrs) {
      if (key.startsWith(prefix)) {
        const rawName = key.substring(prefix.length);
        rawAttrs[rawName] = attrs[key];
      } else {
        // Attribute without prefix (shouldn't normally happen, but be safe)
        rawAttrs[key] = attrs[key];
      }
    }
    return rawAttrs;
  }

  /**
   * 
   * @param {array} node 
   * @param {any} options 
   * @param {Matcher} matcher - Path matcher instance
   * @returns 
   */
  function prettify(node, options, matcher, readonlyMatcher) {
    return compress(node, options, matcher, readonlyMatcher);
  }

  /**
   * @param {array} arr 
   * @param {object} options 
   * @param {Matcher} matcher - Path matcher instance
   * @returns object
   */
  function compress(arr, options, matcher, readonlyMatcher) {
    let text;
    const compressedObj = {}; //This is intended to be a plain object
    for (let i = 0; i < arr.length; i++) {
      const tagObj = arr[i];
      const property = propName(tagObj);

      // Push current property to matcher WITH RAW ATTRIBUTES (no prefix)
      if (property !== undefined && property !== options.textNodeName) {
        const rawAttrs = stripAttributePrefix(
          tagObj[":@"] || {},
          options.attributeNamePrefix
        );
        matcher.push(property, rawAttrs);
      }

      if (property === options.textNodeName) {
        if (text === undefined) text = tagObj[property];
        else text += "" + tagObj[property];
      } else if (property === undefined) {
        continue;
      } else if (tagObj[property]) {

        let val = compress(tagObj[property], options, matcher, readonlyMatcher);
        const isLeaf = isLeafTag(val, options);

        if (Object.keys(val).length === 0 && options.alwaysCreateTextNode) {
          val[options.textNodeName] = "";
        }

        if (tagObj[":@"]) {
          assignAttributes$1(val, tagObj[":@"], readonlyMatcher, options);
        } else if (Object.keys(val).length === 1 && val[options.textNodeName] !== undefined && !options.alwaysCreateTextNode) {
          val = val[options.textNodeName];
        } else if (Object.keys(val).length === 0) {
          if (options.alwaysCreateTextNode) val[options.textNodeName] = "";
          else val = "";
        }

        if (tagObj[METADATA_SYMBOL] !== undefined && typeof val === "object" && val !== null) {
          val[METADATA_SYMBOL] = tagObj[METADATA_SYMBOL]; // copy over metadata
        }


        if (compressedObj[property] !== undefined && Object.prototype.hasOwnProperty.call(compressedObj, property)) {
          if (!Array.isArray(compressedObj[property])) {
            compressedObj[property] = [compressedObj[property]];
          }
          compressedObj[property].push(val);
        } else {
          //TODO: if a node is not an array, then check if it should be an array
          //also determine if it is a leaf node

          // Pass jPath string or readonlyMatcher based on options.jPath setting
          const jPathOrMatcher = options.jPath ? readonlyMatcher.toString() : readonlyMatcher;
          if (options.isArray(property, jPathOrMatcher, isLeaf)) {
            compressedObj[property] = [val];
          } else {
            compressedObj[property] = val;
          }
        }

        // Pop property from matcher after processing
        if (property !== undefined && property !== options.textNodeName) {
          matcher.pop();
        }
      }

    }
    // if(text && text.length > 0) compressedObj[options.textNodeName] = text;
    if (typeof text === "string") {
      if (text.length > 0) compressedObj[options.textNodeName] = text;
    } else if (text !== undefined) compressedObj[options.textNodeName] = text;


    return compressedObj;
  }

  function propName(obj) {
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (key !== ":@") return key;
    }
  }

  function assignAttributes$1(obj, attrMap, readonlyMatcher, options) {
    if (attrMap) {
      const keys = Object.keys(attrMap);
      const len = keys.length; //don't make it inline
      for (let i = 0; i < len; i++) {
        const atrrName = keys[i];  // This is the PREFIXED name (e.g., "@_class")

        // Strip prefix for matcher path (for isArray callback)
        const rawAttrName = atrrName.startsWith(options.attributeNamePrefix)
          ? atrrName.substring(options.attributeNamePrefix.length)
          : atrrName;

        // For attributes, we need to create a temporary path
        // Pass jPath string or matcher based on options.jPath setting
        const jPathOrMatcher = options.jPath
          ? readonlyMatcher.toString() + "." + rawAttrName
          : readonlyMatcher;

        if (options.isArray(atrrName, jPathOrMatcher, true, true)) {
          obj[atrrName] = [attrMap[atrrName]];
        } else {
          obj[atrrName] = attrMap[atrrName];
        }
      }
    }
  }

  function isLeafTag(obj, options) {
    const { textNodeName } = options;
    const propCount = Object.keys(obj).length;

    if (propCount === 0) {
      return true;
    }

    if (
      propCount === 1 &&
      (obj[textNodeName] || typeof obj[textNodeName] === "boolean" || obj[textNodeName] === 0)
    ) {
      return true;
    }

    return false;
  }

  /* global Uint8Array */

  class XMLParser {

      constructor(options) {
          this.externalEntities = {};
          this.options = buildOptions(options);

      }
      /**
       * Parse XML dats to JS object 
       * @param {string|Uint8Array} xmlData 
       * @param {boolean|Object} validationOption 
       */
      parse(xmlData, validationOption) {
          if (typeof xmlData !== "string" && xmlData.toString) {
              if (xmlData instanceof Uint8Array &&
                  !(typeof Buffer !== "undefined" && Buffer.isBuffer(xmlData))) {
                  xmlData = new TextDecoder("utf-8", { ignoreBOM: true }).decode(xmlData);
              } else {
                  xmlData = xmlData.toString();
              }
          } else if (typeof xmlData !== "string") {
              throw new Error("XML data is accepted in String or Bytes[] form.")
          }

          if (validationOption) {
              if (validationOption === true) validationOption = {}; //validate with default options

              const result = validate(xmlData, validationOption);
              if (result !== true) {
                  throw Error(`${result.err.msg}:${result.err.line}:${result.err.col}`)
              }
          }
          const orderedObjParser = new OrderedObjParser(this.options, this.externalEntities);
          // orderedObjParser.entityDecoder.setExternalEntities(this.externalEntities);
          const orderedResult = orderedObjParser.parseXml(xmlData);
          if (this.options.preserveOrder || orderedResult === undefined) return orderedResult;
          else return prettify(orderedResult, this.options, orderedObjParser.matcher, orderedObjParser.readonlyMatcher);
      }

      /**
       * Add Entity which is not by default supported by this library
       * @param {string} key 
       * @param {string} value 
       */
      addEntity(key, value) {
          if (value.indexOf("&") !== -1) {
              throw new Error("Entity value can't have '&'")
          } else if (key.indexOf("&") !== -1 || key.indexOf(";") !== -1) {
              throw new Error("An entity must be set without '&' and ';'. Eg. use '#xD' for '&#xD;'")
          } else if (value === "&") {
              throw new Error("An entity with value '&' is not permitted");
          } else {
              this.externalEntities[key] = value;
          }
      }

      /**
       * Returns a Symbol that can be used to access the metadata
       * property on a node.
       * 
       * If Symbol is not available in the environment, an ordinary property is used
       * and the name of the property is here returned.
       * 
       * The XMLMetaData property is only present when `captureMetaData`
       * is true in the options.
       */
      static getMetaDataSymbol() {
          return XmlNode.getMetaDataSymbol();
      }
  }

  // Returns the values of all keys whose local name (the part after any
  // namespace prefix) is ``name``, as a flat array of objects.
  function childrenByLocalName(obj, name) {
    var result = [];
    if (obj === null || typeof obj !== "object") {
      return result;
    }
    Object.keys(obj).forEach(function(key) {
      if (key.split(":").pop() === name) {
        result = result.concat(obj[key]);
      }
    });
    return result.filter(d => d !== null && typeof d === "object");
  }

  var nexml_parser = function(xml_string, options) {
    const parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: "",
      parseAttributeValue: true
    });

    var trees = [];

    try {
      const xml = parser.parse(xml_string);

      var nexml = childrenByLocalName(xml, "nexml")[0];
      if (!nexml) {
        return { json: null, error: "no nexml element" };
      }

      // OTU id -> label
      var otu_labels = {};
      childrenByLocalName(nexml, "otus").forEach(function(otus) {
        childrenByLocalName(otus, "otu").forEach(function(otu) {
          if (otu.label !== undefined) {
            otu_labels[otu.id] = String(otu.label);
          }
        });
      });

      childrenByLocalName(nexml, "trees").forEach(function(trees_block) {
        childrenByLocalName(trees_block, "tree").forEach(function(nexml_tree) {
          var node_list = childrenByLocalName(nexml_tree, "node"),
            edge_list = childrenByLocalName(nexml_tree, "edge");
          if (node_list.length === 0) {
            return;
          }
          var node_hash = node_list.reduce(function(a, b) {
              b.edges = [];
              b.name =
                b.otu !== undefined && b.otu in otu_labels
                  ? otu_labels[b.otu]
                  : String(b.id);
              a[b.id] = b;
              return a;
            }, {}),
            roots = node_list.filter(d => d.root),
            targets = new Set(edge_list.map(edge => edge.target)),
            // without a root flag, the one node no edge points at is the root
            unreferenced = node_list.filter(d => !targets.has(d.id)),
            root_id = roots.length > 0
              ? roots[0].id
              : unreferenced.length === 1 ? unreferenced[0].id : node_list[0].id;
          node_hash[root_id].name = "root";

          edge_list.forEach(function(edge) {
            node_hash[edge.source].edges.push(edge);
          });

          function parseNexml(node, index) {
            if (node.edges) {
              node.children = node.edges
                .filter(edge => edge.target in node_hash)
                .map(function(edge) {
                  var child = node_hash[edge.target];
                  child.attribute =
                    edge.length === undefined ? "" : String(edge.length);
                  return child;
                });
              node.children.forEach(parseNexml);
              node.annotation = "";
            }
          }

          parseNexml(node_hash[root_id]);
          trees.push(node_hash[root_id]);
        });
      });
    } catch {
      return { json: null, error: "could not parse nexml" };
    }

    return {
      json: trees[0] || null,
      error: trees.length > 0 ? null : "no trees"
    };
  };

  // These methods are part of the Phylotree object

  function lengthAttr(l) {
    return l === null || l === undefined ? null : String(l);
  }

  function graftANode(graftAt, newChild, newParent, lengths) {

    let nodes = this.nodes.descendants();

    if (graftAt.parent) {

      let nodeIndex = nodes.indexOf(graftAt);

      if (nodeIndex >= 0) {

        let parentIndex = graftAt.parent.children.indexOf(graftAt);

        let newSplit = hierarchy({
            name: newParent,
            attribute: lengths ? lengthAttr(lengths[2]) : null,
            original_child_order: graftAt.data["original_child_order"]
          }),
          newNode = hierarchy({
            name: newChild,
            attribute: lengths ? lengthAttr(lengths[1]) : null,
            original_child_order: 2
          });

        newSplit.parent = graftAt.parent;
        newNode.parent = newSplit;
        newSplit["children"] = [graftAt, newNode];
        graftAt["parent"].children[parentIndex] = newSplit;
        graftAt.parent = newSplit;
        graftAt.data["attribute"] = lengths ? lengthAttr(lengths[0]) : null;
        graftAt.data["original_child_order"] = 1;

        this.update(this.nodes);
      }
    }

    return this;

  }

  function addChild(parent, child) {

    child.parent = parent;

    if(parent.children) {
      parent.children.push(child);
    } else {
      parent["children"] = [child];
    }

    return parent;

  }

  function createNode(name, lengths) {

    return hierarchy({
      name: name,
      attribute: lengths ? lengths[1] : null
    });

  }

  /**
   * Delete a given node.
   *
   * @param {Node} The node to be deleted, or the index of such a node.
   * @returns The current ``phylotree``.
   */
  function deleteANode(index) {
    let nodes = this.nodes.descendants();

    if (typeof index != "number") {
      return this.deleteANode(nodes.indexOf(index));
    }

    if (index > 0 && index < nodes.length) {
      let node = nodes[index];

      if (node.parent) {
        // can only delete nodes that are not the root
        let delete_me_idx = node.parent.children.indexOf(node);

        if (delete_me_idx >= 0) {
          if (node.children) {
            node.children.forEach(function(d) {
              d["original_child_order"] = node.parent.children.length;
              node.parent.children.push(d);
              d.parent = node.parent;
            });
          }

          if (node.parent.children.length > 2) {
            node.parent.children.splice(delete_me_idx, 1);
          } else {
            let sibling = node.parent.children[1 - delete_me_idx];

            if (node.parent.parent) {
              node.parent.parent.children[
                node.parent.parent.children.indexOf(node.parent)
              ] = sibling;
              sibling.parent = node.parent.parent;
            } else {
              // the parent is the root: lift the sibling's children, or keep a
              // leaf sibling as the sole child
              let root = node.parent;
              if (!sibling) {
                delete root.children;
              } else if (sibling.children) {
                root.children = sibling.children;
                root.children.forEach(function(d) {
                  d.parent = root;
                });
              } else {
                root.children = [sibling];
              }
            }
          }

          this.update(this.nodes);
        }
      }
    }

    return this;
  }

  /**
   * Get the tips of the tree
   * @returns {Array} Nodes in the current ``phylotree``.
   * @example
   * // Get all leaf nodes from a tree
   * const tree = new Phylotree("((A:0.1,B:0.2):0.05,C:0.3);");
   * const tips = tree.getTips();
   * console.log(tips.map(tip => tip.data.name)); // ["A", "B", "C"]
   * 
   * @example
   * // Count the number of taxa in the tree
   * const numTaxa = tree.getTips().length;
   * console.log(`Tree has ${numTaxa} taxa`);
   */
  function getTips() {
    // get all nodes that have no nodes
    return ___namespace.filter(this.nodes.descendants(), n => {
      return !___namespace.has(n, "children");
    });
  }

  /**
   * Get the internal nodes of the tree
   * @returns {Array} Nodes in the current ``phylotree``.
   */
  function getInternals() {
    // get all nodes that have no nodes
    return ___namespace.filter(this.nodes.descendants(), n => {
      return ___namespace.has(n, "children");
    });
  }


  /**
   * Get the root node.
   *
   * @returns the current root node of the ``phylotree``.
   */
  function getRootNode() {
    return this.nodes;
  }

  /**
   * Get an array of all nodes.
   * @returns {Array} Nodes in the current ``phylotree``.
   */
  function getNodes() {
    return this.nodes;
  }

  /**
   * Get a node by name.
   *
   * @param {String} name Name of the desired node.
   * @returns {Node} Desired node.
   * @example
   * // Find a specific node by name
   * const tree = new Phylotree("((A:0.1,B:0.2):0.05,C:0.3);");
   * const nodeA = tree.getNodeByName("A");
   * console.log(nodeA.data.name); // "A"
   * 
   * @example
   * // Check if a node exists and get its branch length
   * const nodeB = tree.getNodeByName("B");
   * if (nodeB) {
   *   console.log(`Node B has branch length: ${nodeB.data.attribute}`);
   * }
   */
  function getNodeByName(name) {
    return ___namespace.filter(this.nodes.descendants(), d => {
      return d.data.name == name;
    })[0];
  }

  /**
   * Add attributes to nodes. New attributes will be placed in the
   * ``annotations`` key of any nodes that are matched.
   *
   * @param {Object} attributes An object whose keys are the names of nodes
   * to modify, and whose values are the new attributes to add.
   * @example
   * // Add species information to nodes
   * const tree = new Phylotree(newick);
   * tree.assignAttributes({
   *   "Human": { species: "Homo sapiens", host: "human" },
   *   "Chimp": { species: "Pan troglodytes", host: "chimpanzee" }
   * });
   * 
   * @example
   * // Add selection categories for visualization
   * tree.assignAttributes({
   *   "foreground_1": { category: "foreground", color: "red" },
   *   "foreground_2": { category: "foreground", color: "red" },
   *   "background_1": { category: "background", color: "blue" }
   * });
   */
  function assignAttributes(attributes) {
    //return nodes;
    // add annotations to each matching node
    ___namespace.each(this.nodes.descendants(), function(d) {
      if (d.data && (d.data.name in attributes)) {
        d["annotations"] = attributes[d.data.name];
      }
    });
  }

  /**
   * Determine if a given node is a leaf node.
   *
   * @param {Node} A node in a tree.
   * @returns {Bool} Whether or not the node is a leaf node.
   */
  function isLeafNode(node) {
    return !___namespace.has(node, "children")
  }

  /**
   * Update a given key name in each node.
   *
   * @param {String} old_key The old key name.
   * @param {String} new_key The new key name.
   * @returns The current ``this``.
   */
  function updateKeyName(old_key, new_key) {
    this.nodes.each(function(n) {
      if (old_key in n) {
        if (new_key) {
          n[new_key] = n[old_key];
        }
        delete n[old_key];
      }
    });

    return this;
  }

  function clearInternalNodes(respect) {
    if (!respect) {
      this.nodes.each(d => {
        if (!isLeafNode(d)) {

          // TODO: Move away from storing attribute data as root (BREAKS occasionally with d3>3)
          d[this.selection_attribute_name] = false;

          if(!d.data.traits) {
            d.data.traits = {};
          }
          d.data.traits[this.selection_attribute_name] = d[this.selection_attribute_name];

        }
      });
    }
  }

  /**
   * Select all descendents of a given node, with options for selecting
   * terminal/internal nodes.
   *
   * @param {Node} node The node whose descendents should be selected.
   * @param {Boolean} terminal Whether to include terminal nodes.
   * @param {Boolean} internal Whther to include internal nodes.
   * @returns {Array} An array of selected nodes.
   * @example
   * // Select all descendants of an internal node
   * const tree = new Phylotree("(((A,B)AB,(C,D)CD)ABCD,E);");
   * const internalNode = tree.getNodeByName("ABCD");
   * const allDescendants = tree.selectAllDescendants(internalNode, true, true);
   * console.log(allDescendants.map(n => n.data.name)); // ["AB", "A", "B", "CD", "C", "D"]
   * 
   * @example
   * // Select only terminal descendants (tips in a clade)
   * const cladeTips = tree.selectAllDescendants(internalNode, true, false);
   * console.log(cladeTips.map(n => n.data.name)); // ["A", "B", "C", "D"]
   * 
   * @example
   * // Select only internal descendants
   * const cladeInternals = tree.selectAllDescendants(internalNode, false, true);
   * console.log(cladeInternals.map(n => n.data.name)); // ["AB", "CD"]
   */
  function selectAllDescendants$1(node, terminal, internal) {

    let selection = [];

    function sel(d) {
      if (isLeafNode(d)) {
        if (terminal) {
          if (d != node) selection.push(d);
        }
      } else {
        if (internal) {
          if (d != node) selection.push(d);
        }
        d.children.forEach(sel);
      }
    }

    sel(node);
    return selection;
  }

  var node_operations = /*#__PURE__*/Object.freeze({
    __proto__: null,
    addChild: addChild,
    assignAttributes: assignAttributes,
    clearInternalNodes: clearInternalNodes,
    createNode: createNode,
    deleteANode: deleteANode,
    getInternals: getInternals,
    getNodeByName: getNodeByName,
    getNodes: getNodes,
    getRootNode: getRootNode,
    getTips: getTips,
    graftANode: graftANode,
    isLeafNode: isLeafNode,
    selectAllDescendants: selectAllDescendants$1,
    updateKeyName: updateKeyName
  });

  /**
   * Parses a Newick string into an equivalent JSON representation that is
   * suitable for consumption by ``hierarchy``.
   *
   * Optionally accepts bootstrap values. Currently supports Newick strings with or without branch lengths,
   * as well as tagged trees such as
   *  ``(a,(b{TAG},(c{TAG},d{ANOTHERTAG})))``
   *
   * @param {String} nwk_str - A string representing a phylogenetic tree in Newick format.
   * @param {Object} bootstrap_values.
   * @returns {Object} An object with keys ``json`` and ``error``.
   * @example
   * // Parse a simple Newick tree with branch lengths
   * const newick = "((A:0.1,B:0.2):0.05,C:0.3);";
   * const result = newickParser(newick);
   * if (result.error) {
   *   console.error("Parse error:", result.error);
   * } else {
   *   console.log("Parsed tree:", result.json);
   * }
   * 
   * @example
   * // Parse tree with tagged branches
   * const taggedNewick = "((A:0.1,B{Foreground}:0.2){Foreground}:0.05,C:0.3);";
   * const result = newickParser(taggedNewick);
   * // Tagged branches will have annotation properties
   * 
   * @example
   * // Parse tree with custom delimiters
   * const nhxNewick = "((A:0.1,B:0.2[&&NHX:S=species1:D=Y]):0.05,C:0.3);";
   * const result = newickParser(nhxNewick, {
   *   left_delimiter: '[',
   *   right_delimiter: ']'
   * });
   */

  function newickParser(nwk_str, options={}) {

    if (typeof nwk_str !== "string" || !nwk_str.trim().length) {
      return { json: null, error: "empty or non-string newick" };
    }

    const int_or_float = /^-?\d+(\.\d+)?$/,
      reserved_keys = [
        "name",
        "attribute",
        "children",
        "annotation",
        "bootstrap_values",
        "original_child_order"
      ];
    let left_delimiter = options.left_delimiter ||  '{',
      right_delimiter = options.right_delimiter ||  '}';
    let clade_stack = [];

    function addNewTreeLevel() {
      let new_level = {
        name: null
      };

      let the_parent = clade_stack[clade_stack.length - 1];

      if (!("children" in the_parent)) {
        the_parent["children"] = [];
      }

      clade_stack.push(new_level);

      the_parent["children"].push(clade_stack[clade_stack.length - 1]);

      clade_stack[clade_stack.length - 1]["original_child_order"] =
        the_parent["children"].length;
    }

    function finishNodeDefinition() {

      let this_node = clade_stack.pop();

      this_node["name"] = current_node_name;

      if ("children" in this_node) {
        if (current_node_name.length) {
          this_node["bootstrap_values"] = current_node_name;
        }
      } else {
        this_node["name"] = current_node_name;
      }

      this_node["attribute"] = current_node_attribute;
      if(left_delimiter == "[" && current_node_annotation.includes("&&NHX")) {
        current_node_annotation
          .split(':')
          .slice(1)
          .forEach(annotation => {
            const [key, value] = annotation.split('=');
            const node_key = reserved_keys.includes(key) ? "nhx_" + key : key;
            this_node[node_key] = int_or_float.test(value) ? +value : value;
          });
        this_node["annotation"] = "";
      } else {
        this_node["annotation"] = current_node_annotation;
      }

      current_node_name = "";
      current_node_attribute = "";
      current_node_annotation = "";
    }

    function generateError(location) {
      return {
        json: null,
        error:
          "Unexpected '" +
          nwk_str[location] +
          "' in '" +
          nwk_str.substring(location - 20, location + 1) +
          "[ERROR HERE]" +
          nwk_str.substring(location + 1, location + 20) +
          "'"
      };
    }

    let automaton_state = 0;
    let current_node_name = "";
    let current_node_attribute = "";
    let current_node_annotation = "";
    let quote_delimiter = null;

    let name_quotes = {
      "'": 1,
      '"': 1
    };

    let tree_json = {
      name: "root"
    };

    clade_stack.push(tree_json);

    var space = /\s/;

    for (var char_index = 0; char_index < nwk_str.length; char_index++) {
      try {
        var current_char = nwk_str[char_index];
        switch (automaton_state) {
          case 0: {
            // look for the first opening parenthesis
            if (current_char == "(") {
              addNewTreeLevel();
              automaton_state = 1; // expecting node name
            }
            break;
          }
          case 1: // name
          case 3: {
            // branch length
            // reading name
            if (current_char == ":") {
              automaton_state = 3;
            } else if (current_char == "," || current_char == ")") {
              try {
                finishNodeDefinition();
                automaton_state = 1;
                if (current_char == ",") {
                  addNewTreeLevel();
                }
              } catch (e) {
                return generateError(char_index);
              }
            } else if (current_char == "(") {
              if (current_node_name.length > 0) {
                return generateError(char_index);
              } else {
                addNewTreeLevel();
              }
            } else if (current_char in name_quotes) {
              if (
                automaton_state == 1 &&
                current_node_name.length === 0 &&
                current_node_attribute.length === 0 &&
                current_node_annotation.length === 0
              ) {
                automaton_state = 2;
                quote_delimiter = current_char;
                continue;
              }
              return generateError(char_index);
            } else {
              if (current_char == left_delimiter) {
                if (current_node_annotation.length) {
                  return generateError(char_index);
                } else {
                  automaton_state = 4;
                }
              } else {
                if (automaton_state == 3) {
                  if (current_char == ";") {
                    // semicolon terminates tree definition
                    char_index = nwk_str.length;
                    break;
                  }
                  current_node_attribute += current_char;
                } else {
                  if (space.test(current_char)) {
                    continue;
                  }
                  if (current_char == ";") {
                    // semicolon terminates tree definition
                    char_index = nwk_str.length;
                    break;
                  }
                  current_node_name += current_char;
                }
              }
            }

            break;
          }
          case 2: {
            // inside a quoted expression
            if (current_char == quote_delimiter) {
              if (char_index < nwk_str.length - 1) {
                if (nwk_str[char_index + 1] == quote_delimiter) {
                  char_index++;
                  current_node_name += quote_delimiter;
                  continue;
                }
              }
              quote_delimiter = 0;
              automaton_state = 1;
              continue;
            } else {
              current_node_name += current_char;
            }
            break;
          }
          case 4: {
            // inside a comment / attribute
            if (current_char == right_delimiter) {
              automaton_state = 3;
            } else {
              if (current_char == left_delimiter) {
                return generateError(char_index);
              }
              current_node_annotation += current_char;
            }
            break;
          }
        }
      } catch (e) {
        return generateError(char_index);
      }
    }

    if (clade_stack.length != 1) {
      return generateError(nwk_str.length - 1);
    }

    // label and length following the final ')' belong to the root
    if (current_node_name.length) {
      tree_json["name"] = current_node_name;
    }
    if (current_node_attribute.length) {
      tree_json["attribute"] = current_node_attribute;
    }

    return {
      json: tree_json,
      error: null
    };
  }

  /**
   * Return Newick string representation of a phylotree.
   *
   * @param {Function} annotator - Function to apply to each node, determining
   * what label is written (optional).
   * @param {Node} node - start at this node (default == root)
   * @returns {String} newick - Phylogenetic tree serialized as a Newick string.
   * @example
   * // Export tree to basic Newick format
   * const tree = new Phylotree(newick);
   * const exportedNewick = tree.getNewick();
   * console.log(exportedNewick); // "((A:0.1,B:0.2):0.05,C:0.3);"
   * 
   * @example
   * // Export with custom node annotations
   * const annotatedNewick = tree.getNewick(function(node) {
   *   if (node.data.selected) {
   *     return "{SELECTED}";
   *   }
   *   return "";
   * });
   * 
   * @example
   * // Export a subtree starting from a specific node
   * const nodeOfInterest = tree.getNodeByName("A");
   * const subtreeNewick = tree.getNewick(null, nodeOfInterest);
   */


  function getNewick(annotator, root) {
    let self = this;

    if (!annotator) annotator = d => '';

    // A node is written if it is shown and is either a leaf or has at least
    // one written descendant.
    function isWritten(n) {
      if (n.notshown) return false;
      return isLeafNode(n) || n.children.some(isWritten);
    }

    function nodeDisplay(n) {
      // Skip the node if it is hidden
      if (!isWritten(n)) return;

      if (!isLeafNode(n)) {
        element_array.push("(");
        n.children.filter(isWritten).forEach(function(d, i) {
          if (i) {
            element_array.push(",");
          }
          nodeDisplay(d);
        });
        element_array.push(")");
      }

      if(n.data.name !== 'root' || n.parent) {
        const node_label = String(n.data.name ?? '').replaceAll("'", "''");

        // Surround the entire string with single quotes if it contains any
        // non-alphanumeric characters.
        if (/\W/.test(node_label)) {
          element_array.push("'" + node_label + "'");
        } else {
          element_array.push(node_label);
        }
      }
      element_array.push(annotator(n));

      let bl = self.branch_length_accessor(n);

      if (bl !== undefined) {
        element_array.push(":" + bl);
      }
    }

    let element_array = [];
    annotator = annotator || "";
    nodeDisplay(root || this.nodes);

    return element_array.join("")+";";
  }

  /**
   * Generate Newick string with selection tags.
   *
   * @param {Object} options - Configuration options.
   * @param {string} [options.tag='Foreground'] - Tag name for selected nodes (single selection mode).
   * @param {boolean} [options.multiSet=false] - Use multi-set mode tags (uses set names as tags).
   * @returns {string} Tagged Newick string.
   * @example
   * // Basic tagged output (uses selection state)
   * const tagged = tree.getTaggedNewick();
   * // Returns: "((A{Foreground}:0.1,B:0.2):0.05,C{Foreground}:0.3);"
   *
   * @example
   * // Custom tag name
   * const tagged = tree.getTaggedNewick({ tag: 'TEST' });
   * // Returns: "((A{TEST}:0.1,B:0.2):0.05,C{TEST}:0.3);"
   *
   * @example
   * // Multi-set mode (uses set names as tags)
   * const tagged = tree.getTaggedNewick({ multiSet: true });
   * // Returns: "((A{TEST}:0.1,B{REFERENCE}):0.2,C{TEST}:0.3);"
   */
  function getTaggedNewick(options = {}) {
    const tag = options.tag || 'Foreground';
    const multiSet = options.multiSet || false;

    // Get selection attribute name from display if available
    const selectionAttr = this.display
      ? this.display.selection_attribute_name
      : 'selected';

    // Get selection sets from display if in multi-set mode
    this.display ? this.display._selectionSets : null;

    const annotator = (node) => {
      if (multiSet && node._selectionSet) {
        // Multi-set mode: use set name as tag
        return `{${node._selectionSet}}`;
      } else if (node[selectionAttr]) {
        // Single selection mode: use configured tag
        return `{${tag}}`;
      }
      return '';
    };

    return this.getNewick(annotator);
  }

  function parseAnnotations (buf) {

    let str = buf;
    let index = str.search(/BEGIN\s+DATA\s*;/i);

    if(index < 0) {
      return { 'dimensions' : {}, 'format' : { symbols : [] }, 'matrix' : {} };
    }

    let data = str.slice(index);

    index = data.toUpperCase().indexOf('END;');
    let data_str = index < 0 ? data : data.slice(0, index);

    // split on semicolon
    data = ___namespace.map(data_str.split(';'), d => { return d.trim() } );

    // turn "KEY=value KEY=value" into an object with lower case keys
    const toObject = line => {
      return ___namespace.object(___namespace.map(___namespace.compact(___namespace.rest(line.split(/\s+/))), d => {
        let pair = d.split('=');
        return [pair[0].toLowerCase(), pair[1]];
      }));
    };

    // get dimensions
    let dimensions = ___namespace.filter(data, d => {return d.toUpperCase().startsWith('DIMENSION')});
    dimensions = dimensions.length ? toObject(dimensions[0]) : {};

    // get formats
    let format = ___namespace.filter(data, d => {return d.toUpperCase().startsWith('FORMAT')});
    format = format.length ? toObject(format[0]) : {};
    format.symbols = ___namespace.reject((format.symbols || '').split(""), d => d=='"');

    // get character matrix
    let matrix = ___namespace.filter(data, d => {return d.toUpperCase().startsWith('MATRIX')});
    matrix = matrix.length ? matrix[0].split('\n') : [];
    matrix = ___namespace.object(___namespace.filter(___namespace.map(___namespace.rest(matrix), d=> { return ___namespace.compact(d.split(/\s+/)) }), d => d.length > 1));

    // create all possible states for matrix
    matrix = ___namespace.mapObject(matrix, (v,k) => {

      if(v == '?') {
        return format.symbols
      }
      else {
        return Array(v)
      }

    });

    return { 'dimensions' : dimensions, 'format' : format, 'matrix' : matrix }

  }

  /**
   *  Loads annotations from a nexus-formatted buffer and annotates existing tree
   *  nodes appropriately.
   *
   * @param {Object} tree - Instatiated phylotree
   * @param {String} NEXUS string
   * @returns {Object} Annotations
   */
  function loadAnnotations(tree, label, annotations) {

    // if filename, then load from filesystem
    ___namespace.each(tree.getTips(), d => { d.data[label] = annotations.matrix[d.data.name]; });

    // decorate nodes with annotations

  }

  // Removes surrounding single or double quotes from a NEXUS token
  function unquote(token) {
    // a single-quoted label escapes a quote by doubling it; strip one layer only
    if (/^'.*'$/.test(token)) {
      return token.slice(1, -1).replace(/''/g, "'");
    }
    return token.replace(/^"(.*)"$/, '$1');
  }

  // Split on `sep` wherever it is not inside a 'quoted label' ('' escapes a
  // quote) or a [comment].
  function splitOutside(str, sep) {
    let parts = [], current = '', quoted = false, comment = 0;
    for (let i = 0; i < str.length; i++) {
      let c = str[i];
      if (quoted) {
        if (c === "'") {
          if (str[i + 1] === "'") { current += c; i++; }
          else { quoted = false; }
        }
      } else if (comment) {
        if (c === ']') comment--;
        else if (c === '[') comment++;
      } else if (c === "'") {
        quoted = true;
      } else if (c === '[') {
        comment = 1;
      } else if (c === sep) {
        parts.push(current);
        current = '';
        continue;
      }
      current += c;
    }
    parts.push(current);
    return parts;
  }

  // Remove [comments] (nested ones included) outside 'quoted labels'.
  function stripComments(str) {
    let out = '', quoted = false, comment = 0;
    for (let i = 0; i < str.length; i++) {
      let c = str[i];
      if (comment) {
        if (c === ']') comment--;
        else if (c === '[') comment++;
        continue;
      }
      if (quoted) {
        if (c === "'") {
          if (str[i + 1] === "'") { out += "''"; i++; continue; }
          quoted = false;
        }
      } else if (c === "'") {
        quoted = true;
      } else if (c === '[') {
        comment = 1;
        continue;
      }
      out += c;
    }
    return out;
  }

  function loadTree(buf, options) {

    // if filename, then load from filesystem
    // Parse first tree from NEXUS file and send to newickParser

    let str = buf;

    // Get TREE block
    let index = str.search(/BEGIN\s+TREES\s*;/i);

    if(index < 0) {
      return { json: null, error: 'no TREES block' };
    }

    // Statements are separated by semicolons outside quotes and [comments];
    // the block ends at the END statement
    let statements = [];
    for (let statement of splitOutside(str.slice(index), ';')) {
      // a statement may be preceded by [comments]
      statement = statement.replace(/^(\s*\[[^\]]*\])+/, '').trim();
      if (/^END(BLOCK)?$/i.test(statement)) {
        break;
      }
      statements.push(statement);
    }

    let tree = ___namespace.find(statements, d => { return /^TREE\s/i.test(d) });

    if(!tree) {
      return { json: null, error: 'no tree in TREES block' };
    }

    // Map translate tokens to names
    let translate = {};
    let translate_statement = ___namespace.find(statements, d => { return /^TRANSLATE\s/i.test(d) });

    if(translate_statement) {
      ___namespace.each(splitOutside(translate_statement.replace(/^TRANSLATE\s+/i, ''), ','), d => {
        let tokens = d.trim().split(/\s+/);
        if(tokens.length > 1) {
          translate[tokens[0]] = unquote(tokens.slice(1).join(' '));
        }
      });
    }

    // NEXUS comments are [...]: unless the caller asked for [ ] annotations,
    // drop them, so that commas inside BEAST or MrBayes comments
    // ([&height_95%_HPD={0.5,1.5}]) are not read as new nodes
    let parser_options = options || {};
    let newick = tree;
    if (parser_options.left_delimiter !== "[") {
      newick = stripComments(newick);
    }

    // Identify start of newick string
    let result = newickParser(newick + ';', parser_options);

    if(result.json && !___namespace.isEmpty(translate)) {
      let translateTips = node => {
        if(node.children && node.children.length) {
          ___namespace.each(node.children, translateTips);
        }
        else if(___namespace.has(translate, node.name)) {
          node.name = translate[node.name];
        }
      };
      translateTips(result.json);
    }

    return result;

  }

  var nexus = /*#__PURE__*/Object.freeze({
    __proto__: null,
    default: loadTree,
    loadAnnotations: loadAnnotations,
    parseAnnotations: parseAnnotations
  });

  // Changes XML to JSON
  // Modified version from here: http://davidwalsh.name/convert-xml-json
  function xmlToJson(xml) {

    // Create the return object
    var obj = {};

    if (xml.nodeType == 1) { // element
      // do attributes
      if (xml.attributes.length > 0) {
      obj["@attributes"] = {};
        for (var j = 0; j < xml.attributes.length; j++) {
          var attribute = xml.attributes.item(j);
          obj["@attributes"][attribute.nodeName] = attribute.nodeValue;
        }
      }
    } else if (xml.nodeType == 3) { // text
      obj = xml.nodeValue;
    }

    // do children
    // If just one text node inside
    if (xml.hasChildNodes() && xml.childNodes.length === 1 && xml.childNodes[0].nodeType === 3) {
      obj = xml.childNodes[0].nodeValue;
    }
    else if (xml.hasChildNodes()) {
      for(var i = 0; i < xml.childNodes.length; i++) {
        var item = xml.childNodes.item(i);
        var nodeName = item.nodeName;
        if (typeof(obj[nodeName]) == "undefined") {
          obj[nodeName] = xmlToJson(item);
        } else {
          if (typeof(obj[nodeName].push) == "undefined") {
            var old = obj[nodeName];
            obj[nodeName] = [];
            obj[nodeName].push(old);
          }
          obj[nodeName].push(xmlToJson(item));
        }
      }
    }
    return obj;
  }

  // Converts the output of fast-xml-parser (attributes prefixed with "@_") to
  // the same shape as xmlToJson, so both XML paths can share the code below.
  function normalizeParsed(value) {
    if (Array.isArray(value)) {
      return value.map(normalizeParsed);
    }
    if (value !== null && typeof value === "object") {
      var obj = {};
      Object.keys(value).forEach(function(key) {
        if (key.indexOf("@_") === 0) {
          obj["@attributes"] = obj["@attributes"] || {};
          obj["@attributes"][key.slice(2)] = String(value[key]);
        } else {
          obj[key] = normalizeParsed(value[key]);
        }
      });
      if (Object.keys(obj).length === 1 && "#text" in obj) {
        return obj["#text"];
      }
      return obj;
    }
    return value === null || value === undefined ? "" : String(value);
  }

  var phyloxml_parser = function(xml, options) {

    function parsePhyloxml(node, index) {
      // a lone self-closing <clade/> parses as "", which is still a child
      if (node.clade !== undefined && node.clade !== null) {
        if (!Array.isArray(node.clade)) {
          node.clade = [node.clade];
        }
        node.clade = node.clade.map(function(child) {
          return child !== null && typeof child === "object" ? child : {};
        });
        node.clade.forEach(parsePhyloxml);
        node.children = node.clade;
        delete node.clade;
      }

      node.annotation = 1;

      var attributes = node["@attributes"] || {},
        branch_length = attributes.branch_length;
      if (branch_length === undefined) {
        branch_length = node.branch_length;
      }
      if (typeof branch_length === "string" && branch_length.trim().length) {
        node.attribute = branch_length.trim();
      }

      var name = typeof node.name === "string" ? node.name : "";
      if (
        node.taxonomy &&
        typeof node.taxonomy === "object" &&
        typeof node.taxonomy.scientific_name === "string"
      ) {
        name = node.taxonomy.scientific_name;
      }
      node.name = name;

      node.annotation = "";

    }

    var tree_json;

    try {
      if (typeof xml === "string") {
        if (typeof DOMParser !== "undefined") {
          const parser = new DOMParser();
          xml = xmlToJson(parser.parseFromString(xml, "text/xml"));
        } else {
          const parser = new XMLParser({
            ignoreAttributes: false,
            attributeNamePrefix: "@_",
            parseTagValue: false,
            parseAttributeValue: false
          });
          xml = normalizeParsed(parser.parse(xml));
        }
      } else {
        xml = xmlToJson(xml);
      }
    } catch {
      return { json: null, error: "could not parse phyloxml" };
    }

    var phylogeny = xml && xml.phyloxml && xml.phyloxml.phylogeny;
    if (Array.isArray(phylogeny)) {
      phylogeny = phylogeny[0];
      console.warn("PhyloXML files with multiple phylogenies are not currently supported. Only the first phylogeny will be loaded.");
    }
    if (!phylogeny || typeof phylogeny !== "object") {
      return { json: null, error: "no phylogeny" };
    }
    tree_json = phylogeny.clade;
    if (Array.isArray(tree_json)) {
      tree_json = tree_json[0];
    }
    if (!tree_json || typeof tree_json !== "object") {
      return { json: null, error: "no clade" };
    }
    parsePhyloxml(tree_json);
    tree_json.name = "root";

    return {
      json: tree_json,
      error: null
    };
  };

  function beast_parser(newick, options = {}) {
    options = Object.assign({}, options);
    options.left_delimiter = '[';
    options.right_delimiter = ']';
    const parsed_newick = newickParser(newick, options);
    if (!parsed_newick.json) {
      return parsed_newick;
    }
    function parseBeastNode(node) {
      if(node.annotation) {
        node.beast = {};
        const tokens = node.annotation.split(/=|,|{|}/)
          .filter(token => token);
        for(var i = 0; i < tokens.length; i+=2) {
          let key = tokens[i].replace(/&|%/g, '');
          if(/[a-df-zA-DF-Z]+/.test(tokens[i+2])) {
            node.beast[key] = +tokens[i+1];
          } else {
            node.beast[key] = [+tokens[i+1], +tokens[i+2]];
            i++;
          }
        }
      }
      node.annotation = undefined;
      if(node.children) {
        node.children.forEach(parseBeastNode);
      }
    }
    parseBeastNode(parsed_newick.json);
    return parsed_newick;
  }

  /* 
   * A parser must have two fields, the object and
   * options
   */
  var format_registry = {
    nexml: nexml_parser,
    phyloxml: phyloxml_parser,
    nexus : loadTree,
    nwk: newickParser,
    nhx: (nwk, options) =>
      newickParser(
        nwk,
        Object.assign({ left_delimiter: "[", right_delimiter: "]" }, options)
      ),
    beast: beast_parser
  };

  /**
   * Return CSV of nodes sorted by longest branches.
   *
   * @returns {Array} An array of all tips and associated lengths of the form :
   * [{
   *    name : <tip_name>,
   *    length: <tip_length>
   * }, ...]
   */

  function getTipLengths() {

    // Get nodes and branch lengths
    let self = this;
    let tips = self.getTips();

    // Transform to name, attribute key-pair and sort by attribute length, descending
    let toExport = ___namespace.map(tips, d => { return {'name' : d.data.name, 'length' : parseFloat(self.branch_length_accessor(d)) } });
    toExport = ___namespace.sortBy(toExport, d=> -d.length);
    return toExport;
    
    
  }

  function maxParsimony(respect_existing, attr_name) {

    function populateMpMatrix(attr_name, d) {

      d.mp = [
        [0, 0], // score for parent selected / not selected
        [false, false]
      ]; // selected or not

      if (isLeafNode(d)) {

        d.mp[1][0] = d.mp[1][1] = d[attr_name] || false;
        d.mp[0][0] = d.mp[1][0] ? 1 : 0;
        d.mp[0][1] = 1 - d.mp[0][0];

      } else {

        d.children.forEach(pop_mp_mat);

        var s0 = d.children.reduce(function(p, n) {
          return n.mp[0][0] + p;
        }, 0);

        // cumulative children score if this node is 0
        var s1 = d.children.reduce(function(p, n) {
          return n.mp[0][1] + p;
        }, 0);

        // cumulative children score if this node is 1
        // parent = 0

        if (d[attr_name]) {
          // respect selected
          d.mp[0][0] = s1 + 1;
          d.mp[1][0] = true;
          d.mp[0][1] = s1;
          d.mp[1][1] = true;
        } else {
          if (s0 < s1 + 1) {
            d.mp[0][0] = s0;
            d.mp[1][0] = false;
          } else {
            d.mp[0][0] = s1 + 1;
            d.mp[1][0] = true;
          }

          // parent = 1

          if (s1 < s0 + 1) {
            d.mp[0][1] = s1;
            d.mp[1][1] = true;
          } else {
            d.mp[0][1] = s0 + 1;
            d.mp[1][1] = false;
          }
        }
      }
    }

    const pop_mp_mat = ___namespace.partial(populateMpMatrix, attr_name);
    pop_mp_mat(this.nodes);

    this.nodes.each(d => {
      if (d.parent) {
        d.mp = d.mp[1][d.parent.mp ? 1 : 0];
      } else {
        d.mp = d.mp[1][d.mp[0][0] < d.mp[0][1] ? 0 : 1];
      }
    });

    this.display.modifySelection((d, callback) => {
      if (isLeafNode(d.target)) {
        return d.target[attr_name];
      }
      return d.target.mp;
    });

  }

  function postOrder(node, callback, backtrack) {

    let nodes = [node],
      next = [],
      children,
      i,
      n;

    while ((node = nodes.pop())) {
      if (!(backtrack && backtrack(node))) {
        next.push(node), (children = node.children);
        if (children)
          for (i = 0, n = children.length; i < n; ++i) {
            nodes.push(children[i]);
          }
      }
    }

    while ((node = next.pop())) {
      callback(node);
    }

    return node;

  }

  function preOrder(node, callback, backtrack) {
    let nodes = [node],
      children,
      i;

    while ((node = nodes.pop())) {
      if (!(backtrack && backtrack(node))) {
        callback(node), (children = node.children);
        if (children)
          for (i = children.length - 1; i >= 0; --i) {
            nodes.push(children[i]);
          }
      }
    }

    return node;
  }

  function inOrder(node, callback, backtrack) {
    let current,
      next = [node],
      children,
      i,
      n;

    do {
      (current = next.reverse()), (next = []);
      while ((node = current.pop())) {
        if (!(backtrack && backtrack(node))) {
          callback(node), (children = node.children);
          if (children)
            for (i = 0, n = children.length; i < n; ++i) {
              next.push(children[i]);
            }
        }
      }
    } while (next.length);

    return node;
  }

  /**
   * Traverses a tree that represents left-child right-sibling
   * @param {Object} tree -- the phylotree.js tree object 
   * @return {Object} An edge list that represents the original multi-way tree
   *
   */
  function leftChildRightSibling(root) {

    let declareTrueParent = function(n) {

      if(n.children) {
        // left child is the child
        n.children[0].data.multiway_parent = n;

        // right child is the sibling
        if (n.children[1]) {
          n.children[1].data.multiway_parent = n.parent;
        }
      }

    };

    // First decorate each node with its true parent node
    postOrder(root, declareTrueParent);

    // return edge list
    let edge_list = root.descendants().map(n => { 

      let source = n.data.multiway_parent; 
      let name = "unknown";

      if(source) {
        name = source.data.name;
      }

      // In order to get the true name of the infector/infectee, we must traverse
      // the tree from the multiway_parents node.

      return {"source" : n.data.multiway_parent, "target" : n, "name": name } });

    // Construct edge list by new parent-child listing
    return edge_list;

  }

  /**
   * Returns T/F whether every branch in the tree has a branch length
   *
   * @returns {Object} true if  every branch in the tree has a branch length
   */
  function hasBranchLengths() {

    let bl = this.branch_length_accessor;

    if (bl) {
      return ___namespace.every(this.nodes.descendants(), function(node) {
        return !node.parent || !___namespace.isUndefined(bl(node));
      });

    }

    return false;
  }

  /**
   * Returns branch lengths
   *
   * @returns {Array} array of branch lengths
   */
  function getBranchLengths() {

    let bl = this.branch_length_accessor;
    return ___namespace.map(this.nodes.descendants(), node => { return bl(node)});

  }


  function defBranchLengthAccessor(_node, new_length) {

    let _node_data = _node.data;

    let attribute = _node_data["attribute"];

    if (
      typeof attribute === "number" ||
      ((typeof attribute === "string" || Array.isArray(attribute)) &&
        attribute.length)
    ) {

      if(new_length !== undefined && new_length !== null && isFinite(new_length)) {
        _node_data["attribute"] = String(new_length);
      }

      let bl = parseFloat(_node_data["attribute"]);

      if (!isNaN(bl)) {
        return Math.max(0, bl);
      }

    }

    // Allow for empty branch length at the root, which has no branch
    if(!_node.parent) {
      return 0;
    }

    console.warn('Undefined branch length at ' + _node_data.name + '!');

    return undefined;

  }

  /**
   * Get or set branch length accessor.
   *
   * @param {Function} attr Empty if getting, or new branch length accessor if setting.
   * @returns {Object} The branch length accessor if getting, or the current this if setting.
   * @example
   * // Set a custom branch length accessor
   * const tree = new Phylotree(newick);
   * tree.setBranchLength(function(node) {
   *   // Use a transformed branch length
   *   return Math.log(node.data.attribute + 1);
   * });
   * 
   * @example
   * // Set all branch lengths to 1 (equal branch lengths)
   * tree.setBranchLength(function(node) {
   *   return 1;
   * });
   * 
   * @example
   * // Get the current branch length accessor
   * const currentAccessor = tree.setBranchLength();
   */
  function setBranchLength(attr) {
    if (!arguments.length) return this.branch_length_accessor;
    this.branch_length_accessor = attr ? attr : defBranchLengthAccessor;
    this.branch_length = this.branch_length_accessor;
    return this;
  }

  /**
   * Normalizes branch lengths to range [0,1]
   * @returns {Phylotree} The current phylotree instance
   * @example
   * // Normalize all branch lengths to 0-1 range
   * const tree = new Phylotree(newick);
   * tree.normalizeBranchLengths();
   * // Now all branch lengths are between 0 and 1
   * 
   * @example
   * // Useful for comparing trees with different scales
   * const tree1 = new Phylotree(newick1).normalizeBranchLengths();
   * const tree2 = new Phylotree(newick2).normalizeBranchLengths();
   * // Both trees now have comparable branch length scales
   */
  function normalize(attr) {

    let lengths = finiteBranchLengths.call(this);

    const values = ___namespace.map(lengths, (d) => d[1]);
    const max_bl = ___namespace.max(values);
    const min_bl = ___namespace.min(values);

    let scaler = function (x) {
      if (max_bl === min_bl) {
        return max_bl === 0 ? 0 : 1;
      }
      return (x - min_bl)/(max_bl - min_bl);
    };

    return writeBranchLengths.call(this, lengths, scaler);

  }

  // [node, length] for every node with a finite branch length. The root only
  // counts when the input gave it an explicit length, since the accessor
  // reports 0 for a root without one.
  function finiteBranchLengths() {

    let bl = this.branch_length_accessor;

    return ___namespace.filter(
      ___namespace.map(this.nodes.descendants(), (node) => [node, bl(node)]),
      (d) => (d[0].parent || hasOwnLength(d[0])) && Number.isFinite(d[1])
    );

  }

  function hasOwnLength(node) {
    let attribute = node.data.attribute;
    return typeof attribute === "number" ||
      (typeof attribute === "string" && attribute.length > 0);

  }

  // Store scaler(length) in each node's attribute. Lengths a custom accessor
  // reads cannot be written back through it, so they are materialised and the
  // default accessor is restored.
  function writeBranchLengths(lengths, scaler) {

    let custom = this.branch_length_accessor !== defBranchLengthAccessor;

    ___namespace.each(lengths, (d) => {
      let len = scaler(d[1]);
      d[0].data.attribute = String(Number.isFinite(len) ? len : d[1]);
    });

    if (custom) {
      this.setBranchLength(defBranchLengthAccessor);
    }

    return this;

  }


  /**
   * Scales branch lengths using a custom transformation function
   *
   * @param {Function} scale_by Function that transforms each branch length
   * @returns {Phylotree} The current phylotree instance
   * @example
   * // Scale all branch lengths by a constant factor
   * const tree = new Phylotree(newick);
   * tree.scaleBranchLengths(function(length) {
   *   return length * 2; // Double all branch lengths
   * });
   * 
   * @example
   * // Apply logarithmic transformation
   * tree.scaleBranchLengths(function(length) {
   *   return Math.log10(length + 1);
   * });
   * 
   * @example
   * // Convert to time units (assuming substitutions per site)
   * const mutationRate = 1e-8;
   * tree.scaleBranchLengths(function(length) {
   *   return length / mutationRate; // Convert to years
   * });
   */
  function scale(scale_by) {

    return writeBranchLengths.call(this, finiteBranchLengths.call(this), scale_by);

  }

  /**
   * Get or set branch name accessor.
   *
   * @param {Function} attr (Optional) If setting, a function that accesses a branch name
   * from a node.
   * @returns The ``nodeLabel`` accessor if getting, or the current ``this`` if setting.
   */
  function branchName(attr) {
    if (!arguments.length) return this.nodeLabel;
    this.nodeLabel = attr;
    return this;
  }

  /**
  * Reroot the tree on the given node.
  *
  * @param {Node} node Node to reroot on.
  * @param {fraction} if specified, partition the branch not into 0.5 : 0.5, but according to 
                     the specified fraction
                     
  * @returns {Phylotree} The current ``phylotree``.
  * @example
  * // Reroot tree on a specific node
  * const tree = new Phylotree("((A:0.1,B:0.2):0.05,(C:0.3,D:0.1):0.08);");
  * const nodeC = tree.getNodeByName("C");
  * tree.reroot(nodeC);
  * // Tree is now rooted on the branch leading to C
  * 
  * @example
  * // Reroot with custom branch length partitioning
  * const nodeA = tree.getNodeByName("A");
  * tree.reroot(nodeA, 0.3); // 30% of branch length goes to new root
  * 
  * @example
  * // Reroot on midpoint of tree (balance tree)
  * const tips = tree.getTips();
  * const midpoint = tree.computeMidpoint();
  * tree.reroot(midpoint);
  */
  function reroot(node, fraction) {

    /** TODO add the option to root in the middle of a branch */
    if(!(node instanceof hierarchy)) {
     throw new Error('node needs to be an instance of a d3.hierarchy node!');
    }

    // rerooting on the root is a no-op
    if (!node.parent) {
      return this;
    }

    let nodes = this.nodes.copy();

    fraction = fraction !== undefined ? fraction : 0.5;

    if (node.parent) {

      var new_json = hierarchy({
        name: "new_root"
      });
      
      new_json.children = [node.copy()];
      new_json.data.__mapped_bl = undefined;

      nodes.each(n => {
        n.data.__mapped_bl = this.branch_length_accessor(n);
      });

      this.setBranchLength(n => {
        return n.data.__mapped_bl;
      });

      let remove_me = node,
        current_node = node.parent,
        stashed_bl;

      let apportioned_bl =
        node.data.__mapped_bl === undefined ? undefined : node.data.__mapped_bl * fraction;

      stashed_bl = current_node.data.__mapped_bl;

      current_node.data.__mapped_bl =
        node.data.__mapped_bl === undefined
          ? undefined
          : node.data.__mapped_bl - apportioned_bl;

      node.data.__mapped_bl = apportioned_bl;

      var remove_idx;

      if (current_node.parent) {

        new_json.children.push(current_node);

        while (current_node.parent) {

          remove_idx = current_node.children.indexOf(remove_me);

          if (current_node.parent.parent) {
            current_node.children.splice(remove_idx, 1, current_node.parent);
          } else {
            current_node.children.splice(remove_idx, 1);
          }

          // the parent becomes a child of current_node: its new branch is the
          // edge current_node -> parent, whose length is in stashed_bl. Always
          // swap: skipping it when the parent's value was undefined, or storing
          // it on the old root (whose accessor value is 0), lost that length.
          let t = current_node.parent.data.__mapped_bl;
          current_node.parent.data.__mapped_bl = stashed_bl;
          stashed_bl = t;

          remove_me = current_node;
          current_node = current_node.parent;
        }

        remove_idx = current_node.children.indexOf(remove_me);
        current_node.children.splice(remove_idx, 1);

        // current_node is the old root: it is dropped, and its remaining
        // children hang from remove_me through the edge remove_me -> old root,
        // whose length the loop stored on the old root
        stashed_bl = current_node.data.__mapped_bl;

      } else {

        remove_idx = current_node.children.indexOf(remove_me);
        current_node.children.splice(remove_idx, 1);
        stashed_bl = current_node.data.__mapped_bl;
        remove_me = new_json;

      }

      // current_node is now old root, and remove_me is the root child we came up
      // the tree through
      if (current_node.children.length == 1) {

        if (Number.isFinite(stashed_bl)) {
          current_node.children[0].data.__mapped_bl =
            (current_node.children[0].data.__mapped_bl || 0) + stashed_bl;
        }

        remove_me.children = remove_me.children.concat(current_node.children);

      } else {

        let new_node = new hierarchy({ name: "__reroot_top_clade", __mapped_bl: stashed_bl });
        ___namespace.extendOwn (new_json.children[0], node);
        new_node.data.__mapped_bl = stashed_bl;
        new_node.children = current_node.children.map(function(n) {
          n.parent = new_node;
          return n;
        });

        new_node.parent = remove_me;
        remove_me.children.push(new_node);

     }

    }

    // need to traverse the nodes and update parents
    this.update(new_json);

    this.traverse_and_compute(n => {
      ___namespace.each (n.children, (c) => {c.parent = n;});
    }, "pre-order");


    if(!___namespace.isUndefined(this.display)) {

      const old_display = this.display;

      // get options
      let options = this.display.options;
      // get container
      select(this.display.container).select('svg').remove();

      // retain selection
      let selectionName = this.display.selection_attribute_name;

      // retain class names, including any set at runtime with css()
      options["css-classes"] = Object.assign({}, this.display.css_classes);

      delete this.display;

      let rendered_tree = this.render(options);
      carryDisplayState(old_display, rendered_tree);
      rendered_tree.selectionLabel(selectionName);
      rendered_tree.update();
      select(rendered_tree.container).node().appendChild(rendered_tree.show());
      select(this.display.container).dispatch('reroot');

      // Emit rerooted event via new event system
      if (rendered_tree.emit) {
        rendered_tree.emit('rerooted', this.nodes);
      }

    }

    return this;

  }

  // reroot() replaces the TreeRender: hand over what the application set on the
  // old one at runtime (listeners, stylers, labels, spacing, fonts, callbacks,
  // zoom), so a reroot does not silently disconnect the application from the
  // tree. Options passed to render() are reused as they are.
  function carryDisplayState(from, to) {
    if (!from || !to) return;
    to._eventListeners = from._eventListeners || {};
    to.node_styler = from.node_styler;
    to.edge_styler = from.edge_styler;
    to._nodeLabel = from._nodeLabel;
    to.nodeSpan = from.nodeSpan;
    to.fixed_width = from.fixed_width.slice();
    to.count_listener_handler = from.count_listener_handler;
    to.layout_listener_handler = from.layout_listener_handler;
    to._selectionCallback = from._selectionCallback;
    to.currentZoomTransform = from.currentZoomTransform;
    if (to.font_size !== from.font_size) to.fontSize(from.font_size);
    to.scale_bar_font_size = from.scale_bar_font_size;
  }

  function rootpath(attr_name, store_name) {

    attr_name = attr_name || "attribute";
    store_name = store_name || "y_scaled";

    if ("parent" in this) {
      let my_value = parseFloat(this[attr_name]);

      this[store_name] =
        this.parent[store_name] + (isNaN(my_value) ? 0.1 : my_value);

    } else {

      this[store_name] = 0.0;

    }

    return this[store_name];

  }

  function pathToRoot(node) {
    let selection = [];
    while (node) {
      selection.push(node);
      node = node.parent;
    }
    return selection;
  }

  var rooting = /*#__PURE__*/Object.freeze({
    __proto__: null,
    pathToRoot: pathToRoot,
    reroot: reroot,
    rootpath: rootpath
  });

  function xCoord(d) {
    return d.y;
  }

  function yCoord(d) {
    return d.x;
  }

  function radialMapper(r, a, radial_center) {
    return {
      x: radial_center + r * Math.sin(a),
      y: radial_center + r * Math.cos(a)
    };
  }

  function cartesianToPolar(
    node,
    radius,
    radial_root_offset,
    radial_center,
    scales,
    size
  ) {

    node.radius = radius * (node.radius + radial_root_offset);

    //if (!node.angle) {
    node.angle = 2 * Math.PI * node.x * scales[0] / size[0];
    //}

    let radial = radialMapper(node.radius, node.angle, radial_center);

    node.x = radial.x;
    node.y = radial.y;

    return node;

  }

  function drawArc(radial_center, points) {


    var start = radialMapper(points[0].radius, points[0].angle, radial_center),
      end = radialMapper(points[0].radius, points[1].angle, radial_center);

    return (
      "M " +
      xCoord(start) +
      "," +
      yCoord(start) +
      " A " +
      points[0].radius +
      "," +
      points[0].radius +
      " 0,0, " +
      (points[1].angle > points[0].angle ? 1 : 0) +
      " " +
      xCoord(end) +
      "," +
      yCoord(end) +
      " L " +
      xCoord(points[1]) +
      "," +
      yCoord(points[1])
    );
  }

  function arcSegmentPlacer(edge, where, radial_center) {
    var r = radialMapper(
      edge.target.radius + (edge.source.radius - edge.target.radius) * where,
      edge.target.angle,
      radial_center
    );
    return { x: xCoord(r), y: yCoord(r) };
  }

  var draw_line = line()
    .x(function(d) {
      return xCoord(d);
    })
    .y(function(d) {
      return yCoord(d);
    })
    .curve(stepBefore);

  function lineSegmentPlacer(edge, where) {
    return {
      x:
        xCoord(edge.target) +
        (xCoord(edge.source) - xCoord(edge.target)) * where,
      y: yCoord(edge.target)
    };
  }

  function itemTagged(item) {
    return item.tag || false;
  }

  function itemSelected(item, tag) {
    return item[tag] || false;
  }

  function shiftTip(d) {

    if (this.unrooted()) {
      // No tip alignment for unrooted layout
      return [0, 0];
    }

    if (this.radial()) {
      return [
        (d.text_align == "end" ? -1 : 1) *
          (this.radius_pad_for_bubbles - d.radius),
        0
      ];
    }

    if (this.options["layout"] == "right-to-left") {
      // For RTL, shift labels to align at the left edge (x=0)
      // screen_x is the node's horizontal position; shifting by -screen_x moves label to x=0
      return [-d.screen_x, 0];
    }

    return [this.right_most_leaf - d.screen_x, 0];

  }

  function drawNode(container, node, transitions) {

    container = select(container);
    var is_leaf = isLeafNode(node);

    if (is_leaf) {
      container = container.attr("data-node-name", node.data.name);
    }

    var labels = container.selectAll("text").data([node]),
      tracers = container.selectAll("line");

    if (is_leaf || (this.showInternalName(node) && !isNodeCollapsed(node))) {

      labels = labels
        .enter()
        .append("text")
        .classed(this.css_classes["node_text"], true)
        .merge(labels)
        .on("click", (event, d) => {
          this.emit('nodeClick', node, event);
          if (this.menuOpensOn("click")) this.openNodeMenu(node, event);
        })
        .on("contextmenu", (event) => {
          if (this.menuOpensOn("contextmenu")) this.openNodeMenu(node, event);
        })
        .on("mouseenter", (event) => {
          this.emit('nodeHover', node, event);
        })
        .attr("dy", d => {
          return this.shown_font_size * 0.33;
        })
        .text(d => {
          return this.options["show-labels"] ? this._nodeLabel(d) : "";
        })
        .style("font-size", d => {
          return this.ensure_size_is_in_px(this.shown_font_size);
        });

      if (this.unrooted()) {
        labels = labels
          .attr("transform", d => {
            return this.d3PhylotreeSvgRotate(d.text_angle);
          })
          .attr("text-anchor", d => {
            return d.text_align;
          });
      } else if (this.radial()) {
        labels = labels
          .attr("transform", d => {
            return (
              this.d3PhylotreeSvgRotate(d.text_angle) +
              this.d3PhylotreeSvgTranslate(
                this.alignTips() ? this.shiftTip(d) : null
              )
            );
          })
          .attr("text-anchor", d => {
            return d.text_align;
          });
      } else {
        const isRTL = this.options["layout"] == "right-to-left";
        labels = labels
          .attr("text-anchor", isRTL ? "end" : "start")
          .attr("transform", d => {
            return this.d3PhylotreeSvgTranslate(
              this.alignTips() ? this.shiftTip(d) : null
            );
          });
      }

      if (this.alignTips()) {
        tracers = tracers.data([node]);
        const isRTL = this.options["layout"] == "right-to-left";

        // Determine direction multiplier for tracer start position
        const getX1Direction = (d) => {
          if (this.radial()) {
            return d.text_align == "end" ? -1 : 1;
          }
          return isRTL ? -1 : 1;
        };

        if (transitions) {
          tracers
            .enter()
            .append("line")
            .classed(this.css_classes["branch-tracer"], true)
            .merge(tracers)
            .attr("x1", d => {
              return getX1Direction(d) * this.nodeBubbleSize(node);
            })
            .attr("x2", 0)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("x2", d => {
              return this.shiftTip(d)[0];
            })
            .attr("transform", d => {
              return this.d3PhylotreeSvgRotate(d.text_angle);
            });
        } else {
          tracers = tracers
            .enter()
            .append("line")
            .classed(this.css_classes["branch-tracer"], true)
            .merge(tracers)
            .attr("x1", d => {
              return getX1Direction(d) * this.nodeBubbleSize(node);
            })
            .attr("y2", 0)
            .attr("y1", 0)
            .attr("x2", d => {
              return this.shiftTip(d)[0];
            });
          tracers.attr("transform", d => {
            return this.d3PhylotreeSvgRotate(d.text_angle);
          });
        }
      } else {
        tracers.remove();
      }

      if (this.options["draw-size-bubbles"]) {

        var shift = this.nodeBubbleSize(node);

        let circles = container
          .selectAll("circle")
          .data([shift])
          .enter()
          .append("circle");

        circles.attr("r", function(d) {
          return d;
        });

        if (this.shown_font_size >= 5) {
          const isRTL = this.options["layout"] == "right-to-left";
          labels.attr("dx", d => {
            const direction = (this.radial() || this.unrooted())
              ? (d.text_align == "end" ? -1 : 1)
              : (isRTL ? -1 : 1);
            return direction * ((this.alignTips() ? 0 : shift) + this.shown_font_size * 0.33);
          });
        }
      } else {
        if (this.shown_font_size >= 5) {
          const isRTL = this.options["layout"] == "right-to-left";
          labels = labels.attr("dx", d => { // eslint-disable-line
            const direction = (this.radial() || this.unrooted())
              ? (d.text_align == "end" ? -1 : 1)
              : (isRTL ? -1 : 1);
            return direction * this.shown_font_size * 0.33;
          });
        }
      }
    }

    if (!is_leaf) {
      let circles = container
          .selectAll("circle")
          .data([node])
          .enter()
          .append("circle"),
        radius = this.node_circle_size()(node);

      if (radius > 0) {
        circles
          .merge(circles)
          .attr("r", d => {
            return Math.min(this.shown_font_size * 0.75, radius);
          })
          .on("click", (event, d) => {
            this.emit('nodeClick', node, event);
            if (this.menuOpensOn("click")) this.openNodeMenu(node, event);
          })
          .on("contextmenu", (event) => {
            if (this.menuOpensOn("contextmenu")) this.openNodeMenu(node, event);
          })
          .on("mouseenter", (event) => {
            this.emit('nodeHover', node, event);
          });
      } else {
        circles.remove();
      }
    }

    if (this.node_styler) {
      this.node_styler(container, node);
    }

    return node;
  }

  function updateHasHiddenNodes() {
    let nodes = this.phylotree.nodes.descendants();

    for (let k = nodes.length - 1; k >= 0; k -= 1) {
      if (isLeafNode(nodes[k])) {
        nodes[k].hasHiddenNodes = nodes[k].notshown;
      } else {
        nodes[k].hasHiddenNodes = nodes[k].children.reduce(function(p, c) {
          return c.notshown || p;
        }, false);
      }
    }

    return this;
  }

  function showInternalName(node) {

    const i_names = this.internalNames();

    if (i_names) {
      if (typeof i_names === "function") {
        return i_names(node);
      }
      return i_names;
    }

    return false;
  }

  /**
   * Get or set the current node span. If setting, the argument should
   * be a function of a node which returns a number, so that node spans
   * can be determined dynamically. Alternatively, the argument can be the
   * string ``"equal"``, to give all nodes an equal span.
   *
   * @param {Function} attr Optional; if setting, the nodeSpan function.
   * @returns The ``nodeSpan`` if getting, or the current ``phylotree`` if setting.
   */
  function nodeSpan$1(attr) {
    if (!arguments.length) return this.nodeSpan;
    if (typeof attr == "string" && attr == "equal") {
      this.nodeSpan = function(d) {
        return 1;
      };
    } else {
      this.nodeSpan = attr;
    }
    return this;
  }

  function reclassNode(node) {

    let class_var = this.css_classes[isLeafNode(node) ? "node" : "internal-node"];

    if (itemTagged(node)) {
      class_var += " " + this.css_classes["tagged-node"];
    }

    if (itemSelected(node, this.selection_attribute_name)) {
      class_var += " " + this.css_classes["selected-node"];
    }

    if (!node["parent"]) {
      class_var += " " + this.css_classes["root-node"];
    }

    if (isNodeCollapsed(node) || hasHiddenNodes(node)) {
      class_var += " " + this.css_classes["collapsed-node"];
    }

    return class_var;
  }

  function nodeVisible(node) {
    return !(node.hidden || nodeOrAncestorNotshown(node));
  }

  function nodeNotshown(node) {
    return node.notshown;
  }

  // true if the node or any of its ancestors is hidden (notshown); the layout
  // skips a hidden node's whole subtree, so its descendants are hidden too.
  // Reads the flag cached by markNotshownSubtrees() (run by placenodes) so the
  // check stays O(1) on deep trees; walks the ancestors if it is not set yet.
  function nodeOrAncestorNotshown(node) {
    if (node.notshown) return true;
    if (node.notshown_ancestor !== undefined) return node.notshown_ancestor;
    for (let n = node.parent; n; n = n.parent) {
      if (n.notshown) return true;
    }
    return false;
  }

  // cache, on every node, whether one of its ancestors is notshown
  function markNotshownSubtrees(root) {
    root.eachBefore(d => {
      d.notshown_ancestor =
        !!d.parent && (!!d.parent.notshown || d.parent.notshown_ancestor);
    });
  }

  function hasHiddenNodes(node) {
    return node.hasHiddenNodes || false;
  }

  function isNodeCollapsed(node) {
    return node.collapsed || false;
  }

  function nodeCssSelectors(css_classes) {
    return [
      css_classes["node"],
      css_classes["internal-node"],
      css_classes["collapsed-node"],
      css_classes["tagged-node"],
      css_classes["root-node"]
    ].reduce(function(p, c, i, a) {
      return p + "g." + c + (i < a.length - 1 ? "," : "");
    }, "");
  }

  function internalLabel(callback, respect_existing) {

    this.phylotree.clearInternalNodes(respect_existing);

    for (var i = this.phylotree.nodes.descendants().length - 1; i >= 0; i--) {

      var d = this.phylotree.nodes.descendants()[i];

      if (!(isLeafNode(d) || itemSelected(d, this.selection_attribute_name))) {
        d[this.selection_attribute_name] = callback(d.children);
      }

    }

    this.modifySelection((d, callback) => {
      if (isLeafNode(d.target)) {
        return d.target[this.selection_attribute_name];
      }
      return d.target[this.selection_attribute_name];
    });
  }

  function defNodeLabel(_node) {

    const data = _node.data;

    if (isLeafNode(data)) {
      return data.name || "";
    }

    if (this.showInternalName(_node)) {
      return data.name || "";
    }

    return "";

  }

  /**
   * Get or set nodeLabel accessor.
   *
   * @param {Function} attr (Optional) If setting, a function that accesses a branch name
   * from a node.
   * @returns The ``nodeLabel`` accessor if getting, or the current ``this`` if setting.
   */
  function nodeLabel(attr) {
    if (!arguments.length) return this._nodeLabel;
    this._nodeLabel = attr ? attr : defNodeLabel;
    this.update();
    return this;
  }

  var render_nodes = /*#__PURE__*/Object.freeze({
    __proto__: null,
    defNodeLabel: defNodeLabel,
    drawNode: drawNode,
    hasHiddenNodes: hasHiddenNodes,
    internalLabel: internalLabel,
    isNodeCollapsed: isNodeCollapsed,
    markNotshownSubtrees: markNotshownSubtrees,
    nodeCssSelectors: nodeCssSelectors,
    nodeLabel: nodeLabel,
    nodeNotshown: nodeNotshown,
    nodeOrAncestorNotshown: nodeOrAncestorNotshown,
    nodeSpan: nodeSpan$1,
    nodeVisible: nodeVisible,
    reclassNode: reclassNode,
    shiftTip: shiftTip,
    showInternalName: showInternalName,
    updateHasHiddenNodes: updateHasHiddenNodes
  });

  /**
   * Count the number of leaf nodes in a subtree. A hidden (notshown) subtree
   * has no leaves and a collapsed clade counts as one.
   * @param {Object} node - A D3 hierarchy node
   * @returns {Number} The number of leaves
   */
  function countLeaves(node) {
    if (nodeNotshown(node)) {
      return 0;
    }
    if (!node.children || node.children.length === 0 || isNodeCollapsed(node)) {
      return 1;
    }
    return node.children.reduce((sum, child) => sum + countLeaves(child), 0);
  }

  /**
   * Compute unrooted (equal-angle) layout coordinates for all nodes.
   *
   * The algorithm allocates 2π of angular space at the root, then recursively
   * assigns each child subtree angular space proportional to its leaf count.
   * Each node is placed at parent_position + branch_length * (cos(angle), sin(angle)).
   *
   * After computing raw positions, coordinates are normalized to fit within
   * the given width × height.
   *
   * @param {Object} root - The root node of the D3 hierarchy
   * @param {Array} scales - [scale_x, scale_y] from placenodes
   * @param {Number} width - Available width in pixels
   * @param {Number} height - Available height in pixels
   * @param {Number} labelPad - Pixel padding to reserve for labels on all sides
   */
  function computeUnrootedLayout(root, scales, width, height, labelPad) {
    labelPad = labelPad || 0;

    // Assign raw (x, y) using equal-angle algorithm
    // Root is at the origin
    root._unrooted_x = 0;
    root._unrooted_y = 0;

    root._unrooted_collapsed = null;
    equalAngle(root, 0, 2 * Math.PI);

    // Hidden nodes and clades are not laid out: they must not take up space
    let isSkipped = d => nodeOrAncestorNotshown(d) || d.hidden;

    // Find bounding box of all raw positions (and collapsed clade outlines)
    let minX = Infinity, maxX = -Infinity;
    let minY = Infinity, maxY = -Infinity;

    let extend = (x, y) => {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };

    root.each(d => {
      if (isSkipped(d)) return;
      extend(d._unrooted_x, d._unrooted_y);
      if (d._unrooted_collapsed) {
        d._unrooted_collapsed.forEach(p => extend(p[0], p[1]));
      }
    });

    if (minX === Infinity) {
      minX = maxX = minY = maxY = 0;
    }

    let rawWidth = maxX - minX || 1;
    let rawHeight = maxY - minY || 1;

    // Reserve pixel-based padding for labels on all sides
    let drawWidth = width - 2 * labelPad;
    let drawHeight = height - 2 * labelPad;
    if (drawWidth < 100) drawWidth = 100;
    if (drawHeight < 100) drawHeight = 100;

    let scaleX = drawWidth / rawWidth;
    let scaleY = drawHeight / rawHeight;
    let scale = Math.min(scaleX, scaleY);

    let offsetX = labelPad + drawWidth / 2 - (minX + maxX) / 2 * scale;
    let offsetY = labelPad + drawHeight / 2 - (minY + maxY) / 2 * scale;

    // Map to screen coordinates
    // Note: the coordinate system uses d.y for screen-x and d.x for screen-y
    // (xCoord returns d.y, yCoord returns d.x)
    root.each(d => {
      if (isSkipped(d)) return;

      d.y = d._unrooted_x * scale + offsetX;
      d.x = d._unrooted_y * scale + offsetY;

      // Collapsed clade outline, as [vertical, horizontal] = [d.x, d.y] points
      // starting at the node (draw.js stores layout-space points otherwise)
      if (d._unrooted_collapsed) {
        d.collapsed = d._unrooted_collapsed.map(p => [
          p[1] * scale + offsetY,
          p[0] * scale + offsetX
        ]);
      } else if (Array.isArray(d.collapsed)) {
        // no outline to draw (the root): drop the layout-space points
        d.collapsed = [];
      }

      // Compute text angle for labels (angle from parent to this node in degrees)
      if (d.parent) {
        let dx = d._unrooted_x - d.parent._unrooted_x;
        let dy = d._unrooted_y - d.parent._unrooted_y;
        let angleDeg = Math.atan2(dy, dx) * 180 / Math.PI;

        // Flip text on the left hemisphere so it reads left-to-right
        let isLeftHalf = angleDeg > 90 || angleDeg < -90;
        d.text_angle = isLeftHalf ? angleDeg + 180 : angleDeg;
        d.text_align = isLeftHalf ? "end" : "start";
      } else {
        d.text_angle = 0;
        d.text_align = "start";
      }

      // Store the angle (in radians) for compatibility with radial code paths
      d.angle = d.parent
        ? Math.atan2(d._unrooted_y - d.parent._unrooted_y,
                      d._unrooted_x - d.parent._unrooted_x)
        : 0;
      d.radius = null;
    });
  }

  /**
   * Largest distance from a node to any of its shown descendants.
   *
   * @param {Object} node - The clade root
   * @param {Number} baseY - Cumulative branch length at the clade root
   * @returns {Number} The distance, never negative
   */
  function maxDescendantDistance(node, baseY) {
    let dist = 0;
    (node.children || []).forEach(child => {
      if (nodeNotshown(child)) return;
      let len = child.y - baseY;
      if (isFinite(len)) dist = Math.max(dist, len);
      dist = Math.max(dist, maxDescendantDistance(child, baseY));
    });
    return dist;
  }

  /**
   * Recursive equal-angle layout.
   *
   * @param {Object} node - Current node
   * @param {Number} startAngle - Start of the angular arc allocated to this node
   * @param {Number} arcSize - Total angular arc allocated to this node
   */
  function equalAngle(node, startAngle, arcSize) {
    let totalLeaves = countLeaves(node);

    if (!node.children || node.children.length === 0 || totalLeaves === 0) {
      return;
    }

    let currentAngle = startAngle;

    node.children.forEach(child => {
      let childLeaves = countLeaves(child);
      if (childLeaves === 0) {
        // hidden subtree: no angle, no position
        return;
      }
      let childArc = arcSize * (childLeaves / totalLeaves);
      let midAngle = currentAngle + childArc / 2;

      // Use the node's y value (cumulative branch length / depth) for distance
      let branchLen = child.y - node.y;
      branchLen = isFinite(branchLen) ? Math.max(0, branchLen) : 0;

      child._unrooted_x = node._unrooted_x + branchLen * Math.cos(midAngle);
      child._unrooted_y = node._unrooted_y + branchLen * Math.sin(midAngle);
      child._unrooted_collapsed = null;

      if (isNodeCollapsed(child)) {
        // a collapsed clade is one wedge; its descendants are not placed
        if (child.children && child.children.length) {
          let r = maxDescendantDistance(child, child.y);
          let cx = child._unrooted_x, cy = child._unrooted_y;
          let at = angle => [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
          child._unrooted_collapsed = [
            [cx, cy],
            at(currentAngle),
            at(midAngle),
            at(currentAngle + childArc),
            [cx, cy]
          ];
        }
      } else {
        equalAngle(child, currentAngle, childArc);
      }
      currentAngle += childArc;
    });
  }

  /**
   * Draw a straight line edge between two nodes (for unrooted layout).
   *
   * @param {Array} points - Array of [source, target] node objects
   * @returns {String} SVG path string
   */
  function drawUnrootedEdge(points) {
    return (
      "M " + xCoord(points[0]) + "," + yCoord(points[0]) +
      " L " + xCoord(points[1]) + "," + yCoord(points[1])
    );
  }

  /**
   * Place a label along an unrooted edge via linear interpolation.
   *
   * @param {Object} edge - Edge object with source and target
   * @param {Number} where - Interpolation factor (0 = target, 1 = source)
   * @returns {Object} {x, y} screen coordinates
   */
  function unrootedSegmentPlacer(edge, where) {
    return {
      x: xCoord(edge.target) + (xCoord(edge.source) - xCoord(edge.target)) * where,
      y: yCoord(edge.target) + (yCoord(edge.source) - yCoord(edge.target)) * where
    };
  }

  function cladeCssSelectors(css_classes) {
    return [css_classes["clade"]].reduce(function(p, c, i, a) {
      return p + "path." + c + (i < a.length - 1 ? "," : "");
    }, "");
  }

  function updateCollapsedClades(transitions) {

    let enclosure = this.svg.selectAll("." + this.css_classes["tree-container"]);
    var node_id = 0;

    let collapsed_clades = enclosure
      .selectAll(cladeCssSelectors(this.css_classes))
      .data(
        // a hidden clade is not laid out, so do not draw its stale polygon
        this.phylotree.nodes
          .descendants()
          .filter(
            d =>
              isNodeCollapsed(d) &&
              Array.isArray(d.collapsed) &&
              d.collapsed.length > 0 &&
              !d.hidden &&
              !nodeOrAncestorNotshown(d)
          ),
        function(d) {
          return d.id || (d.id = ++node_id);
        }
      );

    let spline = function() {};
    let spline_f = ___namespace.noop();

    // Collapse radial differently
    if (this.radial()) {
      spline = line()
        .curve(basis)
        .y(function(d) {
          return d[0];
        })
        .x(function(d) {
          return d[1];
        });

      spline_f = function(coord, i, d, init_0, init_1) {
        if (i) {
          return [
            d.screen_y + (coord[0] - init_0) / 50,
            d.screen_x + (coord[1] - init_1) / 50
          ];
        } else {
          return [d.screen_y, d.screen_x];
        }
      };
    } else {
      spline = line()
        .y(function(d) {
          return d[0];
        })
        .x(function(d) {
          return d[1];
        }).curve(basis);

      spline_f = function(coord, i, d, init_0, init_1) {
        if (i) {
           return [
            d.screen_y + (coord[0] - init_0) / 50 ,
            d.screen_x + (coord[1] - init_1) / 50,
          ];
        } else {
          return [d.screen_y, d.screen_x];
        }
      };
    }

    collapsed_clades
      .exit()
      .each(function(d) {
        d.collapsed_clade = null;
      })
      .remove();

    if (transitions) {
      collapsed_clades
        .enter()
        .insert("path", ":first-child")
        .attr("class", this.css_classes["clade"])
        .merge(collapsed_clades)
        .attr("d", function(d) {
          if (d.collapsed_clade) {
            return d.collapsed_clade;
          }

          //console.log (d.collapsed);
          let init_0 = d.collapsed[0][0];
          let init_1 = d.collapsed[0][1];
          

    
          // #1 return spline(d.collapsed.map(spline_f, d, init_0, init_1));
          return spline(
            d.collapsed.map(function(coord, i) {
              return spline_f(coord, i, d, init_0, init_1);
            })
          );
        })
        .attr("d", function(d) {        
          return (d.collapsed_clade = spline(d.collapsed));
        });
    } else {
      collapsed_clades
        .enter()
        .insert("path", ":first-child")
        .attr("class", this.css_classes["clade"])
        .merge(collapsed_clades)
        .attr("d", function(d) {
          // always draw from the current layout: a cached outline goes stale as
          // soon as another clade is collapsed, expanded, hidden or shown
          return (d.collapsed_clade = spline(d.collapsed));
        });
    }
  }

  var clades = /*#__PURE__*/Object.freeze({
    __proto__: null,
    cladeCssSelectors: cladeCssSelectors,
    updateCollapsedClades: updateCollapsedClades
  });

  function drawEdge(container, edge, transition) {

    container = select(container);

    container = container
      .attr("class", d => {
        return this.reclassEdge(d);
      })
      .on("click", (event, d) => {
        this.emit('branchClick', edge, event);
        // Check for multi-set selection mode
        if (this.options["selection-mode"] === "multi-set" && this._activeSetName) {
          this.handleMultiSetClick(edge.target);
        } else {
          this.modifySelection([edge.target], this.selection_attribute_name);
          this.update();
        }
      });

    let new_branch_path = this.draw_branch([edge.source, edge.target]);

    if (transition) {

      if (container.datum().existing_path) {
        container = container.attr("d", function(d) {
          return d.existing_path;
        });
      }

      container = container.attr("d", new_branch_path);

    } else {
      container = container.attr("d", new_branch_path);
    }

    edge.existing_path = new_branch_path;

    var bl = this.phylotree.branch_length_accessor(edge.target);

    if (bl !== undefined) {
      var haz_title = container.selectAll("title");

      if (haz_title.empty()) {
        haz_title = container.append("title");
      }
      haz_title.text("Length = " + bl);
    } else {
      container.selectAll("title").remove();
    }

    if (this.edge_styler) {
      this.edge_styler(container, edge, transition);
    }

    return this.phylotree;

  }

  function reclassEdge(edge) {

    let class_var = this.css_classes["branch"];

    if (itemTagged(edge)) {
      class_var += " " + this.css_classes["tagged-branch"];
    }

    if (itemSelected(edge, this.selection_attribute_name)) {
      class_var += " " + this.css_classes["selected-branch"];
    }

    // Multi-set selection mode: add set-specific class
    if (edge.target && edge.target._selectionSet) {
      const safeName = edge.target._selectionSet.replace(/[^a-zA-Z0-9-_]/g, '_');
      class_var += " phylotree-set-branch-" + safeName;
    }

    return class_var;

  }

  const reserved_annotations = [
    "children", "data", "parent", "depth", "height", "x", "y", "collapsed",
    "hidden", "notshown", "id", "selected", "text_angle", "text_align",
    "radius", "angle"
  ];

  function initializeEdgeLabels() {

    this.links.forEach(d => {

      // TODO: Move away from storing attribute data as root (BREAKS occasionally with d3>3)
      // Annotations named like internal hierarchy fields must not overwrite them.
      const annotation = d.target.data.annotation;
      if(annotation && !reserved_annotations.includes(annotation) &&
         !(annotation in d.target && d.target[annotation] !== annotation)) {
        d.target[annotation] = annotation;
      }

    });

  }


  function syncEdgeLabels() {

    this.links.forEach(d => {

      // TODO: Move away from storing attribute data as root (BREAKS occasionally with d3>3)
      d[this.selection_attribute_name] =
        d.target[this.selection_attribute_name] || false;
      d.tag = d.target.tag || false;

    });

    if (this.countHandler()) {

      let counts = {};

      counts[
        this.selection_attribute_name
      ] = this.links.reduce((p, c) => {
        return p + (c[this.selection_attribute_name] ? 1 : 0);
      }, 0);

      counts["tagged"] = this.links.reduce(function(p, c) {
        return p + (itemTagged(c) ? 1 : 0);
      }, 0);

      this.countUpdate(this, counts, this.countHandler());

    }

  }

  function edgeVisible(edge) {
    return !(edge.target.hidden || nodeOrAncestorNotshown(edge.target));
  }

  function edgeCssSelectors(css_classes) {
    return [
      css_classes["branch"],
      css_classes["selected-branch"],
      css_classes["tagged-branch"]
    ].reduce(function(p, c, i, a) {
      return p + "path." + c + (i < a.length - 1 ? "," : "");
    }, "");
  }

  function placeAlongAnEdge (e, where) {
      return this.edge_placer (e, where);
  }

  var render_edges = /*#__PURE__*/Object.freeze({
    __proto__: null,
    drawEdge: drawEdge,
    edgeCssSelectors: edgeCssSelectors,
    edgeVisible: edgeVisible,
    initializeEdgeLabels: initializeEdgeLabels,
    placeAlongAnEdge: placeAlongAnEdge,
    reclassEdge: reclassEdge,
    syncEdgeLabels: syncEdgeLabels
  });

  let d3_layout_phylotree_event_id = "phylotree.event";

  /**
   * Toggle collapsed view of a given node. Either collapses a clade into
   * a smaller blob for viewing large trees, or expands a node that was
   * previously collapsed.
   *
   * @param {Node} node The node to toggle.
   * @returns {Phylotree} The current ``phylotree``.
   */
  function toggleCollapse(node) {
    if (node.collapsed) {
      node.collapsed = false;

      let unhide = function(n) {
        if (!isLeafNode(n)) {
          if (!n.collapsed) {
            n.children.forEach(unhide);
          }
        }
        n.hidden = false;
      };

      unhide(node);
    } else {
      node.collapsed = true;
    }

    this.placenodes();

    // Emit collapsed event with node and current collapsed state
    this.emit('collapsed', node, node.collapsed);

    return this;
  }

  function resizeSvg(tree, svg, tr) {

    let sizes = this.size;

    if (this.unrooted()) {
      // Unrooted layout: use the computed size (may differ from initial width/height
      // due to spacing button scaling)
      this.baseTransform = { x: 0, y: 0 };

      if (svg) {
        let transform;
        if (this.currentZoomTransform && this.options["zoom"]) {
          const zt = this.currentZoomTransform;
          transform = `translate(${zt.x}, ${zt.y}) scale(${zt.k})`;
        } else {
          transform = "translate(0,0)";
        }

        svg
          .selectAll("." + this.css_classes["tree-container"])
          .attr("transform", transform);
      }
    } else if (this.radial()) {
      let pad_radius = this.pad_width(),
        vertical_offset =
          this.options["top-bottom-spacing"] != "fit-to-size"
            ? this.pad_height()
            : 0;

      sizes = [
        sizes[1] + 2 * pad_radius,
        sizes[0] + 2 * pad_radius + vertical_offset
      ];

      // Update base transform for radial layout
      this.baseTransform = {
        x: pad_radius,
        y: pad_radius + vertical_offset
      };

      if (svg) {
        // Compose with zoom transform if present
        let transform;
        if (this.currentZoomTransform && this.options["zoom"]) {
          const zt = this.currentZoomTransform;
          transform = `translate(${zt.x + this.baseTransform.x * zt.k}, ${zt.y + this.baseTransform.y * zt.k}) scale(${zt.k})`;
        } else {
          transform = "translate(" + pad_radius + "," + (pad_radius + vertical_offset) + ")";
        }

        svg
          .selectAll("." + this.css_classes["tree-container"])
          .attr("transform", transform);
      }
    } else {

      sizes = [
        sizes[0] +
          (this.options["top-bottom-spacing"] != "fit-to-size"
            ? this.pad_height()
            : 0),
        sizes[1] +
          (this.options["left-right-spacing"] != "fit-to-size"
            ? this.pad_width()
            : 0)
      ];

    }

    if (svg) {

      if (tr) {
        svg = svg.transition(100);
      }

      if (this.options["responsive"]) {
        // Responsive mode: update viewBox
        svg.attr("viewBox", `0 0 ${sizes[1]} ${sizes[0]}`);
      } else {
        // Fixed mode: update width/height
        svg.attr("height", sizes[0]).attr("width", sizes[1]);
      }

    }

    this.size = sizes;

    return sizes;

  }

  function rescale(scale, attr_name) {
    attr_name = attr_name || "y_scaled";
    if (attr_name in this) {
      this[attr_name] *= scale;
    }
  }

  function triggerRefresh(tree) {

    var event = new CustomEvent(d3_layout_phylotree_event_id, {
      detail: ["refresh", tree]
    });

    document.dispatchEvent(event);

  }

  function countUpdate(tree, counts) {
    var event = new CustomEvent(d3_layout_phylotree_event_id, {
      detail: ["countUpdate", counts, tree.countHandler()]
    });
    document.dispatchEvent(event);
  }

  function d3PhylotreeTriggerLayout(tree) {
    var event = new CustomEvent(d3_layout_phylotree_event_id, {
      detail: ["layout", tree, tree.layoutHandler()]
    });
    document.dispatchEvent(event);
  }

  function d3PhylotreeEventListener(event) {
    switch (event.detail[0]) {
      case "refresh":
        event.detail[1].refresh();
        break;
      case "countUpdate":
        event.detail[2](event.detail[1]);
        break;
      case "layout":
        event.detail[2](event.detail[1]);
    }
    return true;
  }

  function d3PhylotreeAddEventListener() {
    document.addEventListener(
      d3_layout_phylotree_event_id,
      d3PhylotreeEventListener,
      false
    );
  }

  function d3PhylotreeSvgTranslate(x) {
    if (x && (x[0] !== null || x[1] !== null))
      return (
        "translate (" +
        (x[0] !== null ? x[0] : 0) +
        "," +
        (x[1] !== null ? x[1] : 0) +
        ") "
      );

    return "";
  }

  function d3PhylotreeSvgRotate(a) {
    if (a !== null) {
      return "rotate (" + a + ") ";
    }
    return "";
  }

  var events = /*#__PURE__*/Object.freeze({
    __proto__: null,
    countUpdate: countUpdate,
    d3PhylotreeAddEventListener: d3PhylotreeAddEventListener,
    d3PhylotreeEventListener: d3PhylotreeEventListener,
    d3PhylotreeSvgRotate: d3PhylotreeSvgRotate,
    d3PhylotreeSvgTranslate: d3PhylotreeSvgTranslate,
    d3PhylotreeTriggerLayout: d3PhylotreeTriggerLayout,
    rescale: rescale,
    resizeSvg: resizeSvg,
    toggleCollapse: toggleCollapse,
    triggerRefresh: triggerRefresh
  });

  // Default class names. Each TreeRender works on its own copy
  // (this.css_classes), so this object is never mutated.
  const css_classes = {
    "tree-container": "phylotree-container",
    "tree-scale-bar": "tree-scale-bar",
    node: "node",
    "internal-node": "internal-node",
    "tagged-node": "node-tagged",
    "selected-node": "node-selected",
    "collapsed-node": "node-collapsed",
    "root-node": "root-node",
    branch: "branch",
    "selected-branch": "branch-selected",
    "tagged-branch": "branch-tagged",
    "tree-selection-brush": "tree-selection-brush",
    "branch-tracer": "branch-tracer",
    clade: "clade",
    node_text: "phylotree-node-text"
  };

  function initializeCssClasses(classes = {}) {
    Object.keys(classes).forEach(key => {
      this.css_classes[key] = classes[key];
    });
  }

  function internalNames(attr) {
    if (!arguments.length) return this.options["internal-names"];
    this.options["internal-names"] = attr;
    return this;
  }

  function radial(attr) {
    if (!arguments.length) return this.options["is-radial"];
    this.options["is-radial"] = attr;
    return this;
  }

  function unrooted(attr) {
    if (!arguments.length) return this.options["is-unrooted"];
    this.options["is-unrooted"] = attr;
    return this;
  }

  function alignTips(attr) {
    if (!arguments.length) return this.options["align-tips"];
    this.options["align-tips"] = attr;
    return this;
  }

  /**
   * Return the bubble size of the current node.
   *
   * @param {Node} A node in the phylotree.
   * @returns {Float} The size of the bubble associated to this node.
   */
  function nodeBubbleSize(node) {

    // if a custom bubble styler, use that instead

    if(this.options["draw-size-bubbles"] && this.options["bubble-styler"]) {
      return this.options["bubble-styler"](node);
    } else {
      return this.options["draw-size-bubbles"]
        ? this.relative_nodeSpan(node) * this.scales[0] * 0.25
        : 0;
      }
  }

  // shiftTip function is defined in nodes.js - removed duplicate here

  function layoutHandler(attr) {
    if (!arguments.length) return this.layout_listener_handler;
    this.layout_listener_handler = attr;
    return this;
  }

  /**
   * Getter/setter for the selection label. Useful when allowing
   * users to make multiple selections.
   *
   * @param {String} attr (Optional) If setting, the new selection label.
   * @returns The current selection label if getting, or the current ``phylotree`` if setting.
   */
  function selectionLabel(attr) {
    if (!arguments.length) return this.selection_attribute_name;
    this.selection_attribute_name = attr;
    this.syncEdgeLabels();
    return this;
  }

  /**
   * Get or set the current node span. If setting, the argument should
   * be a function of a node which returns a number, so that node spans
   * can be determined dynamically. Alternatively, the argument can be the
   * string ``"equal"``, to give all nodes an equal span.
   *
   * @param {Function} attr Optional; if setting, the nodeSpan function.
   * @returns The ``nodeSpan`` if getting, or the current ``phylotree`` if setting.
   */
  function nodeSpan(attr) {
    if (!arguments.length) return nodeSpan;
    if (typeof attr == "string" && attr == "equal") {
      nodeSpan = function(d) { // eslint-disable-line
        return 1;
      };
    } else {
      nodeSpan = attr; // eslint-disable-line
    }
    return this;
  }

  // List of all selecters that can be used with the restricted-selectable option
  var predefined_selecters = {
    all: d => {
      return true;
    },
    none: d => {
      return false;
    },
    "all-leaf-nodes": d => {
      return isLeafNode(d.target);
    },
    "all-internal-nodes": d => {
      return !isLeafNode(d.target);
    }
  };

  /**
   * Getter/setter for the selection callback. This function is called
   * every time the current selection is modified, and its argument is
   * an array of nodes that make up the current selection.
   *
   * @param {Function} callback (Optional) The selection callback function.
   * @returns The current ``_selectionCallback`` if getting, or the current ``this`` if setting.
   */
  function selectionCallback$1(callback) {
    if (!callback) return this._selectionCallback;
    this._selectionCallback = callback;
    return this;
  }

  var opt = /*#__PURE__*/Object.freeze({
    __proto__: null,
    alignTips: alignTips,
    css_classes: css_classes,
    initializeCssClasses: initializeCssClasses,
    internalNames: internalNames,
    layoutHandler: layoutHandler,
    nodeBubbleSize: nodeBubbleSize,
    get nodeSpan () { return nodeSpan; },
    predefined_selecters: predefined_selecters,
    radial: radial,
    selectionCallback: selectionCallback$1,
    selectionLabel: selectionLabel,
    unrooted: unrooted
  });

  let d3_layout_phylotree_context_menu_id = "d3_layout_phylotree_context_menu";

  /**
   * Whether the node menu opens on events of `type` ("click" or
   * "contextmenu"), per the `menu-trigger` option.
   * @private
   */
  function menuOpensOn(type) {
    const trigger = this.options["menu-trigger"] || "click";
    return trigger === "both" || trigger === type;
  }

  /**
   * Open the menu for `node` at the position of `event`.
   *
   * Emits `contextMenu` with `(node, event)` first; a listener that calls
   * `event.preventDefault()` replaces the built-in menu with its own. For a
   * right-click, the browser's own context menu is suppressed.
   *
   * @param {Object} node The node whose menu to open.
   * @param {Event} event The triggering mouse event; its `clientX`/`clientY`
   *   position the menu.
   * @returns The current ``this``.
   * @example
   * tree.display.on("contextMenu", (node, event) => {
   *   event.preventDefault(); // skip the built-in menu
   *   showMyMenu(node, event.clientX, event.clientY);
   * });
   */
  function openNodeMenu(node, event) {
    this.emit("contextMenu", node, event);
    if (event.defaultPrevented) return this;
    if (event.type === "contextmenu") event.preventDefault();
    this.handle_node_click(node, event);
    return this;
  }

  function nodeDropdownMenu(node, container, phylotree, options, event) {
    let menu_object = select(container)
      .select("#" + d3_layout_phylotree_context_menu_id);

    if (menu_object.empty()) {
      menu_object = select(container)
        .append("div")
        .attr("id", d3_layout_phylotree_context_menu_id)
        .attr("class", "phylotree-context-menu dropdown-menu")
        .attr("role", "menu");
    }

    menu_object.selectAll("a").remove();
    menu_object.selectAll("h6").remove();
    menu_object.selectAll("div").remove();

    if (node) {
      if (
        !___namespace.some([
          Boolean(node.menu_items),
          options["hide"],
          options["selectable"],
          options["collapsible"]
        ]) ||
        !options["show-menu"]
      )
        return;
      if (!isLeafNode(node)) {
        if (options["collapsible"]) {
          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text(isNodeCollapsed(node) ? "Expand Subtree" : "Collapse Subtree")
            .on("click", d => {
              menu_object.style("display", "none");
              this.toggleCollapse(node).update();
            });
          if (options["selectable"]) {
            menu_object.append("div").attr("class", "phylotree-menu-divider dropdown-divider");
            menu_object
              .append("h6")
              .attr("class", "phylotree-menu-header dropdown-header")
              .text("Toggle selection");
          }
        }

        if (options["selectable"]) {
          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text("All descendant branches")
            .on("click", (d) => {
              menu_object.style("display", "none");
              const nodes = phylotree.selectAllDescendants(node, true, true);
              if (this.options["selection-mode"] === "multi-set" && this._activeSetName) {
                // one update for the whole batch, not one per node
                this.addToSet(nodes, this._activeSetName);
              } else {
                this.modifySelection(nodes);
              }
            });

          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text("All terminal branches")
            .on("click", (d) => {
              menu_object.style("display", "none");
              const nodes = phylotree.selectAllDescendants(node, true, false);
              if (this.options["selection-mode"] === "multi-set" && this._activeSetName) {
                // one update for the whole batch, not one per node
                this.addToSet(nodes, this._activeSetName);
              } else {
                this.modifySelection(nodes);
              }
            });

          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text("All internal branches")
            .on("click", (d) => {
              menu_object.style("display", "none");
              const nodes = phylotree.selectAllDescendants(node, false, true);
              if (this.options["selection-mode"] === "multi-set" && this._activeSetName) {
                // one update for the whole batch, not one per node
                this.addToSet(nodes, this._activeSetName);
              } else {
                this.modifySelection(nodes);
              }
            });
        }
      }

      if (node.parent) {
        if (options["selectable"]) {
          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text("Incident branch")
            .on("click", (d) => {
              menu_object.style("display", "none");
              if (this.options["selection-mode"] === "multi-set" && this._activeSetName) {
                this.addToSet(node, this._activeSetName);
              } else {
                this.modifySelection([node]);
              }
            });

          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text("Path to root")
            .on("click", (d) => {
              menu_object.style("display", "none");
              const nodes = this.phylotree.pathToRoot(node);
              if (this.options["selection-mode"] === "multi-set" && this._activeSetName) {
                // one update for the whole batch, not one per node
                this.addToSet(nodes, this._activeSetName);
              } else {
                this.modifySelection(nodes);
              }
            });

          if (options["reroot"] || options["hide"]) {
            menu_object.append("div").attr("class", "phylotree-menu-divider dropdown-divider");
          }
        }

        if (options["reroot"]) {
          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text("Reroot on this node")
            .on("click", d => {
              menu_object.style("display", "none");
              this.phylotree.reroot(node);
              // reroot() renders a new display; this one is detached by now
              if (this.phylotree.display === this) {
                this.update();
              }
            });
        }

        if (options["hide"]) {
          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text("Hide this " + (isLeafNode(node) ? "node" : "subtree"))
            .on("click", d => {
              menu_object.style("display", "none");
              // hide the whole subtree, mirroring "Show all descendant nodes"
              this.modifySelection(
                [node].concat(selectAllDescendants(node, true, true)),
                "notshown",
                true,
                true,
                "true"
              )
                .updateHasHiddenNodes()
                .update();
            });
        }
      }

      if (hasHiddenNodes(node)) {
        menu_object
          .append("a")
          .attr("class", "phylotree-menu-item dropdown-item")
          .attr("tabindex", "-1")
          .text("Show all descendant nodes")
          .on("click", function(d) {
            menu_object.style("display", "none");
            phylotree
              .modifySelection(
                phylotree.selectAllDescendants(node, true, true),
                "notshown",
                true,
                true,
                "false"
              )
              .updateHasHiddenNodes()
              .update();
          });
      }

      // now see if we need to add user defined menus

      var has_user_elements = [];
      if ("menu_items" in node && typeof node["menu_items"] === "object") {
        node["menu_items"].forEach(function(d) {
          if (d.length == 3) {
            if (!d[2] || d[2](node)) {
              has_user_elements.push([d[0], d[1]]);
            }
          }
        });
      }

      if (has_user_elements.length) {
        const show_divider_options = [
          options["hide"],
          options["selectable"],
          options["collapsible"]
        ];

        if (___namespace.some(show_divider_options)) {
          menu_object.append("div").attr("class", "phylotree-menu-divider dropdown-divider");
        }

        has_user_elements.forEach(function(d) {
          menu_object
            .append("a")
            .attr("class", "phylotree-menu-item dropdown-item")
            .attr("tabindex", "-1")
            .text((d[0])(node))
            .on("click", ___namespace.partial(d[1], node));
        });
      }

      let tree_container = select(container).node();
      let rect = tree_container.getBoundingClientRect();
     
      menu_object
        .style("position", "absolute")
        .style("left", "" + (event.clientX - rect.x + 12 ) + "px")
        .style("top", "" + (event.clientY - rect.y ) + "px")
        .style("display", "block");
    } else {
      menu_object.style("display", "none");
    }

  }

  /**
   * Add a custom menu item to a node's menu.
   *
   * It is easy to add the menu items inside the `node-styler` function in tree.render(), which gets (element, node) as
   * its two arguments -- that `node` can be passed to addCustomMenu() as its first argument. You may want to set
   * `node.menu_items = []` to avoid adding the same menu item multiple times.
   *
   * The custom item will be added in addition to the default items: "Collapse Subtree", the "Toggle selection" submenu,
   * "Reroot on this node" and "Hide this subtree". It will be added at the end of the menu after a menu divider.
   *
   * Available both as a package export and as a method on the rendered tree.
   *
   * @param {Object} node The node to add the custom menu item to.
   * @param {Function} name Given a node, returns the name of the menu item.
   * @param {Function} callback Called as `callback(node, event)` when the menu item is clicked.
   * @param {Function} [condition] Given a node, returns whether the menu item should be shown. Always shown if omitted.
   * @example
   * import { phylotree, addCustomMenu } from "phylotree";
   *
   * const tree = new phylotree(newick);
   * tree.render({
   *   container: "#tree",
   *   "node-styler": (element, node) => {
   *     addCustomMenu(
   *       node,
   *       n => "Show details for " + n.data.name,
   *       n => showDetails(n),
   *       n => !n.children
   *     );
   *   }
   * });
   */
  function addCustomMenu(node, name, callback, condition) {
    if (!("menu_items" in node)) {
      node["menu_items"] = [];
    }
    if (
      !node["menu_items"].some(function(d) {
        return d[0] == name && d[1] == callback && d[2] == condition;
      })
    ) {
      node["menu_items"].push([name, callback, condition]);
    }
  }

  /**
   *
   * Modify the current selection, via functional programming.
   *
   * @param {Function} node_selecter A function to apply to each node, which
   * determines whether they become part of the current selection. Alternatively,
   * if ``restricted-selectable`` mode is enabled, a string describing one of
   * the pre-defined restricted-selectable options.
   * @param {String} attr (Optional) The selection attribute to modify.
   * @param {Boolean} place (Optional) Whether or not ``placenodes`` should be called.
   * @param {Boolean} skip_refresh (Optional) Whether or not a refresh is called.
   * @param {String} mode (Optional) Can be ``"toggle"``, ``"true"``, or ``"false"``.
   * @returns The current ``this``.
   *
   */
  function modifySelection(
    node_selecter,
    attr,
    place,
    skip_refresh,
    mode
  ) {

    attr = attr || this.selection_attribute_name;
    mode = mode || "toggle";

    // check if node_selecter is a value of pre-defined selecters

    // Hiding ("notshown") and brushing ("tag") are not selections, so they are
    // not subject to the selectable / restricted-selectable options.
    const is_selection = attr != "notshown" && attr != "tag";

    if (
      is_selection &&
      Array.isArray(this.options["restricted-selectable"]) &&
      this.options["restricted-selectable"].length
    ) {
      // the selection must be from a list of pre-determined selections
      if (___namespace.contains(___namespace.keys(predefined_selecters), node_selecter)) {
        node_selecter = predefined_selecters[node_selecter];
      } else {
        return this;
      }
    }

    if (
      (!is_selection ||
        this.options["restricted-selectable"] ||
        this.options["selectable"]) &&
      !this.options["binary-selectable"]
    ) {
      var do_refresh = false;

      if (typeof node_selecter === "function") {
        this.links.forEach(function(d) {
          let select_me = node_selecter(d);
          d[attr] = d[attr] || false;
          if (d[attr] != select_me) {
            d[attr] = select_me;
            do_refresh = true;
            d.target[attr] = select_me;
          }
        });
      } else {
        node_selecter.forEach(function(d) {
          var new_value;
          switch (mode) {
            case "true":
              new_value = true;
              break;
            case "false":
              new_value = false;
              break;
            default:
              new_value = !d[attr];
              break;
          }

          if (d[attr] != new_value) {
            d[attr] = new_value;
            do_refresh = true;
          }
        });

        this.links.forEach(function(d) {
          d[attr] = d.target[attr];
        });
      }

      var counts;

      if (do_refresh) {
        if (!skip_refresh) {
          triggerRefresh(this);
        }
        if (this.countHandler) {
          counts = {};
          counts[attr] = this.links.reduce(function(p, c) {
            return p + (c[attr] ? 1 : 0);
          }, 0);
          countUpdate(this, counts, this.countHandler);
        }

        if (place) {
          this.placenodes();
        }
      }
    } else if (this.options["binary-selectable"]) {
      // Only selection attributes are mutually exclusive; hiding ("notshown")
      // or brushing ("tag") must not clear the attributes in attribute-list.
      const exclusive = attr != "notshown" && attr != "tag";

      if (typeof node_selecter === "function") {
        this.links.forEach(d => {
          var select_me = node_selecter(d);
          d[attr] = d[attr] || false;

          if (d[attr] != select_me) {
            d[attr] = select_me;
            do_refresh = true;
            d.target[attr] = select_me;
          }

          if (!exclusive) return;
          this.options["attribute-list"].forEach(function(type) {
            if (type != attr && d[attr] === true) {
              d[type] = false;
              d.target[type] = false;
            }
          });
        });
      } else {
        node_selecter.forEach(function(d) {
          var new_value;
          switch (mode) {
            case "true":
              new_value = true;
              break;
            case "false":
              new_value = false;
              break;
            default:
              new_value = !d[attr];
              break;
          }

          if (d[attr] != new_value) {
            d[attr] = new_value;
            do_refresh = true;
          }
        });

        this.links.forEach(d => {
          d[attr] = d.target[attr];
          if (!exclusive) return;
          this.options["attribute-list"].forEach(function(type) {
            if (type != attr && d[attr] === true) {
              d[type] = false;
              d.target[type] = false;
            }
          });
        });
      }

      if (do_refresh) {
        if (!skip_refresh) {
          triggerRefresh(this);
        }
        if (this.countHandler()) {
          counts = {};
          counts[attr] = this.links.reduce(function(p, c) {
            return p + (c[attr] ? 1 : 0);
          }, 0);
          this.countUpdate(this, counts, this.countHandler());
        }

        if (place) {
          this.placenodes();
        }
      }
    }

    if (attr != "tag") {
      const selection = this.getSelection();
      // Call legacy callback for backward compatibility
      if (this._selectionCallback) {
        this._selectionCallback(selection);
      }
      // Emit event for new event system
      this.emit('selectionChange', selection);
    }

    this.refresh();
    this.update();
    return this;
  }

  /**
   * Get nodes which are currently selected.
   *
   * @returns {Array} An array of nodes that match the current selection.
   */
  function getSelection() {
    return selectAllDescendants(this.phylotree.getRootNode(), true, true).filter(d => {
      return d[this.selection_attribute_name];
    });
  }

  /**
   * Select all descendents of a given node, with options for selecting
   * terminal/internal nodes.
   *
   * @param {Node} node The node whose descendents should be selected.
   * @param {Boolean} terminal Whether to include terminal nodes.
   * @param {Boolean} internal Whther to include internal nodes.
   * @returns {Array} An array of selected nodes.
   */
  function selectAllDescendants(node, terminal, internal) {

    let selection = [];

    function sel(d) {
      if (isLeafNode(d)) {
        if (terminal) {
          if (d != node) selection.push(d);
        }
      } else {
        if (internal) {
          if (d != node) selection.push(d);
        }
        d.children.forEach(sel);
      }
    }

    sel(node);
    return selection;
  }

  /**
   * Getter/setter for the selection callback. This function is called
   * every time the current selection is modified, and its argument is
   * an array of nodes that make up the current selection.
   *
   * @param {Function} callback (Optional) The selection callback function.
   * @returns The current ``_selectionCallback`` if getting, or the current ``this`` if setting.
   */
  function selectionCallback(callback) {
    if (!callback) return this._selectionCallback;
    this._selectionCallback = callback;
    return this;
  }

  /**
   * Select nodes by their names.
   *
   * @param {string[]} names - Array of node names to select.
   * @returns {this} For chaining.
   * @example
   * tree.selectNodes(['HUMAN', 'CHIMP', 'GORILLA']);
   */
  function selectNodes(names) {
    if (!names || !Array.isArray(names) || names.length === 0) {
      return this;
    }

    const nodesToSelect = this.phylotree.nodes.descendants()
      .filter(node => names.includes(node.data.name));

    if (nodesToSelect.length > 0) {
      this.modifySelection(nodesToSelect, this.selection_attribute_name, false, false, 'true');
    }

    return this;
  }

  /**
   * Deselect nodes by their names.
   *
   * @param {string[]} names - Array of node names to deselect.
   * @returns {this} For chaining.
   * @example
   * tree.deselectNodes(['HUMAN']);
   */
  function deselectNodes(names) {
    if (!names || !Array.isArray(names) || names.length === 0) {
      return this;
    }

    const nodesToDeselect = this.phylotree.nodes.descendants()
      .filter(node => names.includes(node.data.name));

    if (nodesToDeselect.length > 0) {
      this.modifySelection(nodesToDeselect, this.selection_attribute_name, false, false, 'false');
    }

    return this;
  }

  /**
   * Clear all current selection.
   *
   * @returns {this} For chaining.
   * @example
   * tree.clearSelection();
   */
  function clearSelection() {
    const allNodes = this.phylotree.nodes.descendants();
    this.modifySelection(allNodes, this.selection_attribute_name, false, false, 'false');
    return this;
  }

  var menus = /*#__PURE__*/Object.freeze({
    __proto__: null,
    addCustomMenu: addCustomMenu,
    clearSelection: clearSelection,
    deselectNodes: deselectNodes,
    getSelection: getSelection,
    menuOpensOn: menuOpensOn,
    modifySelection: modifySelection,
    nodeDropdownMenu: nodeDropdownMenu,
    openNodeMenu: openNodeMenu,
    selectAllDescendants: selectAllDescendants,
    selectNodes: selectNodes,
    selectionCallback: selectionCallback
  });

  /**
   * Event emitter mixin for phylotree TreeRender
   * Provides on/off/emit pattern for tree events
   * @module render/event-emitter
   */

  /**
   * Register an event listener
   * @param {string} eventName - Event name (nodeClick, branchClick, nodeHover,
   *                             contextMenu, rendered, selectionChange, collapsed, rerooted)
   * @param {Function} callback - Handler function
   * @returns {this} For chaining
   * @example
   * tree.on('nodeClick', (node, event) => console.log(node.data.name));
   * tree.on('selectionChange', (selectedNodes) => updatePanel(selectedNodes));
   */
  function on(eventName, callback) {
    if (!this._eventListeners) {
      this._eventListeners = {};
    }
    if (!this._eventListeners[eventName]) {
      this._eventListeners[eventName] = [];
    }
    this._eventListeners[eventName].push(callback);
    return this;
  }

  /**
   * Remove an event listener
   * @param {string} eventName - Event name
   * @param {Function} callback - Handler to remove (must be same reference)
   * @returns {this} For chaining
   * @example
   * const handler = (node) => console.log(node);
   * tree.on('nodeClick', handler);
   * tree.off('nodeClick', handler);
   */
  function off(eventName, callback) {
    if (this._eventListeners && this._eventListeners[eventName]) {
      this._eventListeners[eventName] = this._eventListeners[eventName]
        .filter(cb => cb !== callback);
    }
    return this;
  }

  /**
   * Emit an event to all registered listeners
   * @param {string} eventName - Event name
   * @param {...*} args - Arguments to pass to listeners
   * @returns {this} For chaining
   * @private
   */
  function emit(eventName, ...args) {
    if (this._eventListeners && this._eventListeners[eventName]) {
      this._eventListeners[eventName].forEach(callback => {
        try {
          callback.apply(this, args);
        } catch (e) {
          console.error(`Error in ${eventName} event handler:`, e);
        }
      });
    }
    return this;
  }

  var eventEmitter = /*#__PURE__*/Object.freeze({
    __proto__: null,
    emit: emit,
    off: off,
    on: on
  });

  /**
   * Multi-set selection management for phylotree
   * @module render/selection-sets
   */

  /**
   * Initialize multi-set selection mode.
   * Called automatically during render when selection-mode is 'multi-set'.
   *
   * @param {Array<{name: string, color: string}>} sets - Array of selection set definitions.
   * @private
   */
  function initializeSelectionSets(sets) {
    this._selectionSets = {};
    this._activeSetName = null;

    // ignore malformed entries such as null or {} rather than throwing
    sets = sets.filter(set => set && typeof set.name === "string");

    sets.forEach(set => {
      this._selectionSets[set.name] = {
        name: set.name,
        color: set.color,
        members: new Set()
      };
    });

    // Set first set as active by default
    if (sets.length > 0) {
      this._activeSetName = sets[0].name;
    }

    // On re-render (e.g. after reroot) restore the active set and rebuild the
    // members from the flags that persist on the nodes.
    const remembered = this.phylotree.__activeSelectionSet;
    if (remembered && this._selectionSets[remembered]) {
      this._activeSetName = remembered;
    }
    this.phylotree.__activeSelectionSet = this._activeSetName;

    this.phylotree.nodes.descendants().forEach(node => {
      if (node._selectionSet && this._selectionSets[node._selectionSet]) {
        this._selectionSets[node._selectionSet].members.add(node);
      }
    });

    // Inject CSS for set colors
    this._injectSetStyles(sets);
  }

  /**
   * Inject dynamic CSS styles for selection set colors.
   *
   * @param {Array<{name: string, color: string}>} sets - Array of selection set definitions.
   * @private
   */
  function _injectSetStyles(sets) {
    const styleId = "phylotree-selection-set-styles";
    let styleEl = document.getElementById(styleId);

    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = styleId;
      document.head.appendChild(styleEl);
    }

    const css = sets.map(set => {
      const safeName = set.name.replace(/[^a-zA-Z0-9-_]/g, '_');
      return `
      .phylotree-set-${safeName} path.branch {
        stroke: ${set.color} !important;
      }
      .phylotree-set-${safeName} .node circle {
        fill: ${set.color} !important;
      }
      .phylotree-set-branch-${safeName} {
        stroke: ${set.color} !important;
      }
    `;
    }).join('\n');

    styleEl.textContent = css;
  }

  /**
   * Set the active selection set. Clicks will add nodes to this set.
   *
   * @param {string} name - Name of the set to activate.
   * @returns {this} For chaining.
   * @example
   * tree.setActiveSet('foreground');
   */
  function setActiveSet(name) {
    if (this._selectionSets && this._selectionSets[name]) {
      this._activeSetName = name;
      this.phylotree.__activeSelectionSet = name;
    } else {
      console.warn(`Selection set '${name}' not found`);
    }
    return this;
  }

  /**
   * Get the currently active selection set name.
   *
   * @returns {string|null} Active set name or null if not in multi-set mode.
   * @example
   * const activeSet = tree.getActiveSet(); // 'foreground'
   */
  function getActiveSet() {
    return this._activeSetName;
  }

  /**
   * Get all members (nodes) of a selection set.
   *
   * @param {string} setName - Name of the selection set.
   * @returns {Node[]} Array of nodes in the set.
   * @example
   * const foregroundNodes = tree.getSetMembers('foreground');
   */
  function getSetMembers(setName) {
    if (!this._selectionSets || !this._selectionSets[setName]) {
      return [];
    }

    const members = this._selectionSets[setName].members;
    return this.phylotree.nodes.descendants()
      .filter(node => members.has(node));
  }

  /**
   * Add a node, or several nodes, to a selection set. An array is added with a
   * single redraw.
   *
   * @param {Node|string|Array<Node|string>} node - Node object, node name, or an array of them.
   * @param {string} setName - Target set name.
   * @returns {this} For chaining.
   * @example
   * tree.addToSet('HUMAN', 'foreground');
   * tree.addToSet(nodeObject, 'background');
   * tree.addToSet(['HUMAN', 'CHIMP'], 'foreground');
   */
  function addToSet(node, setName) {
    if (!this._selectionSets || !this._selectionSets[setName]) {
      console.warn(`Selection set '${setName}' not found`);
      return this;
    }

    // An array adds every node with a single redraw at the end; adding nodes
    // one call at a time redrew the whole tree for each of them (510 updates
    // for "All descendant branches" on a 256-tip tree).
    const batch = Array.isArray(node) ? node : [node];
    let added = 0;

    batch.forEach(one => {
      // Membership is keyed by node identity; names are resolved here so that
      // unnamed or duplicate-named nodes do not share membership.
      const nodeObj = typeof one === "string"
        ? this.phylotree.getNodeByName(one)
        : one;

      if (!nodeObj) return;

      // Remove from all other sets (mutually exclusive)
      Object.keys(this._selectionSets).forEach(otherSet => {
        this._selectionSets[otherSet].members.delete(nodeObj);
      });

      this._selectionSets[setName].members.add(nodeObj);
      nodeObj._selectionSet = setName;
      added++;

      this.emit("setChange", {
        action: "add",
        set: setName,
        node: nodeObj,
        allSets: this._getSetsSummary()
      });
    });

    if (added) {
      // update() reclassifies and restyles every branch (refresh() did the
      // same work a second time)
      this.update();
    }

    return this;
  }

  /**
   * Remove a node from a selection set.
   *
   * @param {Node|string} node - Node object or node name.
   * @param {string} setName - Target set name.
   * @returns {this} For chaining.
   * @example
   * tree.removeFromSet('HUMAN', 'foreground');
   */
  function removeFromSet(node, setName) {
    if (!this._selectionSets || !this._selectionSets[setName]) {
      return this;
    }

    const nodeObj = typeof node === "string"
      ? this.phylotree.getNodeByName(node)
      : node;

    if (nodeObj && this._selectionSets[setName].members.has(nodeObj)) {
      this._selectionSets[setName].members.delete(nodeObj);
      delete nodeObj._selectionSet;

      this.emit("setChange", {
        action: "remove",
        set: setName,
        node: nodeObj,
        allSets: this._getSetsSummary()
      });

      this.update();
    }

    return this;
  }

  /**
   * Get a summary of all sets and their members.
   *
   * @returns {Object} Object with set names as keys and arrays of node names as values.
   * @private
   */
  function _getSetsSummary() {
    const summary = {};
    if (this._selectionSets) {
      Object.keys(this._selectionSets).forEach(setName => {
        summary[setName] = Array.from(this._selectionSets[setName].members,
          node => node.data.name);
      });
    }
    return summary;
  }

  /**
   * Handle click in multi-set mode.
   * Adds the clicked node to the active set.
   *
   * @param {Node} node - The clicked node.
   * @private
   */
  function handleMultiSetClick(node) {
    if (!this._activeSetName || !this._selectionSets) {
      return;
    }

    const currentSet = node._selectionSet;

    if (currentSet === this._activeSetName) {
      // Already in active set, remove it
      this.removeFromSet(node, this._activeSetName);
    } else {
      // Add to active set (removes from other sets automatically)
      this.addToSet(node, this._activeSetName);
    }
  }

  /**
   * Check if a node belongs to a specific set.
   *
   * @param {Node} node - The node to check.
   * @param {string} setName - The set name to check.
   * @returns {boolean} True if node is in the set.
   */
  function isInSet(node, setName) {
    if (!this._selectionSets || !this._selectionSets[setName]) {
      return false;
    }
    return this._selectionSets[setName].members.has(node);
  }

  /**
   * Get the set name a node belongs to.
   *
   * @param {Node} node - The node to check.
   * @returns {string|null} The set name or null if not in any set.
   */
  function getNodeSet(node) {
    return node._selectionSet || null;
  }

  var selectionSets = /*#__PURE__*/Object.freeze({
    __proto__: null,
    _getSetsSummary: _getSetsSummary,
    _injectSetStyles: _injectSetStyles,
    addToSet: addToSet,
    getActiveSet: getActiveSet,
    getNodeSet: getNodeSet,
    getSetMembers: getSetMembers,
    handleMultiSetClick: handleMultiSetClick,
    initializeSelectionSets: initializeSelectionSets,
    isInSet: isInSet,
    removeFromSet: removeFromSet,
    setActiveSet: setActiveSet
  });

  // replacement for d3.functor
  function constant(x) {
    return function() {
      return x;
    };
  }

  class TreeRender {
    constructor(phylotree, options = {}) {
      this.css_classes = Object.assign({}, css_classes, options["css-classes"]);
      this.phylotree = phylotree;
      this.container = options.container;
      this.separation = function(_node, _previous) {
        return 0;
      };

      this._nodeLabel = this.defNodeLabel;
      this.svg = null;
      this._selectionCallback = null;
      this._eventListeners = {};
      this.scales = [1, 1];
      this.size = [1, 1];
      this.fixed_width = [14, 30];
      this.scale_bar_font_size = 12;

      this.draw_branch = draw_line;
      this.draw_scale_bar = null;
      this.edge_placer = lineSegmentPlacer;
      this.count_listener_handler = function() {};
      this.layout_listener_handler = function() {};
      this.node_styler = undefined;
      this.edge_styler = undefined;
      this.selection_attribute_name = "selected";
      this.right_most_leaf = 0;
      this.label_width = 0;
      this.radial_center = 0;
      this.radius = 1;
      this.radius_pad_for_bubbles = 0;
      this.rescale_nodeSpan = 1;
      this.relative_nodeSpan = function(_node) {
        return this.nodeSpan(_node) / this.rescale_nodeSpan;
      };

      let default_options = {
        layout: "left-to-right",
        logger: console,
        branches: "step",
        scaling: true,
        bootstrap: false,
        "color-fill": true,
        "font-size": 14,
        "internal-names": false,
        selectable: true,
        // restricted-selectable can take an array of predetermined
        // selecters that are defined in phylotree.predefined_selecters
        // only the defined functions will be allowed when selecting
        // branches
        "restricted-selectable": false,
        collapsible: true,
        "left-right-spacing": "fixed-step", //'fit-to-size',
        "top-bottom-spacing": "fixed-step",
        "left-offset": 0,
        "show-scale": "top",
        // currently not implemented to support any other positioning
        "draw-size-bubbles": false,
        "bubble-styler": this.radius_pad_for_bubbles,
        "binary-selectable": false,
        "is-radial": false,
        "is-unrooted": false,
        "attribute-list": [],
        "max-radius": 768,
        "annular-limit": 0.38196601125010515,
        compression: 0.2,
        "align-tips": false,
        "maximum-per-node-spacing": 100,
        "minimum-per-node-spacing": 2,
        "maximum-per-level-spacing": 100,
        "minimum-per-level-spacing": 10,
        node_circle_size: constant(3),
        transitions: null,
        brush: true,
        reroot: true,
        hide: true,
        "label-nodes-with-name": false,
        zoom: false,
        "show-menu": true,
        "menu-trigger": "click",
        "show-labels": true,
        "node-styler": null,
        "edge-styler": null,
        "node-span": null,
        "responsive": false,
        "preserve-aspect-ratio": "xMidYMid meet",
        "selection-mode": "single",
        "selection-sets": [],
        "initial-selection": [],
        "initial-sets": {}
      };

      this.ensure_size_is_in_px = function(value) {
        return typeof value === "number" ? value + "px" : value;
      };

      this.options = ___namespace.defaults(options, default_options);

      this.font_size = this.options["font-size"];
      this.offsets = [0, this.font_size / 2];
      this.shown_font_size = this.font_size;

      this.width = this.options.width || 800;
      this.height = this.options.height || 600;

      this.node_styler = this.options['node-styler'];
      this.edge_styler = this.options['edge-styler'];

      // Store zoom state to preserve across updates
      this.currentZoomTransform = null;
      this.baseTransform = { x: 0, y: 0 };

      this.nodeSpan = this.options['node-span'];

      if(!this.nodeSpan) {
        this.nodeSpan = function(_node) {
          return 1;
        };
      }

      const spans = this.phylotree.nodes
        .descendants()
        .filter(d => isLeafNode(d) || this.showInternalName(d))
        .map(d => this.nodeSpan(d))
        .filter(v => typeof v === "number" && isFinite(v) && v > 0);
      this.rescale_nodeSpan = spans.length ? Math.min(...spans) : 1;

      this.undef_BL = false;
      this.initialize_svg(this.container);
      this.links = this.phylotree.nodes.links();
      this.initializeEdgeLabels();
      this.update();
      d3PhylotreeAddEventListener();

      // Initialize multi-set selection if configured
      if (this.options["selection-mode"] === "multi-set" &&
          Array.isArray(this.options["selection-sets"]) &&
          this.options["selection-sets"].length > 0) {
        this.initializeSelectionSets(this.options["selection-sets"]);
      }

      // Apply initial selection if configured
      this.applyInitialSelection();
    }

    /**
     * Apply initial selection from render options.
     * @private
     */
    applyInitialSelection() {
      // Single selection mode
      if (Array.isArray(this.options["initial-selection"]) &&
          this.options["initial-selection"].length > 0) {
        this.selectNodes(this.options["initial-selection"]);
      }

      // Multi-set mode
      if (this.options["selection-mode"] === "multi-set" &&
          this.options["initial-sets"] &&
          typeof this.options["initial-sets"] === "object" &&
          !Array.isArray(this.options["initial-sets"]) &&
          this._selectionSets &&
          !this.phylotree.__initialSetsApplied) {
        // applied once per tree, and only once a requested set is defined
        Object.entries(this.options["initial-sets"]).forEach(([setName, nodeNames]) => {
          if (!Array.isArray(nodeNames) || !this._selectionSets[setName]) return;
          this.phylotree.__initialSetsApplied = true;
          // one redraw for the whole set
          this.addToSet(nodeNames, setName);
        });
      }
    }

    pad_height() {
      if (this.draw_scale_bar) {
        return this.scale_bar_font_size + 25;
      }

      return 0;
    }

    pad_width() {
      // reset label_width
      this.label_width = this._label_width(this.shown_font_size);

      const _label_width = this.options["show-labels"] ? this.label_width : 0;
      return this.offsets[1] + this.options["left-offset"] + _label_width;
    }

    /**
     * Collapses a given node.
     *
     * @param {Node} node A node to be collapsed.
     */
    collapse_node(n) {
      if (!isNodeCollapsed(n)) {
        n.collapsed = true;
      }
    }

    /**
     * Get or set the size of tree in pixels.
     *
     * @param {Array} attr (optional) An array of the form ``[height, width]``.
     * @returns {Phylotree} The current ``size`` array if getting, or the current ``phylotree``
     * if setting.
     */
    set_size(attr) {
      if (!arguments.length) {
        return this.size;
      }

      let phylo_attr = attr;

      // the size fit-to-size layouts fit into; this.size itself is replaced
      // by the drawn size after every update (resizeSvg)
      this.fit_size = [phylo_attr[0], phylo_attr[1]];

      if (this.options["top-bottom-spacing"] != "fixed-step") {
        this.size[0] = phylo_attr[0];
      }
      if (this.options["left-right-spacing"] != "fixed-step") {
        this.size[1] = phylo_attr[1];
      }

      return this;
    }

    /**
     * Getter/setter for the SVG element for the Phylotree to be rendered in.
     *
     * @param {d3-selection} svg_element (Optional) SVG element to render within, selected by D3.
     * @returns The selected SVG element if getting, or the current ``phylotree`` if setting.`
     */
    initialize_svg(svg_element) {
      //if (!arguments.length) return this.svg;

      if (this.svg !== svg_element) {
        select(svg_element)
          .select("svg")
          .remove();

        this.svg = create$1("svg");

        if (this.options["responsive"]) {
          // Responsive mode: use viewBox for scaling
          this.svg
            .attr("viewBox", `0 0 ${this.width} ${this.height}`)
            .attr("preserveAspectRatio", this.options["preserve-aspect-ratio"])
            .style("width", "100%")
            .style("height", "auto")
            .style("max-width", "100%");
        } else {
          // Fixed mode: explicit width/height
          this.svg
            .attr("width", this.width)
            .attr("height", this.height);
        }

        this.set_size([this.height, this.width]);

        if (this.css_classes["tree-container"] == "phylotree-container") {
          this.svg.selectAll("*").remove();
          this.svg.append("defs");
        }

        select(this.container)
          .on(
            "click",
            d => {
              this.handle_node_click(null);
            },
            true
          )
          .on(
            "contextmenu",
            d => {
              if (this.menuOpensOn("contextmenu")) this.handle_node_click(null);
            },
            true
          );
      }

      return this;
    }

    update_layout(new_json, do_hierarchy) {
      if (do_hierarchy) {
        this.nodes = hierarchy(new_json);
        this.nodes.each(function(d) {
          d.id = null;
        });
      }

      this.update();
      this.syncEdgeLabels();
    }

    /**
     * Update the current phylotree, i.e., alter the svg
     * elements.
     *
     * @param {Boolean} transitions (Optional) Toggle whether transitions should be shown.
     * @returns The current ``phylotree``.
     */
    update(transitions) {

      var self = this;

      //if (!this.svg) return this;

      // the topology may have changed since the last update
      this.links = this.phylotree.nodes.links();

      this.placenodes();

      // Sync edge labels BEFORE drawing edges so that edge.selected reflects node.selected
      // This is critical for custom edge stylers that rely on selection state
      this.syncEdgeLabels();

      transitions = this.transitions(transitions);

      let node_id = 0;

      let enclosure = this.svg
        .selectAll("." + this.css_classes["tree-container"])
        .data([0]);

      // Store base transform for composition with zoom
      this.baseTransform = {
        x: this.offsets[1] + this.options["left-offset"],
        y: this.pad_height()
      };

      enclosure
        .enter()
        .append("g")
        .attr("class", this.css_classes["tree-container"])
        .merge(enclosure)
        .attr("transform", d => {
          // Compose base transform with current zoom transform if present
          if (this.currentZoomTransform && this.options["zoom"]) {
            const zt = this.currentZoomTransform;
            return `translate(${zt.x + this.baseTransform.x * zt.k}, ${zt.y + this.baseTransform.y * zt.k}) scale(${zt.k})`;
          }
          return this.d3PhylotreeSvgTranslate([
            this.baseTransform.x,
            this.baseTransform.y
          ]);
        });

      if (this.draw_scale_bar) {
        let scale_bar = this.svg
          .selectAll("." + this.css_classes["tree-scale-bar"])
          .data([0]);

        scale_bar
          .enter()
          .append("g")
          .attr("class", this.css_classes["tree-scale-bar"])
          .style("font-size", this.ensure_size_is_in_px(this.scale_bar_font_size))
          .merge(scale_bar)
          .attr("transform", d => {
            return this.d3PhylotreeSvgTranslate([
              this.offsets[1] + this.options["left-offset"],
              this.pad_height() - 10
            ]);
          })
          .call(this.draw_scale_bar);

        scale_bar.selectAll("text").style("text-anchor", "end");
      } else {
        this.svg.selectAll("." + this.css_classes["tree-scale-bar"]).remove();
      }

      enclosure = this.svg
        .selectAll("." + this.css_classes["tree-container"])
        .data([0]);

      this.updateCollapsedClades(transitions);

      let drawn_links = enclosure
        .selectAll(edgeCssSelectors(this.css_classes))
        .data(this.links.filter(edgeVisible), d => {
          return d.target.id || (d.target.id = ++node_id);
        });

      if (transitions) {
        drawn_links.exit().remove();
      } else {
        drawn_links.exit().remove();
      }

      drawn_links
        .enter()
        .insert("path", ":first-child")
        .merge(drawn_links)
        .each(function(d) {
          self.drawEdge(this, d, transitions);
        });

      let drawn_nodes = enclosure
        .selectAll(nodeCssSelectors(this.css_classes))
        .data(
          this.phylotree.nodes.descendants().filter(nodeVisible),
          d => {
            return d.id || (d.id = ++node_id);
          }
        );

      drawn_nodes.exit().remove();

      drawn_nodes = drawn_nodes
        .enter()
        .append("g")
        .merge(drawn_nodes)
        .attr("class", d => this.reclassNode(d))
        .attr("transform", d => {
          const should_shift =
            this.options["layout"] == "right-to-left" && isLeafNode(d);

          d.screen_x = xCoord(d);
          d.screen_y = yCoord(d);

          return this.d3PhylotreeSvgTranslate([
            should_shift ? 0 : d.screen_x,
            d.screen_y
          ]);
        })
        .each(function(d) {
          self.drawNode(this, d, transitions);
        })
        .attr("transform", d => {
          if (!___namespace.isUndefined(d.screen_x) && !___namespace.isUndefined(d.screen_y)) {
            return "translate(" + d.screen_x + "," + d.screen_y + ")";
          }
        });

      if (this.options["label-nodes-with-name"]) {
        drawn_nodes.attr("id", d => {
          return "node-" + d.name;
        });
      }

      this.resizeSvg(this.phylotree, this.svg, transitions);

      if (this.options["brush"]) {
        var brush = enclosure
          .selectAll("." + this.css_classes["tree-selection-brush"])
          .data([0])
          .enter()
          .insert("g", ":first-child")
          .attr("class", this.css_classes["tree-selection-brush"]);

        var brush_object = brush_default()
          .on("brush", (event, d) => {
            var extent = event.selection,
              shown_links = this.links.filter(edgeVisible);
            var selected_links = shown_links
                .filter((d, i) => {
                  return (
                    d.source.screen_x >= extent[0][0] &&
                    d.source.screen_x <= extent[1][0] &&
                    d.source.screen_y >= extent[0][1] &&
                    d.source.screen_y <= extent[1][1] &&
                    d.target.screen_x >= extent[0][0] &&
                    d.target.screen_x <= extent[1][0] &&
                    d.target.screen_y >= extent[0][1] &&
                    d.target.screen_y <= extent[1][1]
                  );
                })
                .map(d => {
                  return d.target;
                });

            this.modifySelection(

              this.links.map(d => {
                return d.target;
              }),
              "tag",
              false,
              selected_links.length > 0,
              "false"
            );

            this.modifySelection(selected_links, "tag", false, false, "true");

          })
          .on("end", () => {
            //brush.call(d3.event.target.clear());
          });

        brush.call(brush_object);
      }

      // Note: syncEdgeLabels() is called at the start of update() before edges are drawn
      // to ensure selection state is synced before reclassEdge and edge_styler run

      if (this.options["zoom"]) {
        // Create zoom behavior if not already created
        if (!this.zoomBehavior) {
          this.zoomBehavior = zoom()
            .scaleExtent([0.1, 10])
            .on("zoom", (event) => {
              // Store the current zoom transform
              this.currentZoomTransform = event.transform;

              // Compose zoom transform with base transform
              const zt = event.transform;
              const composedTransform = `translate(${zt.x + this.baseTransform.x * zt.k}, ${zt.y + this.baseTransform.y * zt.k}) scale(${zt.k})`;

              // Use this.svg.select() to target only this tree instance (not global d3.select)
              this.svg.select("." + this.css_classes["tree-container"]).attr("transform", composedTransform);

              // Apply same transform to scale bar
              this.svg.select("." + this.css_classes["tree-scale-bar"]).attr("transform", d => {
                return `translate(${zt.x + this.baseTransform.x * zt.k}, ${zt.y + (this.baseTransform.y - 10) * zt.k}) scale(${zt.k})`;
              });
            });
        }

        this.svg.call(this.zoomBehavior);

        // Restore zoom transform if we have one stored (preserves zoom across updates)
        if (this.currentZoomTransform) {
          this.svg.call(this.zoomBehavior.transform, this.currentZoomTransform);
        }
      }

      // Emit rendered event
      this.emit('rendered');

      return this;
    }

    _handle_single_node_layout(
      a_node
    ) {
      let _nodeSpan = this.nodeSpan(a_node) / this.rescale_nodeSpan;
      // compute the relative size of nodes (0,1)
      // sum over all nodes is 1
      this.x = a_node.x =
        this.x +
        this.separation(this.last_node, a_node) +
        (this.last_span + _nodeSpan) * 0.5;
        
   
      // separation is a user-settable callback to add additional spacing on nodes
      this._extents[1][1] = Math.max(this._extents[1][1], a_node.y);
      this._extents[1][0] = Math.min(
        this._extents[1][0],
        a_node.y - _nodeSpan * 0.5
      );
      

      if (this.is_under_collapsed_parent) {
         this._extents[0][1] = Math.max(
          this._extents[0][1],
          this.save_x +
            (a_node.x - this.save_x) * this.options["compression"] +
            this.save_span +
            (_nodeSpan * 0.5 + this.separation(this.last_node, a_node)) *
              this.options["compression"]
        );      
      } else {
        this._extents[0][1] = Math.max(
          this._extents[0][1],
          this.x + _nodeSpan * 0.5 + this.separation(this.last_node, a_node)
        );
      }


      this.last_node = a_node;
      this.last_span = _nodeSpan;
      
    }

    tree_layout(a_node) {
      /**
              for each node: 
                  y: the y coordinate is root to tip
                      (left to right in cladogram layout, radius is radial layout
                  x : the x coordinate is top-most to bottom-most 
                      (top to bottom in cladogram layout, angle in radial layout)
                  
                  
           @return the x-coordinate of a_node or undefined in the node is not displayed
                   (hidden or under a collapsed node)
          */


      // do not layout hidden nodes
      if (nodeNotshown(a_node)) {
        return undefined;
      }

      let is_leaf = isLeafNode(a_node);

      // the next four members are radial layout options
      a_node.text_angle = null; // the angle at which text is being laid out
      a_node.text_align = null; // css alignment option for node labels
      a_node.radius = null; // radial layout radius
      a_node.angle = null; // radial layout angle (in radians)

      /** determine the root-to-tip location of this node;
              
        the root node receives the co-ordinate of 0
        
        if the tree has branch lengths, then the placement of each node is simply the 
        total branch length to the root
        
        if the tree has no branch lengths, all leaves get the same depth ("number of internal nodes on the deepest path")
        and all internal nodes get the depth in integer units of the # of internal nodes on the path to the root + 1
          
      */

      /** _extents computes a bounding box for the tree (initially NOT in screen 
              coordinates)

          all account for node sizes

          _extents [1][0] -- the minimum x coordinate (breadth)
          _extents [1][1] -- the maximum y coordinate (breadth)
          _extents [1][0] -- the minimum y coordinate (root-to-tip, or depthwise)
          _extents [1][1] -- the maximum y coordinate (root-to-tip, or depthwise)

      */


      // last node laid out in the top bottom hierarchy

      if (a_node["parent"]) {
        if (this.do_scaling) {
          if (this.undef_BL) {
            return 0;
          }

          a_node.y = this.phylotree.branch_length_accessor(a_node);

          if (typeof a_node.y !== "number" || !isFinite(a_node.y)) {
            // placenodes() falls back to an unscaled layout
            this.undef_BL = true;
            return 0;
          }
          a_node.y += a_node.parent.y;
        } else {
          a_node.y = is_leaf ? this.max_depth : a_node.depth;
        }
      } else {
        this.x = 0.0;
        // the span of the last node laid out in the top to bottom hierarchy
        a_node.y = 0.0;
        this.last_node = null;
        this.last_span = 0.0;
        this._extents = [[0, 0], [0, 0]];
      }

      /** the next block has to do with top-to-bottom spacing of nodes **/

      if (is_leaf) {
        // displayed internal nodes are handled in `process_internal_node`
        this._handle_single_node_layout(
          a_node
        );
      }

      if (!is_leaf) {
        // for internal nodes
        if (
          isNodeCollapsed(a_node) &&
          !this.is_under_collapsed_parent
        ) {
          // collapsed node
          this.save_x = this.x;
          this.save_span = this.last_span * 0.5;
          this.is_under_collapsed_parent = true;
          this.process_internal_node(a_node);
          this.is_under_collapsed_parent = false;
   
          if (typeof a_node.x === "number") {
            a_node.x =
              this.save_x +
              (a_node.x -this.save_x) * this.options["compression"] +
              this.save_span;

            a_node.collapsed = [[a_node.x, a_node.y]];

            var map_me = n => {
              // hidden tips have no (or stale) coordinates
              if (nodeNotshown(n)) return;

              n.hidden = true;

              if (isLeafNode(n)) {
                if (typeof n.x !== "number" || typeof n.y !== "number") return;

                this.x = n.x =
                  this.save_x +
                  (n.x - this.save_x) * this.options["compression"] +
                  this.save_span;

                a_node.collapsed.push([n.x, n.y]);
              } else {
                n.children.map(map_me);
              }
            };

            this.x = this.save_x;
            map_me(a_node);
           

            a_node.collapsed.splice(1, 0, [this.save_x, a_node.y]);
            a_node.collapsed.push([this.x, a_node.y]);
            a_node.collapsed.push([a_node.x, a_node.y]);
            a_node.hidden = false;
          }
        } else {
          // normal node, or under a collapsed parent
          this.process_internal_node(a_node);
        }
      }

      return a_node.x;
    }

    process_internal_node(a_node) {
      /** 
              decide if the node will be shown, and compute its top-to-bottom (breadthwise)
              placement 
          */

      let count_undefined = 0;

      if (this.showInternalName(a_node)) {
        // do in-order traversal to allow for proper internal node spacing
        // (x/2) >> 0 is integer division
        let half_way = (a_node.children.length / 2) >> 0;
        let displayed_children = 0;
        let managed_to_display = false;

        for (let child_id = 0; child_id < a_node.children.length; child_id++) {
          let child_x = this.tree_layout(a_node.children[child_id]);//.bind(this);

          if (typeof child_x == "number") {
            displayed_children++;
          }

          if (displayed_children > 0 && displayed_children >= half_way && !managed_to_display) {
            this._handle_single_node_layout(a_node);
            managed_to_display = true;
          }
        }

        if (displayed_children == 0) {
          a_node.notshown = true;
          a_node.x = undefined;
        } else {
          if (!managed_to_display) {
            this._handle_single_node_layout(a_node);
          }
        }
      } else {
        // postorder layout
        a_node.x = a_node.children
          .map(this.tree_layout.bind(this))
          .reduce((a, b) => {
            if (typeof b == "number") return a + b;
            count_undefined += 1;
            return a;
          }, 0.0);

        if (count_undefined == a_node.children.length) {
          a_node.notshown = true;
          a_node.x = undefined;
        } else {
          a_node.x /= a_node.children.length - count_undefined;
        }
      }
    }

    do_lr(at_least_one_dimension_fixed) {
      if (this.radial() && at_least_one_dimension_fixed) {
        this.offsets[1] = 0;
      }

      if (this.options["left-right-spacing"] == "fixed-step") {
        this.size[1] = this.max_depth * this.fixed_width[1];

        this.scales[1] = 
          (this.size[1] - this.offsets[1] - this.options["left-offset"]) /
          (this._extents[1][1] || 1);

        this.label_width = this._label_width(this.shown_font_size);

        if (this.radial()) {
          this.label_width *= 2;
        }
      } else {
        this.label_width = this._label_width(this.shown_font_size);

        // Only updates the local parameter; the caller's flag is unchanged.
        // eslint-disable-next-line no-useless-assignment
        at_least_one_dimension_fixed = true;

        let available_width =
          this.size[1] - this.offsets[1] - this.options["left-offset"];

        if (available_width * 0.5 < this.label_width) {
          this.shown_font_size *= (available_width * 0.5) / this.label_width;
          this.label_width = available_width * 0.5;
        }

        this.scales[1] =
          (this.size[1] -
            this.offsets[1] -
            this.options["left-offset"] -
            this.label_width) /
          (this._extents[1][1] || 1);
      }
    }

    /**
     * Place the current nodes, i.e., determine their coordinates based
     * on current settings.
     *
     * @returns The current ``phylotree``.
     */
    placenodes() {
      // fit-to-size dimensions start from the requested size every time: after
      // a radial update this.size holds the drawn size (2 x radius + padding),
      // and fitting into that made the tree shrink on every update
      if (this.fit_size && !this.unrooted()) {
        if (this.options["top-bottom-spacing"] != "fixed-step") {
          this.size[0] = this.fit_size[0];
        }
        if (this.options["left-right-spacing"] != "fixed-step") {
          this.size[1] = this.fit_size[1];
        }
      }

      markNotshownSubtrees(this.phylotree.nodes);

      this._extents = [
        [0, 0],
        [0, 0]
      ];

      this.x = 0.0;
      this.last_span = 0.0;
      //let x = 0.0,
      //  last_span = 0;
      
      this.last_node = null;
      this.last_span = 0.0;

      (this.save_x = this.x), (this.save_span = this.last_span * 0.5);

      this.do_scaling = this.options["scaling"];
      this.undef_BL = false;

      this.is_under_collapsed_parent = false;
      // tree_layout() places the nodes by depth when scaling is off
      this.max_depth = max$1(this.phylotree.nodes.descendants(), n => {
        return n.depth;
      });

      // Set initial x
      this.phylotree.nodes.x = this.tree_layout(
        this.phylotree.nodes,
        this.do_scaling
      );

      if (this.do_scaling && this.undef_BL) {
        // requested scaling, but some branches had no branch lengths
        // redo layout without branch lengths
        this.do_scaling = false;
        this.phylotree.nodes.x = this.tree_layout(this.phylotree.nodes);
      }

      let at_least_one_dimension_fixed = false;

      // pixels per unit of branch length, as the nodes are placed below; the
      // scale bar is built from the same number so the two cannot disagree
      let px_per_unit = null;

      this.draw_scale_bar = this.options["show-scale"] && this.do_scaling;

      // this is a hack so that phylotree.pad_height would return ruler spacing
      this.offsets[1] = Math.max(
        this.font_size,
        -this._extents[1][0] * this.fixed_width[0]
      );

      if (this.options["top-bottom-spacing"] == "fixed-step") {
        this.size[0] = this._extents[0][1] * this.fixed_width[0];
        this.scales[0] = this.fixed_width[0];
      } else {
        this.scales[0] = (this.size[0] - this.pad_height()) / (this._extents[0][1] || 1);
        at_least_one_dimension_fixed = true;
      }

      this.shown_font_size = Math.min(this.font_size, this.scales[0]);

      if (this.unrooted()) {
        // Unrooted (equal-angle) layout
        //
        // For unrooted, there's no meaningful horizontal vs vertical axis.
        // Both spacing buttons grow the canvas uniformly. Each click beyond
        // the default adds pixels in both dimensions.
        let pixelsPerClick = 40;
        let deltaV = this.fixed_width[0] - 14; // clicks from default vertical
        let deltaH = this.fixed_width[1] - 30; // clicks from default horizontal
        let extraPx = (deltaV + deltaH) * pixelsPerClick;

        let availWidth = this.width + extraPx;
        let availHeight = this.height + extraPx;
        if (availWidth < 100) availWidth = 100;
        if (availHeight < 100) availHeight = 100;

        // Reserve space for labels on all sides
        this.shown_font_size = this.font_size;
        this.label_width = this._label_width(this.shown_font_size);
        let labelPad = this.label_width + this.shown_font_size;

        computeUnrootedLayout(
          this.phylotree.nodes,
          this.scales,
          availWidth,
          availHeight,
          labelPad
        );

        // Set size so resizeSvg sizes the SVG to fit the tree
        this.size = [availHeight, availWidth];

        this.draw_branch = drawUnrootedEdge;
        this.edge_placer = unrootedSegmentPlacer;
        this.draw_scale_bar = null;
      } else if (this.radial()) {
        // map the nodes to polar coordinates
        this.draw_branch = ___namespace.partial(drawArc, this.radial_center);
        this.edge_placer = arcSegmentPlacer;

        let last_child_angle = null,
          last_circ_position = null,
          last_child_radius = null,
          min_radius = 0,
          effective_span = (this._extents[0][1] || 1) * this.scales[0];

        let compute_distance = function(r1, r2, a1, a2, annular_shift) {
          annular_shift = annular_shift || 0;
          return Math.sqrt(
            (r2 - r1) * (r2 - r1) +
              2 *
                (r1 + annular_shift) *
                (r2 + annular_shift) *
                (1 - Math.cos(a1 - a2))
          );
        };

        let max_r = 0;

        // hidden (notshown) nodes and their descendants are not laid out and
        // keep stale coordinates; leave them out of the transforms and extents
        const shown = d => !nodeOrAncestorNotshown(d);

        this.phylotree.nodes.each(d => {
          if (!shown(d)) return;
          let my_circ_position = d.x * this.scales[0];
          d.angle = (2 * Math.PI * my_circ_position) / effective_span;
          d.text_angle = d.angle - Math.PI / 2;
          d.text_angle = d.text_angle > 0 && d.text_angle < Math.PI;
          d.text_align = d.text_angle ? "end" : "start";
          d.text_angle = (d.text_angle ? 180 : 0) + (d.angle * 180) / Math.PI;
        });

        this.do_lr(at_least_one_dimension_fixed);

        this.phylotree.nodes.each(d => {
          if (!shown(d)) return;
          d.radius = (d.y * this.scales[1]) / this.size[1];
          max_r = Math.max(d.radius, max_r);
        });

        let annular_shift = 0;

        this.phylotree.nodes.each(d => {
          if (!d.children && shown(d)) {
            let my_circ_position = d.x * this.scales[0];
            if (last_child_angle !== null) {
              let required_spacing = my_circ_position - last_circ_position,
                radial_dist = compute_distance(
                  d.radius,
                  last_child_radius,
                  d.angle,
                  last_child_angle,
                  annular_shift
                );

              let local_mr =
                radial_dist > 0
                  ? required_spacing / radial_dist
                  : 10 * this.options["max-radius"];

              if (local_mr > this.options["max-radius"]) {
                // adjust the annular shift
                let dd = required_spacing / this.options["max-radius"],
                  b = d.radius + last_child_radius,
                  c =
                    d.radius * last_child_radius -
                    (dd * dd -
                      (last_child_radius - d.radius) *
                        (last_child_radius - d.radius)) /
                      2 /
                      (1 - Math.cos(last_child_angle - d.angle)),
                  st = Math.sqrt(b * b - 4 * c);

                annular_shift = Math.min(
                  this.options["annular-limit"] * max_r,
                  (-b + st) / 2
                );
                min_radius = this.options["max-radius"];
              } else {
                min_radius = Math.max(min_radius, local_mr);
              }
            }

            last_child_angle = d.angle;
            last_circ_position = my_circ_position;
            last_child_radius = d.radius;
          }
        });

        this.radius = Math.min(
          this.options["max-radius"],
          Math.max(effective_span / 2 / Math.PI, min_radius)
        );

        if (at_least_one_dimension_fixed) {
          this.radius = Math.min(
            this.radius,
            (Math.min(effective_span, this._extents[1][1] * this.scales[1]) -
              this.label_width) *
              0.5 -
              this.radius * annular_shift
          );
        }

        this.radial_center = this.radius_pad_for_bubbles = this.radius;
        this.draw_branch = ___namespace.partial(drawArc, this.radial_center);

        let scaler = 1;

        if (annular_shift) {
          scaler = max_r / (max_r + annular_shift);
          this.radius *= scaler;
        }

        // d.radius is d.y * scales[1] / size[1] (above), and cartesianToPolar
        // multiplies it by this.radius
        px_per_unit = (this.radius * this.scales[1]) / this.size[1];

        // angles span the same circumference as above (d.angle, text_angle and
        // the annular shift use effective_span): with fit-to-size, size[0] is
        // the requested height, and using it put the tips on a different
        // angle from their labels and left a gap in the circle
        const polar_size = [effective_span, this.size[1]];

        this.phylotree.nodes.each(d => {
          if (!shown(d)) return;
          cartesianToPolar(
            d,
            this.radius,
            annular_shift,
            this.radial_center,
            this.scales,
            polar_size
          );

          max_r = Math.max(max_r, d.radius);

          if (this.options["draw-size-bubbles"]) {
            this.radius_pad_for_bubbles = Math.max(
              this.radius_pad_for_bubbles,
              d.radius + this.nodeBubbleSize(d)
            );
          } else {
            this.radius_pad_for_bubbles = Math.max(
              this.radius_pad_for_bubbles,
              d.radius
            );
          }

          // a clade nested in a collapsed clade is not laid out: its flag is
          // `true` or an outline left from an earlier layout
          if (Array.isArray(d.collapsed) && !d.hidden) {
            d.collapsed = d.collapsed.map(p => {
              let z = {};
              z.x = p[0];
              z.y = p[1];
              // same radius the nodes get above: d.radius = d.y * scales[1] / size[1]
              z.radius = (p[1] * this.scales[1]) / this.size[1];
              z = cartesianToPolar(
                z,
                this.radius,
                annular_shift,
                this.radial_center,
                this.scales,
                polar_size
              );
              return [z.x, z.y];
            });

            let last_point = d.collapsed[1];

            d.collapsed = d.collapsed.filter(function(p, i) {
              if (i < 3 || i > d.collapsed.length - 4) return true;
              if (
                Math.sqrt(
                  Math.pow(p[0] - last_point[0], 2) +
                    Math.pow(p[1] - last_point[1], 2)
                ) > 3
              ) {
                last_point = p;
                return true;
              }
              return false;
            });
          }
        });

        this.size[0] = this.radial_center + this.radius / scaler;
        this.size[1] = this.radial_center + this.radius / scaler;
      } else {
        this.do_lr();

        px_per_unit = this.scales[1] * 0.8;

        this.draw_branch = draw_line;
        this.edge_placer = lineSegmentPlacer;
        this.right_most_leaf = 0;

        this.phylotree.nodes.each(d => {
          // hidden nodes (and their descendants) are not laid out; do not
          // rescale their stale coordinates
          if (nodeOrAncestorNotshown(d)) return;

          d.x *= this.scales[0];
          d.y *= px_per_unit;

          if (this.options["layout"] == "right-to-left") {
            // For RTL, always add label_width offset to shift tree right,
            // creating space on the left for labels (prevents labels overlapping branches)
            d.y = this._extents[1][1] * this.scales[1] - d.y + this.label_width;
          }


          if (isLeafNode(d)) {
            this.right_most_leaf = Math.max(
              this.right_most_leaf,
              d.y + this.nodeBubbleSize(d)
            );
          }

          if (Array.isArray(d.collapsed) && !d.hidden) {
            d.collapsed.forEach(p => {
              p[0] *= this.scales[0];
              p[1] *= px_per_unit;

              if (this.options["layout"] == "right-to-left") {
                // same mirroring as d.y above
                p[1] = this._extents[1][1] * this.scales[1] - p[1] + this.label_width;
              }
            });

            let last_x = d.collapsed[1][0];

            d.collapsed = d.collapsed.filter(function(p, i) {
              if (i < 3 || i > d.collapsed.length - 4) return true;
              if (p[0] - last_x > 3) {
                last_x = p[0];
                return true;
              }
              return false;
            });
          }
        });
      }

      if (!(px_per_unit > 0 && Number.isFinite(px_per_unit))) {
        // nothing was laid out at a usable scale, so a bar would measure nothing
        this.draw_scale_bar = null;
      }

      if (this.draw_scale_bar) {
        let domain_limit, range_limit;

        if (this.radial()) {
          range_limit = Math.min(this.radius / 5, 50);
          domain_limit = Math.pow(
            10,
            Math.ceil(Math.log(range_limit / px_per_unit) / Math.log(10))
          );

          range_limit = domain_limit * px_per_unit;

          if (range_limit < 30) {
            let stretch = Math.ceil(30 / range_limit);
            range_limit *= stretch;
            domain_limit *= stretch;
          }
        } else {
          domain_limit = this._extents[1][1] || 1;

          range_limit = domain_limit * px_per_unit;
        }

        let scale = linear()
            .domain([0, domain_limit])
            .range([0, range_limit]),
           
            scaleTickFormatter = format(".2f");

        this.draw_scale_bar = axisTop()
          .scale(scale)
          .tickFormat(function(d) {
            if (d === 0) {
              return "";
            }
            return scaleTickFormatter(d);
          });

        if (this.radial()) {
          this.draw_scale_bar.tickValues([domain_limit]);
        } else {
          let round = function(x, n) {
            return Math.round(x);
          };

          let my_ticks = scale.ticks();
          my_ticks = my_ticks.length > 1 ? my_ticks[1] : my_ticks[0];

          this.draw_scale_bar.ticks(
            Math.min(
              10,
              round(
                range_limit /
                  (this.shown_font_size *
                    scaleTickFormatter(my_ticks).length *
                    2))
            )
          );
        }
      } else {
        this.draw_scale_bar = null;
      }

      return this;
    }

    /**
     * Get or set spacing in the x-direction.
     *
     * @param {Number} attr (Optional), the new spacing value if setting.
     * @param {Boolean} skip_render (Optional), whether or not a refresh should be performed.
     * @returns The current ``spacing_x`` value if getting, or the current ``phylotree`` if setting.
     */
    spacing_x(attr, skip_render) {
      if (!arguments.length) return this.fixed_width[0];

      if (
        this.fixed_width[0] != attr &&
        attr >= this.options["minimum-per-node-spacing"] &&
        attr <= this.options["maximum-per-node-spacing"]
      ) {
        this.fixed_width[0] = attr;
        if (!skip_render) {
          this.placenodes();
        }
      }

      return this;
    }

    /**
     * Get or set spacing in the y-direction.
     *
     * @param {Number} attr (Optional), the new spacing value if setting.
     * @param {Boolean} skip_render (Optional), whether or not a refresh should be performed.
     * @returns The current ``spacing_y`` value if getting, or the current ``phylotree`` if setting.
     */
    spacing_y(attr, skip_render) {
      if (!arguments.length) return this.fixed_width[1];

      if (
        this.fixed_width[1] != attr &&
        attr >= this.options["minimum-per-level-spacing"] &&
        attr <= this.options["maximum-per-level-spacing"]
      ) {
        this.fixed_width[1] = attr;
        if (!skip_render) {
          this.placenodes();
        }
      }
      return this;
    }

    _label_width(_font_size) {
      _font_size = _font_size || this.shown_font_size;
      let width = 0;

      this.phylotree.nodes
        .descendants()
        .filter(nodeVisible)
        .forEach(node => {
          let node_width = 12 + this._nodeLabel(node).length * _font_size * 0.8;

          if (node.angle !== null) {
            node_width *= Math.max(
              Math.abs(Math.cos(node.angle)),
              Math.abs(Math.sin(node.angle))
            );
          }
          width = Math.max(node_width, width);
        });

      return width;
    }

    /**
     * Get or set the label font size.
     *
     * @param {Number} attr (Optional) The new font size; ``undefined`` resets it to 12.
     * @returns The current ``font_size`` if getting, or the current ``phylotree`` if setting.
     */
    fontSize(attr) {
      if (!arguments.length) return this.font_size;
      this.font_size = attr === undefined ? 12 : attr;
      this.shown_font_size = this.font_size;
      this.offsets = [0, this.font_size / 2];
      return this;
    }

    /**
     * Get or set the scale bar font size.
     *
     * @param {Number} attr (Optional) The new font size; ``undefined`` resets it to 12.
     * @returns The current ``scale_bar_font_size`` if getting, or the current ``phylotree`` if setting.
     */
    scaleBarFontSize(attr) {
      if (!arguments.length) return this.scale_bar_font_size;
      this.scale_bar_font_size = attr === undefined ? 12 : attr;
      return this;
    }

    node_circle_size(attr, attr2) {
      if (!arguments.length) return this.options["node_circle_size"];
      this.options["node_circle_size"] = constant(attr === undefined ? 3 : attr);
      return this;
    }

    css(opt) {
      if (arguments.length === 0) return this.css_classes;

      if (arguments.length > 2) {
        var arg = {};
        arg[opt[0]] = opt[1];
        return this.css(arg);
      }

      for (var key in this.css_classes) {
        if (key in opt && opt[key] != this.css_classes[key]) {
          this.css_classes[key] = opt[key];
        }
      }

      return this;
    }

    transitions(arg) {
      if (arg !== undefined) {
        return arg;
      }

      if (this.options["transitions"] !== null) {
        return this.options["transitions"];
      }

      return this.phylotree.nodes.descendants().length <= 300;
    }

    /**
     * Get or set CSS classes.
     *
     * @param {Object} opt Keys are the CSS class to toggle and values are
     * the parameters for that CSS class.
     * @param {Boolean} run_update (optional) Whether or not the tree should update.
     * @returns The current ``phylotree``.
     */
    css_classes(opt, run_update) {
      if (!arguments.length) return this.css_classes;

      let do_update = false;

      for (var key in this.css_classes) {
        if (key in opt && opt[key] != this.css_classes[key]) {
          do_update = true;
          this.css_classes[key] = opt[key];
        }
      }

      if (run_update && do_update) {
        this.layout();
      }

      return this;
    }

    /**
     * Lay out the tree within the SVG.
     *
     * @param {Boolean} transitions Specify whether or not transitions should occur.
     * @returns The current ``phylotree``.
     */
    layout(transitions) {
      if (this.svg) {
        this.svg.selectAll(
          "." +
            this.css_classes["tree-container"] +
            ",." +
            this.css_classes["tree-scale-bar"] +
            ",." +
            this.css_classes["tree-selection-brush"]
        );

        //.remove();
        this.d3PhylotreeTriggerLayout(this);
        return this.update();
      }

      this.d3PhylotreeTriggerLayout(this);
      return this;
    }

    handle_node_click(node, event) {
      this.nodeDropdownMenu(node, this.container, this, this.options, event);
    }

    refresh() {
      if (this.svg) {
        // for re-entrancy
        let enclosure = this.svg.selectAll(
          "." + this.css_classes["tree-container"]
        );

        let edges = enclosure
          .selectAll(edgeCssSelectors(this.css_classes))
          .attr("class", this.reclassEdge.bind(this));

        if (this.edge_styler) {
          let self = this;
          edges.each(function(d) {
            self.edge_styler(select(this), d);
          });
        }
      }

      return this;
    }

    countHandler(attr) {
      if (!arguments.length) return this.count_listener_handler;
      this.count_listener_handler = attr;
      return this;
    }

    /**
     * Get or set node styler. If setting, pass a function of two arguments,
     * ``element`` and ``data``. ``data`` exposes the underlying node so that
     * its attributes can be referenced. These can be used to apply styles to
     * ``element``, which will be a D3 selection corresponding to the SVG element
     * that makes up the current node.
     * ``transition`` is the third argument which indicates that there is an ongoing
     * d3 transition in progress
     *
     * @param {Function} attr - Optional; if setting, the node styler function to be set.
     * @returns The ``node_styler`` function if getting, or the current ``phylotree`` if setting.
     */
    style_nodes(attr) {
      if (!arguments.length) return this.node_styler;
      this.node_styler = attr;
      return this;
    }

    /**
     * Get or set edge styler. If setting, pass a function of two arguments,
     * ``element`` and ``data``. ``data`` exposes the underlying edge so that
     * its attributes can be referenced. These can be used to apply styles to
     * ``element``, which will be a D3 selection corresponding to the SVG element
     * that makes up the current edge.
     *
     * Note that, in accordance with the D3 hierarchy layout, edges will have
     * a ``source`` and ``target`` field, corresponding to the nodes that make up
     * up the associated branch.
     *
     * @param {Function} attr - Optional; if setting, the node styler function to be set.
     * @returns The ``edge_styler`` function if getting, or the current ``phylotree`` if setting.
     */
    style_edges(attr) {
      if (!arguments.length) return this.edge_styler;
      this.edge_styler = typeof attr === "function" ? attr.bind(this) : attr;
      return this;
    }

    itemSelected(item, tag) {
      return item[tag] || false;
    }

    show() {
      return this.svg.node()
    }

  }

  ___namespace.extend(TreeRender.prototype, clades);
  ___namespace.extend(TreeRender.prototype, render_nodes);
  ___namespace.extend(TreeRender.prototype, render_edges);
  ___namespace.extend(TreeRender.prototype, events);
  ___namespace.extend(TreeRender.prototype, menus);
  ___namespace.extend(TreeRender.prototype, opt);
  ___namespace.extend(TreeRender.prototype, eventEmitter);
  ___namespace.extend(TreeRender.prototype, selectionSets);

  function resortChildren(comparator, start_node, filter) {
    // ascending
    this.nodes
      .sum(function (d) {
        return d.value;
      })
      .sort(comparator);

    // if a tree is rendered in the DOM
    if (this.display) {
      this.display.update_layout(this.nodes);
      this.display.update();
    }

    return this;
  }

  /**
   * Return most recent common ancestor of a set of nodes.
   * @param {Array} mrca_nodes Node names, or nodes.
   * @returns The deepest node whose descendants include all of the given nodes,
   * or undefined if there is none.
   */
  function mrca(mrca_nodes) {
    let wanted = new Set(
      mrca_nodes.map(function (mrca_node) {
        return typeof mrca_node == "string" ? mrca_node : mrca_node.data.name;
      })
    );

    let found = new Map(),
      result;

    this.traverse_and_compute(function (node) {
      let names = new Set();

      if (!node.children) {
        if (wanted.has(node.data.name)) {
          names.add(node.data.name);
        }
      } else {
        node.children.forEach(function (child) {
          found.get(child).forEach(function (name) {
            names.add(name);
          });
        });
      }

      found.set(node, names);

      if (!result && wanted.size && names.size == wanted.size) {
        result = node;
      }
    });

    return result;
  }

  /**
   * An instance of a phylotree. Sets event listeners, parses tags, and creates links
   * that represent branches.
   *
   * @param {Object} nwk - A Newick string, PhyloXML string, or hierarchical JSON representation of a phylogenetic tree.
   * @param {Object} options
   * - boostrap_values
   * - type - format type
   * @returns {Phylotree} phylotree - itself, following the builder pattern.
   * @example
   * // Create a simple phylotree from a Newick string
   * const newick = "((A:0.1,B:0.2):0.05,C:0.3)";
   * const tree = new Phylotree(newick);
   * 
   * @example
   * // Create a phylotree with options
   * const tree = new Phylotree(newick, {
   *   bootstrap_values: true,
   *   type: "newick"
   * });
   * 
   * @example
   * // Create from hierarchical JSON
   * const jsonTree = {
   *   name: "root",
   *   children: [
   *     { name: "A", length: 0.1 },
   *     { name: "B", length: 0.2 }
   *   ]
   * };
   * const tree = new Phylotree(jsonTree);
   */
  let Phylotree = class {
    constructor(nwk, options = {}) {
      this.newick_string = "";

      this.nodes = [];
      this.links = [];
      this.parsed_tags = [];
      this.partitions = [];
      this.setBranchLength(defBranchLengthAccessor);
      this.logger = options.logger || console;
      this.selection_attribute_name = "selected";

      // initialization
      var type = options.type || undefined,
        _node_data = [],
        self = this;

      // If the type is a string, check the parser_registry
      if (___namespace.isString(type)) {
        if (type in format_registry) {
          _node_data = format_registry[type](nwk, options);
        } else {
          // Hard failure
          self.logger.error(
            "type " +
              type +
              " not in registry! Available types are " +
              ___namespace.keys(format_registry)
          );
        }
      } else if (___namespace.isFunction(type)) {
        // If the type is a function, try executing the function
        try {
          _node_data = type(nwk, options);
        } catch (e) {
          // Hard failure
          self.logger.error("Could not parse custom format!");
        }
      } else {
        // this builds children and links;
        if (nwk === null || nwk === undefined) {
          throw new Error("Unable to parse tree: no tree was supplied");
        } else if (nwk.name == "root") {
          // already parsed by phylotree.js
          _node_data = { json: nwk, error: null };
        } else if (typeof nwk != "string") {
          if (typeof nwk != "object") {
            throw new Error("Unable to parse tree: expected a string or an object");
          }
          // a parser result ({json, error}) unless the object has children of
          // its own, in which case it is hierarchical JSON
          _node_data =
            "json" in nwk && !Array.isArray(nwk.children)
              ? { json: nwk.json, error: nwk.error || null }
              : { json: nwk, error: null };
        } else if (
          /^\s*<(\?xml|phyloxml|phylogeny)/i.test(nwk)
        ) {
          // xml
          _node_data = phyloxml_parser(nwk);
        } else {
          // newick string
          this.newick_string = nwk;
          _node_data = newickParser(nwk, options);
        }
      }

      if (!_node_data || !_node_data["json"]) {
        throw new Error(
          (_node_data && _node_data.error) || "Unable to parse tree"
        );
      } else {
        self.nodes = hierarchy(_node_data.json);

        // Parse tags
        let _parsed_tags = {};

        self.nodes.each((node) => {
          if (typeof node.data.name === "number") {
            node.data.name = String(node.data.name);
          } else if (node.data.name === undefined || node.data.name === null) {
            node.data.name = "";
          }
          if (node.data.bootstrap_values === "") {
            node.data.bootstrap_values = undefined;
          }
          if (node.data.annotation) {
            _parsed_tags[node.data.annotation] = true;
          }
        });

        self.parsed_tags = Object.keys(_parsed_tags);
      }

      self.links = self.nodes.links();

      // If no branch lengths are supplied, set all to 1
      if (!this.hasBranchLengths()) {
        console.warn(
          "Phylotree User Warning : NO BRANCH LENGTHS DETECTED, SETTING ALL LENGTHS TO 1"
        );
        this.setBranchLength((x) => 1);
      }

      return self;
    }

    /*
      Export the nodes of the tree with all local keys to JSON
      The return will be an array of nodes in the specified traversal_type
      ('post-order' : default, 'pre-order', or 'in-order')
      with parents and children referring to indices in that array

    */
    json(traversal_type) {
      var index = 0;

      this.traverse_and_compute(function (n) {
        n.json_export_index = index++;
      }, traversal_type);

      var node_array = new Array(index);

      index = 0;

      this.traverse_and_compute(function (n) {
        let node_copy = ___namespace.clone(n);
        delete node_copy.json_export_index;

        if (n.parent) {
          node_copy.parent = n.parent.json_export_index;
        }

        if (n.children) {
          node_copy.children = ___namespace.map(n.children, function (c) {
            return c.json_export_index;
          });
        }
        node_array[index++] = node_copy;
      }, traversal_type);

      this.traverse_and_compute(function (n) {
        delete n.json_export_index;
      }, traversal_type);

      return JSON.stringify(node_array);
    }

    /**
     * Traverse the tree in a prescribed order, and compute a value at each node.
     *
     * @param {Function} callback A function to be called on each node.
     * @param {String} traversal_type Either ``"pre-order"`` or ``"post-order"`` or ``"in-order"``.
     * @param {Node} root_node start traversal here, if provided, otherwise start at root
     * @param {Function} backtrack ; if provided, then at each node n, backtrack (n) will be called,
                                     and if it returns TRUE, traversal will NOT continue past into this
                                     node and its children
     * @example
     * // Count all nodes in the tree
     * let nodeCount = 0;
     * tree.traverse_and_compute(function(node) {
     *   nodeCount++;
     * });
     * console.log(`Tree has ${nodeCount} nodes`);
     * 
     * @example
     * // Find maximum depth in post-order traversal
     * tree.traverse_and_compute(function(node) {
     *   if (!node.children) {
     *     node.depth = 0;
     *   } else {
     *     node.depth = Math.max(...node.children.map(c => c.depth)) + 1;
     *   }
     * }, "post-order");
     * 
     * @example
     * // Add custom attributes to leaf nodes only
     * tree.traverse_and_compute(function(node) {
     *   if (!node.children) {
     *     node.data.isLeaf = true;
     *   }
     * });
     */
    traverse_and_compute(callback, traversal_type, root_node, backtrack) {
      traversal_type = traversal_type || "post-order";

      function post_order(node) {
        if (___namespace.isUndefined(node)) {
          return;
        }

        postOrder(node, callback, backtrack);
      }

      function pre_order(node) {
        preOrder(node, callback, backtrack);
      }

      function in_order(node) {
        inOrder(node, callback, backtrack);
      }

      if (traversal_type == "pre-order") {
        traversal_type = pre_order;
      } else {
        if (traversal_type == "in-order") {
          traversal_type = in_order;
        } else {
          traversal_type = post_order;
        }
      }

      traversal_type(root_node ? root_node : this.nodes);

      return this;
    }

    get_parsed_tags() {
      return this.parsed_tags;
    }

    update(json) {
      // update with new hiearchy layout
      this.nodes = json;

      this.nodes.eachBefore((node) => {
        ___namespace.each(node.children, (child) => {
          child.parent = node;
        });
        node.depth = node.parent ? node.parent.depth + 1 : 0;
      });

      this.nodes.eachAfter((node) => {
        node.height = node.children
          ? 1 + Math.max(...node.children.map((child) => child.height))
          : 0;
      });

      this.links = this.nodes.links();

      if (this.display) {
        this.display.links = this.links;
      }

      return this;
    }

    /**
     * Render the phylotree to a DOM element. Warning: Requires DOM!
     * 
     * @param {Object} options - Rendering options including container, dimensions, and styling
     * @returns {TreeRender} The display object for further customization
     * @example
     * // Basic rendering to a div element
     * const tree = new Phylotree(newick);
     * tree.render({
     *   container: "#tree-container",
     *   width: 800,
     *   height: 600
     * });
     * 
     * @example
     * // Render with custom styling options
     * const display = tree.render({
     *   container: d3.select("#my-tree"),
     *   width: 1000,
     *   height: 800,
     *   'left-right-spacing': 'fit-to-size',
     *   'top-bottom-spacing': 'fit-to-size',
     *   'show-scale': true,
     *   selectable: true,
     *   collapsible: true
     * });
     * 
     * @example
     * // Render radial tree layout
     * tree.render({
     *   container: "#radial-tree",
     *   layout: "radial",
     *   width: 600,
     *   height: 600
     * });
     */
    render(options) {
      this.display = new TreeRender(this, options);
      return this.display;
    }
  };

  Phylotree.prototype.isLeafNode = isLeafNode;
  Phylotree.prototype.selectAllDescendants = selectAllDescendants$1;
  Phylotree.prototype.mrca = mrca;
  Phylotree.prototype.hasBranchLengths = hasBranchLengths;
  Phylotree.prototype.getBranchLengths = getBranchLengths;
  Phylotree.prototype.branchName = branchName;
  Phylotree.prototype.normalizeBranchLengths = normalize;
  Phylotree.prototype.scaleBranchLengths = scale;
  Phylotree.prototype.getNewick = getNewick;
  Phylotree.prototype.getTaggedNewick = getTaggedNewick;
  Phylotree.prototype.resortChildren = resortChildren;
  Phylotree.prototype.setBranchLength = setBranchLength;
  Phylotree.prototype.maxParsimony = maxParsimony;

  Phylotree.prototype.getTipLengths = getTipLengths;
  Phylotree.prototype.leftChildRightSibling = leftChildRightSibling;

  ___namespace.extend(Phylotree.prototype, node_operations);
  ___namespace.extend(Phylotree.prototype, rooting);
  ___namespace.extend(Phylotree.prototype, nexus);

  /*
   *  given a tree, this function will compute quantities required to work with 
   *  all v all pairwise distances (like in COT) 
   *
   *  @param   tree the tree object
   *  @returns leaf count
   *
   */
  function computePairwiseDistances(tree) {
    /*
     *    traverse the tree and populate the following values in each node
     *        
     *        .cot_computed_length -> for each node (except the root), the current branch length 
     *                                (so as to not compute them each time via a callback) 
     *        .cot_leaf_index      -> post_order traversal order of a leaf (0 to number of leaves - 1)
     *        
     *        for each node
     *        
     *        .cot_path_to_leaves_below   
     *                             -> a dictionary that maps a leaf index to the total path length from this node
     *                                to each of the descendant leaves, EXCLUDING the length of this branch
     *
     *        .cot_path_to_leaves_above   
     *                             -> a dictionary that maps a leaf index to the total path length from this node
     *                                to each of the leaves outside the split defined by this node, EXCLUDING
     *                                the length of this branch
     */

    var bl = tree.branch_length_accessor;

    if (!bl) {
      throw "A non-null branch lengths accessor function is required for this operation";
    }

    var leaf_count = 0;

    tree.traverse_and_compute(function(n) {
      n.cot_computed_length = bl(n);

      if (n.parent && !___namespace.isFinite(n.cot_computed_length)) {
        throw "Non-null branch lengths are required for this operation: missing branch length at node " + n.data.name;
      }

      if (tree.isLeafNode(n)) {
        n.cot_leaf_index = leaf_count++;
        n.cot_path_to_leaves_below = {};
        n.cot_path_to_leaves_below[n.cot_leaf_index] = 0;
        n.cot_path_to_leaves_above = {};
      } else {
        n.cot_path_to_leaves_below = {};
        n.cot_path_to_leaves_above = {};
      }
    });

    // populate all cot_path_to_leaves_below
    tree.traverse_and_compute(function(n) {
      if (n.parent) {
        ___namespace.each(n.cot_path_to_leaves_below, function(length_so_far, leaf_index) {
          n.parent.cot_path_to_leaves_below[leaf_index] =
            length_so_far + n.cot_computed_length;
        });
      }
    });

    // populate all cot_path_to_leaves_above; this is done via a 'pre-order' traversal
    // handle root node first
    var root_node = tree.getRootNode();

    function CopyFromSiblings(a_node) {
      if (!a_node.children) {
        return;
      }
      for (var this_node = 0; this_node < a_node.children.length; this_node++) {
        for (
          var other_node = 0;
          other_node < a_node.children.length;
          other_node++
        ) {
          if (this_node != other_node) {
            ___namespace.each(a_node.children[other_node].cot_path_to_leaves_below, function(
              length,
              index
            ) {
              if (a_node.children[this_node].cot_path_to_leaves_above) {
                a_node.children[this_node].cot_path_to_leaves_above[index] =
                  length + a_node.children[other_node].cot_computed_length;
              }
            });
          }
        }
      }
    }

    CopyFromSiblings(root_node);

    // takes two passes

    tree.traverse_and_compute(function(n) {
      if (n.parent) {
        // copy parent's 'above' nodes
        ___namespace.each(n.parent.cot_path_to_leaves_above, function(
          length_so_far,
          leaf_index
        ) {
          n.cot_path_to_leaves_above[leaf_index] =
            length_so_far + n.parent.cot_computed_length;
        });

        if (!tree.isLeafNode(n)) {
          CopyFromSiblings(n);
        }
        // copy sibling's 'below' nodes
      }
    }, "pre-order");

    return leaf_count;
  }

  /*
   * The Sackin's index is computed as the sum of the number of ancestors for each
   * tips of the tree.
   *
   * The less balanced a tree is, the larger its Sackin's index.
   *
   */

  function sackin(tree) {

    // Get tips of tree
    let tips = tree.getTips();

    // Count number of ancestors to root for each tree
    let depths = ___namespace.map(tips, d => {
      let depth = 0;
      for (let n = d; n.parent; n = n.parent) {
        depth++;
      }
      return depth;
    });

    return ___namespace.reduce(depths, function(memo, num){ return memo + num; }, 0);

  }

  function centerOfTree(tree, power) {
    power = power || 2;

    var leaf_count = computePairwiseDistances(tree);

    var current_min = Number.MAX_VALUE,
      current_split = 0,
      current_location = null;

    if (power == 2) {
      tree.traverse_and_compute(function(n) {
        if (n.parent) {
          // can't consider the root
          var sum_below = 0,
            sum_below_squared = 0,
            sum_above = 0,
            sum_above_squared = 0;

          var count_below = 0;

          ___namespace.each(n.cot_path_to_leaves_below, function(l) {
            sum_below += l;
            sum_below_squared += l * l;
            count_below++;
          });

          ___namespace.each(n.cot_path_to_leaves_above, function(l) {
            sum_above += l;
            sum_above_squared += l * l;
          });

          var count_above = leaf_count - count_below;

          var tt =
            (sum_above - sum_below + n.cot_computed_length * count_above) /
            leaf_count;
          if (tt < 0) {
            tt = 0;
          } else if (tt > n.cot_computed_length) {
            tt = n.cot_computed_length;
          }

          var score =
            sum_above_squared +
            sum_below_squared +
            2 * (sum_above * (n.cot_computed_length - tt) + sum_below * tt) +
            count_below * tt * tt +
            (n.cot_computed_length - tt) *
              (n.cot_computed_length - tt) *
              count_above;

          if (score < current_min) {
            current_location = n;
            current_split =
              n.cot_computed_length > 0 ? tt / n.cot_computed_length : 0; //n.cot_computed_length-tt;//1 - tt / n.cot_computed_length;
            current_min = score;
          }

          delete n.cot_computed_length;
          delete n.cot_path_to_leaves_below;
          delete n.cot_path_to_leaves_above;
          delete n.cot_leaf_index;
        }
      });
    } else {
      // in the general case try a simple grid optimization
      tree.traverse_and_compute(function(n) {
        if (n.parent) {
          // can't consider the root

          var optimization_step =
              n.cot_computed_length > 0.0 ? n.cot_computed_length * 0.05 : 0.1,
            current_t = 0;

          while (current_t < n.cot_computed_length) {
            var score = 0.0;

            ___namespace.each(n.cot_path_to_leaves_below, function(l) {
              score += Math.pow(l + current_t, power);
            });

            ___namespace.each(n.cot_path_to_leaves_above, function(l) {
              score += Math.pow(l + (n.cot_computed_length - current_t), power);
            });

            if (score < current_min) {
              current_location = n;
              current_split =
                n.cot_computed_length > 0 ? current_t / n.cot_computed_length : 0; //n.cot_computed_length-tt;//1 - tt / n.cot_computed_length;
              current_min = score;
            }
            current_t += optimization_step;
          }
        }
      });
    }

    return {
      location: current_location,
      breakpoint: current_split,
      distance: current_min
    };
  }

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
  function computeMidpoint(tree) {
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

  function annotateCopyNumber(tree) {
    tree.traverse_and_compute(function(node) {
      if (tree.isLeafNode(node)) {
        node.data.copy_number = 1;
      }
    });
  }

  // internal function used by best root fitting
  function computeRootToTipOtherRoot(
    tree,
    node,
    coming_from,
    shared_distance,
    distance_to_new_root
  ) {

    var my_bl = tree.branch_length_accessor(node);

    var go_up = false;

    if (!coming_from) {
      shared_distance = node.data.rootToTip;
      distance_to_new_root = 0;
      go_up = true;
    }

    if (node.children) {
      for (var c = 0; c < node.children.length; c++) {
        if (node.children[c] != coming_from) {
          computeRootToTipOtherRoot(
            tree,
            node.children[c],
            node,
            shared_distance,
            distance_to_new_root
          );
        } else {
          go_up = true;
        }
      }
    }

    node.data.rtta = node.data.rootToTip - shared_distance + distance_to_new_root;

    if (go_up) {
      shared_distance -= my_bl;
      distance_to_new_root += my_bl;
    }

    if (node.parent && go_up) {
      computeRootToTipOtherRoot(
        tree,
        node.parent,
        node,
        shared_distance,
        distance_to_new_root
      );
    }
  }

  function fitRootToTip(tree) {

    var linear_data = [],
      max_r2 = 0,
      best_node = tree.getRootNode();

    annotateCopyNumber(tree);
    rootToTip(tree);

    // To return if best node is the root already
    tree.traverse_and_compute(function(node) {
      if (tree.isLeafNode(node) && tipDate(node) !== null) {
        // distances from the current root; rtta is only set when trying other roots
        linear_data.push([tipDate(node), node.data.rootToTip, node.data.copy_number]);
      }
    });

    if (linear_data.length < 2) {
      return { root: best_node, fit: null };
    }

    let best_fit = linearFit(linear_data);

    // a candidate root has to beat the current one; when the current root has
    // no usable fit (e.g. identical distances) any finite fit will do
    max_r2 = best_fit ? best_fit["r2"] : -Infinity;

    tree.traverse_and_compute(function(node) {

      if (tree.isLeafNode(node) && tipDate(node) !== null) {

        computeRootToTipOtherRoot(tree, node, null, 0, 0);

        linear_data = [];

        tree.traverse_and_compute(function(node) {
          if (tree.isLeafNode(node) && tipDate(node) !== null) {
            linear_data.push([
              tipDate(node),
              node.data.rtta,
              node.data.copy_number
            ]);
          }
        });

        if (linear_data.length < 2) {
          return;
        }

        var fit = linearFit(linear_data),
          r2 = fit ? fit["r2"] : NaN;

        if (isFinite(r2) && r2 > max_r2) {
          max_r2 = r2;
          best_node = node;
          best_fit = fit;
        }

      }
    });

    return { root: best_node, fit: best_fit };

  }

  // A tip's decimal date as a number, or null when it has none. Dates set by
  // hand may be numeric strings.
  function tipDate(node) {
    let value = node.data.decimal_date_value;
    if (typeof value === "string" && value.trim() !== "") {
      value = Number(value);
    }
    return typeof value === "number" && Number.isFinite(value) ? value : null;
  }

  // linear fit of root to tip distances
  function linearFit(data) {

    var ss = data.reduce(function(p, c) {
        return c[2] + p;
      }, 0), // sample count
      sx = data.reduce(function(p, c) {
        return c[2] * c[0] + p;
      }, 0), // sum X
      sy = data.reduce(function(p, c) {
        return c[2] * c[1] + p;
      }, 0), // sum Y
      sxoss = sx / ss,
      syoss = sy / ss;

    var fitB = 0,
      st2 = 0,
      vary = 0;

    data.forEach(function(point) {
      var t = point[0] - sxoss;
      st2 += point[2] * t * t;
      fitB += point[2] * t * point[1];
      vary += point[2] * (point[1] - syoss) * (point[1] - syoss);
    });

    // no spread in the dates: the slope is undefined
    if (!(st2 > 0)) {
      return null;
    }

    fitB /= st2;

    var a = (sy - sx * fitB) / ss;

    var varres = 0;

    data.forEach(function(point) {
      var t = point[1] - a - fitB * point[0];
      varres += point[2] * t * t;
    });

    // zero or infinite distances, or identical distances, leave no finite line
    if (!Number.isFinite(a) || !Number.isFinite(fitB) || !(vary > 0)) {
      return null;
    }

    return {
      intercept: a,
      slope: fitB,
      r2: 1 - varres / vary,
      "var (intercept)": Math.sqrt((1 + sx * sx / (ss * st2)) / ss),
      "var (slope)": Math.sqrt(1 / st2)
    };
  }

  /**
   *   fast and memory efficient root to tip distance calculator
   *   for each leaf node stores the current root to tip distance in 
   *   the node.rootToTip field
   *   
   *   @param tree
   *   @return tree with rootToTip computed
   *
   */
  function rootToTip(tree) {

    var bl = tree.branch_length_accessor,
      index = 0;

    tree.traverse_and_compute(n => {
      if (n.parent) {
        n.data._computed_length = bl(n);
        if (!___namespace.isNumber(n.data._computed_length)) {
          throw "rootToTip cannot be run on trees with missing branch lengths";
        }
      }
      if (tree.isLeafNode(n)) {
        n.data.leaf_index = index++;
      }
      if ("r2t" in n.data) {
        delete n.data.r2t;
      }
    });

    tree.traverse_and_compute(n => {
      if (n.parent) {
        if (!("r2t" in n.parent.data)) {
          n.parent.data.r2t = {};
        }
        if (tree.isLeafNode(n)) {
          n.parent.data.r2t[n.data.leaf_index] = n.data._computed_length;
        } else {
          ___namespace.each(n.data.r2t, function(v, idx) {
            n.parent.data.r2t[idx] = v + n.data._computed_length;
          });
          delete n.data.r2t;
        }
        delete n.data._computed_length;
      }
    });

    var r2t = tree.getRootNode().data.r2t || {};

    tree.traverse_and_compute(n => {
      if (tree.isLeafNode(n)) {
        n.data.rootToTip = r2t[n.data.leaf_index] || 0;
        delete n.data.leaf_index;
      }
    });

    delete tree.getRootNode().data.r2t;

    return tree;
  }

  const default_date_converter = timeParse("%Y%m%d");

  const default_regexp = /([0-9]{4}).?([0-9]{2}).?([0-9]{2})$/;

  const default_date_getter = function(node) {
    if (isLeafNode(node)) {
      if (node.data && node.data.name) {
        let location = default_regexp.exec(node.data.name);
        if (location) {
          return location[1] + location[2] + location[3];
        }
      }
    }
    return null;
  };

  /*
   *  Extracts dates from nodes using a provided callback (defaults supplied),
   *  and also converts them to decimal dates; missing dates are allowed; if desired, missing dates 
   *  can throw exceptions 
   *  
   *  @param tree             : the tree object 
   *
   *  @param date_getter      : a function that extracts date strings from nodes (e.g. by parsing the name),
   *                            default is to extract from the end of the node name, using [YYYY] optional sep [MM] optional sep [DD] format;
   *                            default is implemented in phylotree_extensions.extract_dates.date_getter ()
   *                            
   *  @param date_converter   : if provided, will be used to parse the date string; default is %Y%m%d implemented in 
   *                            phylotree_extensions.extract_dates.date_converter
   *  
   *  
   *  @return tree with date-annotated nodes, i.e. each node will have
   *  
   *      n.date_value (date object, e.g. 2018-08-17); null for missing
   *      n.decimal_date_value (decimal object, e.g. 2018.72)
   *  
   */
  const extract_dates = function(tree, date_getter, date_converter=default_date_converter) {

    date_getter = date_getter || default_date_getter;
    
    tree.traverse_and_compute(function(n) {
      var d_string = date_getter(n);
      if (d_string) {
        try {
          n.data.date_value = date_converter(d_string);
          var full_year = n.data.date_value.getFullYear();
          var year_start = new Date(full_year, 0, 1),
            year_start_p1 = new Date(full_year + 1, 0, 1);

          n.data.decimal_date_value =
            full_year +
            (n.data.date_value - year_start) / (year_start_p1 - year_start);
          return;
        } catch (e) {
          // for conversion failures
        }
      }
      n.data.date_value = null;
      n.data.decimal_date_value = null;
    });

    return tree;
  };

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
    missing_bootstrap_value = ___namespace.isNumber(missing_bootstrap_value)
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
        if (!___namespace.isNumber(n._computed_length)) {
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

    tree.traverse_and_compute(___namespace.noop, "pre-order", root_node, function(n) {
      if (!tree.isLeafNode(n)) {
        var bs = ___namespace.isString(n.data.bootstrap_values)
          ? +n.data.bootstrap_values
          : NaN;
        // unlabeled ('' or NaN) support is treated as missing
        if (n.data.bootstrap_values === "" || ___namespace.isNaN(bs)) {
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

    ___namespace.each(clusters, function(cluster) {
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

  function phylopart(
    tree,
    bootstrap_threshold,
    percentile_threshold,
    missing_bootstrap_value,
    resolution
  ) {
    // (the SLKP 20180817 TODO, pairwise distances computed as sums of
    // distances to the node, is addressed in the histogram pass below)
    missing_bootstrap_value = ___namespace.isNumber(missing_bootstrap_value)
      ? missing_bootstrap_value
      : 1;

    var leaf_count = computePairwiseDistances(tree);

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
        ___namespace.each(n.cot_path_to_leaves_above, function(v) {
          if (v + n.cot_computed_length > max_path_length) {
            max_path_length = v + n.cot_computed_length;
          }
        });
      }
    });
    if (!(max_path_length > 0)) {
      max_path_length =
        ___namespace.reduce(core_node.cot_path_to_leaves_below, function(c, n) { return n > c ? n : c; }, 0) +
        ___namespace.reduce(core_node.cot_path_to_leaves_above, function(c, n) { return n > c ? n : c; }, 0) +
        core_node.cot_computed_length;
    }

    var domain = max_path_length - min_bl;

    if (___namespace.isUndefined(resolution)) {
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
        return ___namespace.keys(c.cot_path_to_leaves_below).map(function(idx) {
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

      n.leaf_count = ___namespace.reduce(groups, function(s, g) { return s + g.length; }, 0);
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

    tree.traverse_and_compute(___namespace.noop, "pre-order", null, function(n) {
      if (!tree.isLeafNode(n)) {
        var bs = ___namespace.isString(n.data.bootstrap_values)
          ? +n.data.bootstrap_values
          : NaN;
        // unlabeled ('' or NaN) support is treated as missing
        if (n.data.bootstrap_values === "" || ___namespace.isNaN(bs)) {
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

    ___namespace.each(clusters, function(cluster) {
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

  function parseFasta(fastaData) {
    let sfasta = String(fastaData).split("\n");

    let starts = sfasta
      .map((d, i) => (d.startsWith(">") ? i : -1))
      .filter((d) => d != -1);

    let seqs = {};
    starts.forEach((start, k) => {
      let record = sfasta.slice(start, starts[k + 1]);
      seqs[record[0].replace(/^>+|>+$/g, "")] = record.slice(1).join("");
    });

    return seqs;
  }

  function remove(i, D) {
    let dNew = [];

    for (let j = 0; j < D.length; j++) {
      if (j != i) {
        let dNewRow = [];
        for (let k = 0; k < D[j].length; k++) {
          if (k != i) {
            dNewRow.push(D[j][k]);
          }
        }
        dNew.push(dNewRow);
      }
    }

    return dNew;
  }

  function getDPrime(distanceMatrix, totalDistances, N) {
    let DPrime = Array.from({ length: N }, () => Array(N).fill(0));
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        DPrime[i][j] =
          (N - 2) * distanceMatrix[i][j] - totalDistances[i] - totalDistances[j];
        DPrime[j][i] = DPrime[i][j];
      }
    }
    return DPrime;
  }

  function ijMinDPrime(dPrime, N) {
    let i = -1;
    let j = -1;
    let minD = Infinity;
    for (let ii = 0; ii < N; ii++) {
      for (let jj = ii + 1; jj < N; jj++) {
        if (dPrime[ii][jj] < minD) {
          i = ii;
          j = jj;
          minD = dPrime[i][j];
        }
      }
    }
    return [i, j, minD];
  }

  function createDelta(totalDistances, N) {
    let deltaMatrix = Array.from({ length: N }, () => Array(N));

    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        deltaMatrix[i][j] = (totalDistances[i] - totalDistances[j]) / (N - 2);
        deltaMatrix[j][i] = deltaMatrix[i][j];
      }
    }

    return deltaMatrix;
  }

  function getDistanceMatrix(seqs) {
    // Gaps are masked

    const lengths = Object.values(seqs).map((seq) => seq.length);
    if (!lengths.length) {
      return {};
    }
    // Compare only the positions present in every sequence
    let seqLength = Math.min(...lengths);

    const matrix = {};
    for (const [key, seq] of Object.entries(seqs)) {
      matrix[key] = Object.values(seqs).map((seq2) => {
        let differences = 0;
        for (let i = 0; i < seqLength; i++) {
          if (seq[i] != seq2[i] && seq[i] != "-" && seq2[i] != "-") {
            differences++;
          }
        }
        return differences;
      });
    }
    return matrix;
  }

  function getTotalDistances(distanceMatrix) {
    return distanceMatrix.map((row) => row.reduce((total, d) => total + d, 0));
  }

  /**
   * Create a neighbor joining tree from a distance matrix
   * See test/neighbor-join-test.js for a working example
   *
   * @param {Array} distanceMatrixArr The NxN distance matrix.
   *	const D = [
   *			[0,  5,  9,  9, 8],
   *			[5,  0, 10, 10, 9],
   *			[9, 10,  0,  8, 7],
   *			[9, 10,  8,  0, 3],
   *			[8,  9,  7,  3, 0]
   * 	];
   * 
   * @param {Number} n The dimension of the distanceMatrixArr.
   * @param {Array} nodeList The names of each row in the distanceMatrix
   * @returns The neighbor joining new tree.
   */
  function neighborJoining(distanceMatrixArr, n, nodeList) {
    let json = neighborJoiningJson(distanceMatrixArr, n, nodeList);

    return new Phylotree(jsonToNewick(json) + ":0;");
  }

  function jsonToNewick(node) {
    // Quote names containing non-alphanumeric characters
    let name = /\W/.test(node.name)
      ? "'" + node.name.replaceAll("'", "''") + "'"
      : node.name;
    let label = node.children
      ? "(" + node.children.map(jsonToNewick).join(",") + ")" + name
      : name;

    return node.attribute === undefined
      ? label
      : label + ":" + node.attribute;
  }

  function findByName(node, name) {
    if (node.name == name) {
      return node;
    }
    for (const child of node.children || []) {
      let found = findByName(child, name);
      if (found) {
        return found;
      }
    }
    return null;
  }

  function neighborJoiningJson(distanceMatrixArr, n, nodeList) {
    if (n <= 2) {
      // Get root
      let distance = distanceMatrixArr[0][1] / 2;

      return {
        name: "",
        children: [
          { name: nodeList[0], attribute: distance },
          { name: nodeList[1], attribute: distance },
        ],
      };
    } else {
      let N = n;
      let totalDistances = getTotalDistances(distanceMatrixArr);
      let dPrime = getDPrime(distanceMatrixArr, totalDistances, N);
      let [i, j] = ijMinDPrime(dPrime, N);
      let deltaMatrix = createDelta(totalDistances, N);
      let limbLengthI = (distanceMatrixArr[i][j] + deltaMatrix[i][j]) / 2;
      let limbLengthJ = (distanceMatrixArr[i][j] - deltaMatrix[i][j]) / 2;
      let newRow = [0];
      for (let k = 0; k < n; k++) {
        if (k != i && k != j) {
          newRow.push(
            0.5 *
              (distanceMatrixArr[k][i] +
                distanceMatrixArr[k][j] -
                distanceMatrixArr[i][j])
          );
        }
      }

      let nodeI = nodeList[i];
      let nodeJ = nodeList[j];

      // Get all nodes of type InternalNode{x} and increment number.
      // If there are none, start with InternalNode0
      let m = "InternalNode0";
      let internalNodes = nodeList.filter((x) => x.includes("InternalNode"));

      if (internalNodes.length) {
        // Compare as numbers: as strings, "9" > "10" and the label would repeat.
        let highestNum = Math.max(
          ...internalNodes.map((label) => Number(label.split("InternalNode")[1]))
        );
        m = "InternalNode" + (highestNum + 1);
      }

      nodeList.unshift(m);

      distanceMatrixArr = remove(Math.max(i, j), distanceMatrixArr);
      distanceMatrixArr = remove(Math.min(i, j), distanceMatrixArr);

      distanceMatrixArr.unshift(newRow);

      for (let l = 1; l < n - 1; l++) {
        distanceMatrixArr[l].unshift(newRow[l]);
      }

      // Remove from nodeList
      for (let k = nodeList.length - 1; k >= 0; k--) {
        if (nodeList[k] == nodeI || nodeList[k] == nodeJ) {
          nodeList.splice(k, 1);
        }
      }
      let tree = neighborJoiningJson(distanceMatrixArr, N - 1, nodeList);

      let treeNodeI = { name: nodeI, attribute: limbLengthI };
      let treeNodeJ = { name: nodeJ, attribute: limbLengthJ };

      // If the node doesn't exist, create. Otherwise, reassign the length
      let internalNode = findByName(tree, m);
      if (internalNode) {
        internalNode.children = [treeNodeI, treeNodeJ];
      } else {
        tree.children.push({
          name: m,
          attribute: 0,
          children: [treeNodeI, treeNodeJ],
        });
      }

      // Set negative to 0 and add distance to other limblength
      return tree;
    }
  }

  exports.addCustomMenu = addCustomMenu;
  exports.centerOfTree = centerOfTree;
  exports.clusterPicker = clusterPicker;
  exports.computeMidpoint = computeMidpoint;
  exports.extractDates = extract_dates;
  exports.extract_dates = extract_dates;
  exports.fitRootToTip = fitRootToTip;
  exports.getDistanceMatrix = getDistanceMatrix;
  exports.getNewick = getNewick;
  exports.inOrder = inOrder;
  exports.leftChildRightSibling = leftChildRightSibling;
  exports.loadAnnotations = loadAnnotations;
  exports.neighborJoining = neighborJoining;
  exports.newickParser = newickParser;
  exports.pairwiseDistances = computePairwiseDistances;
  exports.pairwise_distances = computePairwiseDistances;
  exports.parseAnnotations = parseAnnotations;
  exports.parseFasta = parseFasta;
  exports.phylopart = phylopart;
  exports.phylotree = Phylotree;
  exports.postOrder = postOrder;
  exports.preOrder = preOrder;
  exports.rootToTip = rootToTip;
  exports.sackin = sackin;

}));
//# sourceMappingURL=phylotree.js.map
