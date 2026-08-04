import noHardcodedColors from "./rules/no-hardcoded-colors.js";
import noHardcodedSpacing from "./rules/no-hardcoded-spacing.js";
import noInlineStyles from "./rules/no-inline-styles.js";
import noMagicNumbers from "./rules/no-magic-numbers.js";
import preferComposition from "./rules/prefer-composition.js";

/** @type {import('eslint').ESLint.Plugin} */
const plugin = {
  meta: {
    name: "eslint-plugin-psicorei",
    version: "1.0.0",
  },
  rules: {
    "no-hardcoded-colors": noHardcodedColors,
    "no-hardcoded-spacing": noHardcodedSpacing,
    "no-inline-styles": noInlineStyles,
    "no-magic-numbers": noMagicNumbers,
    "prefer-composition": preferComposition,
  },
};

export default plugin;
