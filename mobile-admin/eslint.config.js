// https://github.com/expo/expo/tree/main/packages/eslint-config-expo
const expoConfig = require("eslint-config-expo/flat");
const { defineConfig } = require("eslint/config");

module.exports = defineConfig([
  ...expoConfig,
  {
    ignores: ["dist/*"],
  },
]);
