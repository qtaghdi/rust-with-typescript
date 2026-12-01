// Keep native table semantics while making wide tables independently scrollable.
export default function wrapTables() {
  return (tree) => {
    function visit(node) {
      if (!Array.isArray(node.children)) return;
      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === 'table') {
          return {
            type: 'element',
            tagName: 'div',
            properties: { className: ['rts-table-scroll'], tabIndex: 0 },
            children: [child],
          };
        }
        visit(child);
        return child;
      });
    }
    visit(tree);
  };
}
