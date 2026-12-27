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
    text: "面板将第二击标为钝击，但第二击未指定伤害类型，战斗日志也只显示伤害数值。",
  },
  {
    id: "BG3-004",
    stats: [earth],
    graph: [],
    text: "只检查 PRONE。冰面倒伏未触发伤害骰翻倍，直接施加 PRONE 后首击由 2d4 变为 4d4。力量调整值不翻倍。",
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
    surfaces: ["SurfaceWaterCloud"],
    graph: [],
    text: "引擎在邻接判定时把普通蒸汽云当作带电邻格。永久云与限时云相邻且无法合并时，即使没有闪电伤害，也可能产生电蒸汽。实测两种铺设顺序均可触发。",
  },
];

export function bugNotes(id, source = "stats") {
  return bugs.filter((bug) => source === "graph" ? bug.graph.includes(id) : bug.stats.includes(id) || bug.surfaces?.includes(id));
}
