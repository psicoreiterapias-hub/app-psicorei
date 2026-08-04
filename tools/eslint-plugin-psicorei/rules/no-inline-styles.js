/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow inline style props in design-system components. Use CVA + tokens.",
    },
    messages: {
      inlineStyle:
        "Inline `style` prop is forbidden in design-system code. Use CVA variants and CSS tokens.",
    },
    schema: [],
  },
  create(context) {
    const filename = context.filename.replace(/\\/g, "/");

    if (
      !filename.includes("/src/design-system/components/") &&
      !filename.includes("/src/design-system/providers/")
    ) {
      return {};
    }

    function isTokenStyleObject(node) {
      if (!node) return false;

      if (node.type === "TSAsExpression") {
        return isTokenStyleObject(node.expression);
      }

      if (node.type !== "ObjectExpression") {
        return false;
      }

      const props = node.properties.filter((p) => p.type === "Property");
      if (props.length === 0) {
        return false;
      }

      return props.every((prop) => {
        if (prop.type !== "Property") return false;
        if (prop.key.type === "Identifier") {
          return prop.key.name.startsWith("--");
        }
        if (prop.key.type === "Literal" && typeof prop.key.value === "string") {
          return prop.key.value.startsWith("--");
        }
        return false;
      });
    }

    function isAllowedStyleExpression(node) {
      if (!node) return false;
      if (isTokenStyleObject(node)) return true;
      if (node.type === "Identifier" && node.name === "undefined") {
        return true;
      }
      if (node.type === "ConditionalExpression") {
        return (
          isAllowedStyleExpression(node.consequent) &&
          isAllowedStyleExpression(node.alternate)
        );
      }
      return false;
    }

    return {
      JSXAttribute(node) {
        if (
          node.name.type === "JSXIdentifier" &&
          node.name.name === "style" &&
          node.value?.type === "JSXExpressionContainer"
        ) {
          if (isAllowedStyleExpression(node.value.expression)) {
            return;
          }
          context.report({ node, messageId: "inlineStyle" });
        }
      },
    };
  },
};
