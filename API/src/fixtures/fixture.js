import { test as base } from "@playwright/test";
import { ApiFacade } from "../facade/apiFacade.js";
import { readChallengerId } from "../helpers/read-challenger-id.js";

export const test = base.extend({
  apiFacade: async ({ playwright, baseURL }, use) => {
    const context = await playwright.request.newContext({
      baseURL,
      ignoreHTTPSErrors: true,
    });

    const challengerId = readChallengerId();
    const facade = new ApiFacade({ request: context, challengerId });

    await use(facade);

    await context.dispose();
  },
});
