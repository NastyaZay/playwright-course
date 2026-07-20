import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  globalSetup: "./src/global-setup.js",
  fullyParallel: true,
  use: {
    baseURL: "https://apichallenges.eviltester.com/",
  },
  reporter: [["list"], ["html", { open: "never" }]],
});
