import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/** Load `MONGODB_URI` from `.env.local` when not already in the environment. */
export function loadEnvLocal(): void {
  if (process.env.MONGODB_URI) {
    return;
  }

  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) {
    return;
  }

  const env = readFileSync(envPath, "utf8");
  for (const line of env.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    if (!trimmed.startsWith("MONGODB_URI=")) {
      continue;
    }
    let value = trimmed.slice("MONGODB_URI=".length).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env.MONGODB_URI = value;
    return;
  }
}