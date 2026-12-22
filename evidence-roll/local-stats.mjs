import { readFileSync } from "node:fs";
import { createStats } from "../src/stats-store.js";
export const records = JSON.parse(
  readFileSync(
    new URL("../.stats-cache/records.json", import.meta.url),
    "utf8",
  ),
);
export const stats = createStats(records);
