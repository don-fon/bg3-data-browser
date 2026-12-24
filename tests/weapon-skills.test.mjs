import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";
import {
  isDifferentDamageMechanism,
  damageAmounts,
  WEAPON_SKILL_EXCEPTIONS,
  WEAPON_SKILL_EXCLUSIONS,
} from "../evidence-roll/weapon-skill-filter.mjs";

test("weapon skills have damage values beyond strict or proportional main-hand damage", () => {
  const manifest = JSON.parse(
    fs.readFileSync(new URL("../evidence-roll/weapon-skills.json", import.meta.url)),
  );
  for (const id of manifest.ids) {
    assert.ok(
      isDifferentDamageMechanism(id),
      `${id} only deals strict or proportional main-hand damage: ${JSON.stringify(damageAmounts(id))}`,
    );
  }
  for (const id of WEAPON_SKILL_EXCEPTIONS.keys())
    assert.ok(
      manifest.ids.includes(id),
      `exception ${id} not present in weapon-skills manifest`,
    );
  for (const id of WEAPON_SKILL_EXCLUSIONS.keys())
    assert.equal(
      manifest.ids.includes(id),
      false,
      `excluded ${id} should not be in weapon-skills manifest`,
    );
  for (const id of [
    "Zone_Cleave",
    "Projectile_Headcrack",
    "Target_HordeBreaker",
    "Zone_TigersBloodlust",
  ])
    assert.equal(isDifferentDamageMechanism(id), false, id);
});
