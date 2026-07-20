import { request } from "@playwright/test";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = path.join(__dirname, "../.auth");

/**
 * globalSetup — Playwright вызывает эту функцию РОВНО ОДИН РАЗ,
 * перед тем как запустить хоть один тест (в отличие от фикстур,
 * которые выполняются заново для каждого теста).
 *
 * Задача: создать одну-единственную challenger-сессию (POST /challenger),
 * получить её guid из заголовка ответа и сохранить
 * Дальше все тесты будут читать этот guid из файла — заново сессию никто не создаёт.
 */
export default async function globalSetup(config) {
  const { baseURL } = config.projects[0].use;

  const context = await request.newContext({ baseURL });

  const response = await context.post("challenger");
  const challengerId = response.headers()["x-challenger"];

  if (!challengerId) {
    throw new Error(
      "Global setup: не удалось получить X-CHALLENGER guid от POST /challenger",
    );
  }

  fs.mkdirSync(AUTH_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(AUTH_DIR, "challenger.json"),
    JSON.stringify({ challengerId }),
  );

  await context.dispose();
}
