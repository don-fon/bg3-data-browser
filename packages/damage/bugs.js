// Keep the evidence and verification limits for each ID in docs/bugs.md.
const earth = "Target_Multiattack_Elemental_Earth";
export const bugs = [
  {
    id: "BG3-001",
    stats: ["TWN_RatCatcher"],
    graph: ["TWN_RatCatcher"],
    text: "物品说明漏写了主手武器攻击附带的 1d6 穿刺伤害。",
  },
  {
    id: "BG3-002",
    stats: ["MAG_TheCrimson_Shortsword"],
    graph: ["Crimson_Mischief", "Crimson_Mischief_Vicious"],
    text: "荣誉模式下“弱肉强食”的 1d4 穿刺伤害不生效。",
  },
  {
    id: "BG3-003",
    stats: [earth],
    graph: [],
    text: "第二击（Cast2）的两个分支各多了一个右括号。DealDamage 在伤害值后就已闭合，钝击类型 Bludgeoning 落在参数列表外，战斗日志只显示伤害数值。",
  },
  {
    id: "BG3-004",
    stats: [], // 仅保留对照实测记录，不在词条页标注。
    graph: [],
    text: "两击都只检查具体状态 PRONE，漏掉了同属 SG_Prone 状态组的其他倒伏。锁喉扑击等技能直接检查整个状态组。实测冰面倒伏时首击为 2d4，直接施加 PRONE 后为 4d4。",
  },
  {
    id: "BG3-005",
    stats: [
      "Target_ViciousMockery",
      "Target_LOW_ViciousMockery_Trap",
      "Target_EPI_DivineViciousMockery",
      "Target_HAG_ViciousMockery",
      "Target_DirtyTrick_Vicious",
    ],
    graph: [],
    text: "没有强力戏法时，目标豁免成功后会漏掉袭击标记。实测卡尔豁免恶毒嘲笑后未开战，豁免亡者丧钟后触发了袭击反应。",
  },
  {
    id: "BG3-006",
    stats: ["Target_HeatMetal_4"],
    graph: ["batch:Target_HeatMetal_Reapply"],
    text: "四环灼热金属标注 4d8 火焰，实测首次仅掷 2d8，后续叠加伤害正常掷 4d8。",
  },
  {
    id: "BG3-007",
    stats: ["Target_HeatMetal_Reapply_5", "Target_HeatMetal_Reapply_6"],
    graph: ["batch:Target_HeatMetal_Reapply"],
    text: "五环、六环的叠加伤害面板均显示 3d8，实测分别掷 5d8、6d8。",
  },
  {
    id: "BG3-008",
    stats: [],
    surfaces: ["SurfaceWaterCloud", "SurfaceWaterCloudElectrified"],
    graph: [],
    text: "实测：永久和限时两团普通蒸汽云相邻且无法合并时，先铺哪一团都可能触发 Electrify。\n模拟：先铺蒸汽云，后铺电蒸汽，可触发邻接带电。顺序相反时，普通蒸汽云识别不到已有的电蒸汽，不触发邻接带电。两种顺序的重叠格都会变成电蒸汽。",
  },
];

export function bugNotes(id, source = "stats") {
  return bugs.filter((bug) => source === "graph" ? bug.graph.includes(id) : bug.stats.includes(id) || bug.surfaces?.includes(id));
}
