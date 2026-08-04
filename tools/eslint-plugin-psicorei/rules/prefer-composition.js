/** @type {import('eslint').Rule.RuleModule} */
export default {
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Encourage composition over large monolithic components in the design system.",
    },
    messages: {
      tooManyLines:
        "Component exceeds {{max}} lines ({{count}}). Prefer composition: extract subcomponents or hooks.",
      tooComplex:
        "Function complexity is {{complexity}} (max {{max}}). Split into smaller composable units.",
    },
    schema: [
      {
        type: "object",
        properties: {
          maxLines: { type: "integer", minimum: 50 },
          maxComplexity: { type: "integer", minimum: 5 },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const filename = context.filename.replace(/\\/g, "/");
    const options = context.options[0] ?? {};
    const maxLines = options.maxLines ?? 120;

    if (!filename.includes("/src/design-system/components/")) {
      return {};
    }

    if (!filename.endsWith(".tsx")) {
      return {};
    }

    return {
      "FunctionDeclaration, FunctionExpression, ArrowFunctionExpression"(node) {
        if (!node.loc) return;

        const lineCount = node.loc.end.line - node.loc.start.line + 1;
        if (lineCount > maxLines) {
          context.report({
            node,
            messageId: "tooManyLines",
            data: { max: String(maxLines), count: String(lineCount) },
          });
        }
      },
    };
  },
};
