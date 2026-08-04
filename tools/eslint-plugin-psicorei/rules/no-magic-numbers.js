/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow magic numbers except 0 and 1 in design-system component logic.",
    },
    messages: {
      magicNumber:
        "Magic number {{value}} detected. Extract to a named constant or token.",
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename.replace(/\\/g, "/");

    if (!filename.includes("/src/design-system/components/")) {
      return {};
    }

    if (filename.endsWith(".variants.ts") || filename.endsWith(".stories.tsx")) {
      return {};
    }

    function isAllowed(value) {
      return value === 0 || value === 1 || value === -1;
    }

    return {
      Literal(node) {
        if (typeof node.value !== "number") return;
        if (isAllowed(node.value)) return;
        if (node.parent?.type === "ImportDeclaration") return;
        if (
          node.parent?.type === "TSLiteralType" ||
          node.parent?.type === "TSEnumMember"
        ) {
          return;
        }

        context.report({
          node,
          messageId: "magicNumber",
          data: { value: String(node.value) },
        });
      },
    };
  },
};
