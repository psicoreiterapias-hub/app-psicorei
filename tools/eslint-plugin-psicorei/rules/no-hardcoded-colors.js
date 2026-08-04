/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow hardcoded color values in design-system components. Use tokens (var(--ps-*)) instead.",
    },
    messages: {
      hardcodedColor:
        "Hardcoded color '{{value}}' detected. Use design tokens via var(--ps-*) or semantic Tailwind classes.",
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

    const colorPattern =
      /#(?:[0-9a-fA-F]{3,4}){1,2}\b|rgba?\([^)]+\)|hsla?\([^)]+\)|\b(?:rgb|hsl)\([^)]+\)/;

    function checkString(node, value) {
      if (typeof value !== "string") return;
      if (value.includes("var(--ps-")) return;
      if (colorPattern.test(value)) {
        context.report({ node, messageId: "hardcodedColor", data: { value } });
      }
    }

    return {
      Literal(node) {
        checkString(node, node.value);
      },
      TemplateElement(node) {
        checkString(node, node.value.raw);
      },
    };
  },
};
