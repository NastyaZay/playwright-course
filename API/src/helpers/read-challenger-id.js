import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AUTH_DIR = path.join(__dirname, "../../.auth");

export function readChallengerId() {
  const filePath = path.join(AUTH_DIR, "challenger.json");
  if (!fs.existsSync(filePath)) {
    throw new Error(
      ".auth/challenger.json не найден — globalSetup не отработал перед тестами",
    );
  }
  const { challengerId } = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  return challengerId;
}
