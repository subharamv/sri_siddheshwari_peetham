// Keeps React working while Google Translate (our language switcher, or the browser's own
// "Translate this page") is active.
//
// Translate replaces text nodes with its own <font> elements. When React later removes or
// inserts next to one of those original text nodes, the DOM throws
//   "Failed to execute 'removeChild' / 'insertBefore' on 'Node': … is not a child of this node"
// and the whole page unmounts (bookings could not be completed). This is the workaround
// recommended in https://github.com/facebook/react/issues/11538: if the node has already been
// moved by Translate, skip the removal / append instead of throwing.
if (typeof Node === 'function' && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      // Already detached or moved by Translate; nothing to remove.
      return child;
    }
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) {
      // The reference node was swapped out by Translate; append so React keeps rendering.
      return originalInsertBefore.call(this, newNode, null) as T;
    }
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

export {};
