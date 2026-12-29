import { readFileSync } from "node:fs";
import { createStats } from "./store.js";
export const records = JSON.parse(
  readFileSync(
    new URL("../../data/records.json", import.meta.url),
    "utf8",
  ),
);
export const stats = createStats(records);
