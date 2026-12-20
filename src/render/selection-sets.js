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
export function initializeSelectionSets(sets) {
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
export function _injectSetStyles(sets) {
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
export function setActiveSet(name) {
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
export function getActiveSet() {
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
export function getSetMembers(setName) {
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
export function addToSet(node, setName) {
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
export function removeFromSet(node, setName) {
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
export function _getSetsSummary() {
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
export function handleMultiSetClick(node) {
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
export function isInSet(node, setName) {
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
export function getNodeSet(node) {
  return node._selectionSet || null;
}
