import * as d3 from "d3";
import * as _ from "underscore";
import * as events from "./events";
import { isLeafNode } from "../nodes";
import { isNodeCollapsed, hasHiddenNodes } from "./nodes";
import { predefined_selecters } from "./options";

let d3_layout_phylotree_context_menu_id = "d3_layout_phylotree_context_menu";

/**
 * Whether the node menu opens on events of `type` ("click" or
 * "contextmenu"), per the `menu-trigger` option.
 * @private
 */
export function menuOpensOn(type) {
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
export function openNodeMenu(node, event) {
  this.emit("contextMenu", node, event);
  if (event.defaultPrevented) return this;
  if (event.type === "contextmenu") event.preventDefault();
  this.handle_node_click(node, event);
  return this;
}

export function nodeDropdownMenu(node, container, phylotree, options, event) {
  let menu_object = d3
    .select(container)
    .select("#" + d3_layout_phylotree_context_menu_id);

  if (menu_object.empty()) {
    menu_object = d3
      .select(container)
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
      !_.some([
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

      if (_.some(show_divider_options)) {
        menu_object.append("div").attr("class", "phylotree-menu-divider dropdown-divider");
      }

      has_user_elements.forEach(function(d) {
        menu_object
          .append("a")
          .attr("class", "phylotree-menu-item dropdown-item")
          .attr("tabindex", "-1")
          .text((d[0])(node))
          .on("click", _.partial(d[1], node));
      });
    }

    let tree_container = d3.select(container).node();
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
export function addCustomMenu(node, name, callback, condition) {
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
export function modifySelection(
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
    if (_.contains(_.keys(predefined_selecters), node_selecter)) {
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
        events.triggerRefresh(this);
      }
      if (this.countHandler) {
        counts = {};
        counts[attr] = this.links.reduce(function(p, c) {
          return p + (c[attr] ? 1 : 0);
        }, 0);
        events.countUpdate(this, counts, this.countHandler);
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
        events.triggerRefresh(this);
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
export function getSelection() {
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
export function selectAllDescendants(node, terminal, internal) {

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
export function selectionCallback(callback) {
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
export function selectNodes(names) {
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
export function deselectNodes(names) {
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
export function clearSelection() {
  const allNodes = this.phylotree.nodes.descendants();
  this.modifySelection(allNodes, this.selection_attribute_name, false, false, 'false');
  return this;
}
