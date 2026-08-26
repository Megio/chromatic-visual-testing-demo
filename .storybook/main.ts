import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  "stories": [
    "../src/**/*.mdx",
    "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"
  ],
  "addons": [
    // Temporarily disabled: @chromatic-com/storybook 5.3.0's CJS preset
    // require()s an ESM-only storybook internal module (ERR_REQUIRE_ESM)
    // under storybook 10.5.10. Doesn't affect `chromatic` CLI publishing.
    // "@chromatic-com/storybook",
    "@storybook/addon-vitest",
    "@storybook/addon-a11y",
    "@storybook/addon-docs"
  ],
  "framework": "@storybook/react-vite"
};
export default config;