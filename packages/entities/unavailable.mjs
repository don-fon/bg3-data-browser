// Exclude individual templates when obtainable variants share their Stats.
const unavailableTemplates = new Set([
  "529fe100-de0b-4a34-a669-4861ee4538a2", // Goblinbane Dagger, not Worgfang
  "85f60e49-d868-4897-afc5-b22e965a0471", // Undead Slayer, not The Long Arm of the Gur
  "f7d87a7a-e5aa-4bc9-ba51-4e2df3e0bae0", // Netherstone-Studded Gauntlet, before extraction
]);

export function itemUnavailable(uuid, statsId, blockedStats = unavailable) {
  return unavailableTemplates.has(uuid) || blockedStats.has(statsId);
}

// Reserve Stats exclusions for definitions unavailable across all templates.
// Patch 8 availability cross-checks:
// https://bg3.wiki/wiki/Category:Unobtainable
// https://bg3.wiki/wiki/Category:Inaccessible
// https://bg3.wiki/wiki/The_Fork-Lightning_Fingers
// https://bg3.wiki/wiki/The_Impaler
// https://bg3.wiki/wiki/Staff_of_Accretion
export const unavailable = new Set([
  "DEN_Apprentice_DaggerOfShar",
  "DEN_Apprentice_DaggerOfShar_Passive",
  "FOR_DeathOfATrueSoul_TrueSoul_Ring",
  "HAV_MAG_ShadowRending_Dagger",
  "MAG_ArcaneAbsorption_Dagger",
  "MAG_BG_OfSpeed_LightCrossbow",
  "MAG_BLOODREND",
  "MAG_Bloodsoaked_Greataxe",
  "MAG_Bonded_Lethal_Longsword",
  "MAG_Bonded_Throwing_Battleaxe",
  "MAG_CQCaster_GainArcaneChargeOnDamage_Quarterstaff",
  "MAG_CQCaster_GainArcaneChargeOnDamage_Quarterstaff_Passive",
  "MAG_Critical_CriticalCombo_BattleAxe",
  "MAG_Cunning_HandCrossbow",
  "MAG_Enforcer_NonLethalFright_Club",
  "MAG_Fire_ApplyBurningOnFireDamage_Gloves",
  "MAG_Fire_ApplyBurningOnFireDamage_Passive",
  "MAG_Fire_IncreasedDamage_Passive",
  "MAG_Fire_IncreasedDamage_Ring",
  "MAG_FlamingFist_FlamingBlade",
  "MAG_FreeCast_Shortsword",
  "MAG_ImpalerDamageBonus_Passive",
  "MAG_Infernal_Longsword",
  "MAG_Infernal_Warhammer",
  "MAG_LC_ChainDevil_Flail",
  "MAG_LC_Fleshred_Longsword",
  "MAG_LC_Frigid_Trident",
  "MAG_Lightning_UnarmedAttack_Passive",
  "MAG_LowHP_CounterOnDamage_ChainShirt",
  "MAG_LowHP_CounterOnDamage_Passive",
  "MAG_LowHP_IncreasedSpellDamage_Amulet",
  "MAG_LowHP_IncreasedSpellDamage_Passive",
  "MAG_Monk_Lightning_Gloves",
  "MAG_Psychic_MentalFatigue_Cape",
  "MAG_Psychic_MentalFatigue_Cape_Passive",
  "MAG_Psychic_MentalSundering_Dagger",
  "MAG_SHADOW_RENDING",
  "MAG_TheImpaler_Pike",
  "MAG_Zhentarim_BloodfeederBlade_Rapier",
  "OBJ_Oil_Of_Sharpness",
  "OIL_OF_SHARPNESS",
  "OIL_OF_SHARPNESS_MELEE",
  "OIL_OF_SHARPNESS_RANGED",
  "PLA_WPN_DreadedSkullsFlail",
  "SHA_Skeleton_NecroticStrike",
  "Target_MAG_WeaponAction_Bloodrend",
  "Target_MAG_WeaponAction_FlamingBlade",
  "Target_MAG_WeaponAction_FrigidBlade",
  "WPN_Battleaxe_Rusty",
  "WPN_Flail_Air_Myrmidon_ConjureElemental",
  "WPN_Flail_Air_Myrmidon_Wildshape",
  "WPN_Greataxe_Rusty",
  "WPN_Greatclub_2",
  "WPN_HandCrossbow_Rusty",
  "WPN_Quaterstaff_Dryad_ConjureWoodlandBeings",
  "WPN_Rapier_Rusty",
  "WPN_Scimitar_Fire_Myrmidon_ConjureElemental",
  "WPN_Warhammer_Azer",
  "WPN_Warhammer_Rusty",
  "WPN_Warpick_Rusty",
  // No grant in Stats, templates, progression lists or story scripts checked.
  "SHA_SKELETON_WITHERING_BLADE",
  "Target_LungingAttack",
  // No confirmed player acquisition for these exact variants (docs/research/equipment/npc-equipment.md).
  "ARM_WoodWoad_Shield",
  "WPN_Club_WoodWoad_Conjure",
  "LOW_RamazithsTower_Nightsong_Silver_Shield",
  "LOW_RamazithsTower_Nightsong_Silver_Sword",
  "WPN_Mace_Deva",
  "WPN_Ogre_Club",
  "WPN_Gnoll_Bow",
  "WPN_Gnoll_Spear",
  "WPN_Redcap_Sickle",
  "WPN_Watcher_Greatsword",
  "WPN_Gnoll_Sword",
  "WPN_Gnoll_Flind_Flail",
  // Toll Collector's destructible body parts occupy ordinary equipment slots.
  "TWN_TollCollector_ArmorPart_Head",
  "TWN_TollCollector_ArmorPart_Torso",
  "TWN_TollCollector_ArmorPart_Arm_L",
  "TWN_TollCollector_ArmorPart_Arm_R",
  "TWN_TollCollector_ArmorPart_Leg_L",
  "TWN_TollCollector_ArmorPart_Leg_R",
  // Nine-Fingers Keene only (Character.txt).
  "LOW_Guildhall_DaggerThrower",
]);
