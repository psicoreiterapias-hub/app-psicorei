/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Disallow hardcoded spacing values in design-system components. Use spacing tokens.",
    },
    messages: {
      hardcodedSpacing:
        "Hardcoded spacing '{{value}}' detected. Use var(--ps-spacing-*) or token-based utilities.",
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

    const spacingPattern = /(?<!var\(--ps-[a-z-]*)\b\d+(?:\.\d+)?(?:px|rem|em)\b/gi;

    const allowedPatterns = [
      /var\(--ps-/,
      /\[length:var\(--ps-/,
      /p-0\.5/,
      /gap-0/,
      /opacity-/,
      /leading-/,
      /tracking-/,
      /text-\[length:/,
    ];

    function checkString(node, value) {
      if (typeof value !== "string") return;
      if (allowedPatterns.some((p) => p.test(value))) return;

      const matches = value.match(spacingPattern);
      if (matches?.length) {
        context.report({
          node,
          messageId: "hardcodedSpacing",
          data: { value: matches[0] },
        });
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
