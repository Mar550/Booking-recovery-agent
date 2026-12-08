import { loadEnvLocal } from "../src/lib/loadEnvLocal";

loadEnvLocal();

async function main() {
  const { registerModelsAndIndexes } = await import("../src/models");
  await registerModelsAndIndexes();
  console.log("MongoDB indexes synchronized.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});