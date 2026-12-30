// 主关卡可能跨多个地图区域，不能从关卡名推断具体地点。
const regions: Record<string, string> = {
  WLD: "荒野与幽暗地域", CRE: "瑰晨修道院小径", SCL: "幽影诅咒之地",
  BGO: "博德之门外城区", CTY: "下城区", BGH: "下城区", CMP: "营地",
  IRN: "钢铁王座", END: "终局", INT: "星界", TUT: "螺壳舰",
};

const locations: Record<string, string> = {
  WLD_Underdark: "幽暗地域", WLD_OwlbearCave: "枭熊洞穴", WLD_GoblinCamp: "地精营地",
  WLD_ZhentarimBasement: "散塔林会地下室", WLD_Crashsite: "坠毁地点",
  WLD_Hag: "鬼婆的茶室", WLD_HagLair: "鬼婆巢穴", WLD_Chapel: "蔓生废墟",
  WLD_Forest: "森林", WLD_VillageSubs: "染疫村落地下", WLD_Campfire: "营地",
  CRE_GithDungeon: "伊雷珂养育间", CRE_AstralPlane: "星界",
  SCL_Campfire: "营地", SCL_Mausoleum: "索姆陵墓", SCL_MindflayerColony: "夺心魔殖民地",
  SCL_Nightsong: "暗影界",
  BGO_WyrmsCrossing: "飞龙关", BGO_WyrmRockDungeon: "飞龙岩监狱",
  BGO_Wyrmsway: "飞龙之路", BGO_HouseOfHope: "希望之邸", BGO_JungleOfChult: "楚尔特丛林",
  BGO_MorphicPool: "形态之池", BGO_JaheiraBasement: "贾希拉的地下室",
  BGO_ElfsongBasement: "精灵之歌酒馆地下室", BGO_UC: "下水道",
  BGO_UC_GuildHall: "公会大厅", BGO_Sharran: "莎尔密所", BGO_SteelWatchLabControlCenter: "钢铁卫士铸造厂",
  BGO_Heapside: "堆场监狱", BGO_WindmillCellar: "风车地下室", BGO_SmugglerTunnel: "走私隧道",
  BGH_ArtistHouse: "詹纳斯夫人宅邸", BGH_BaldursMouth: "博德之口",
  BGH_BlushingMermaid: "脸红的美人鱼", BGH_BonecloaksApothecary: "骨篷药店",
  BGH_CountingHouse: "清账屋", BGH_ElfSongTavern: "精灵之歌酒馆", BGH_Figaro: "多彩服装店",
  BGH_House_of_Grief: "哀伤之邸", BGH_PhilgraveMansion: "菲尔格雷弗宅邸",
  BGH_SteelWatchFoundry: "钢铁卫士铸造厂", BGH_StormshoreTabernacle: "风暴海岸圣所",
  CTY_CazadorPalace: "扎尔宫殿", CTY_CazSideRooms: "扎尔宫殿", CTY_DjinniLamp: "魔法神灯",
  CTY_FireWorks: "烟花店地下室", CTY_Guildhall: "公会大厅", CTY_MurderTribunal: "谋杀裁判所",
  CTY_SorcerousSundries: "巫术杂货店地下室", CTY_Submersible: "潜水艇", CTY_Tabernacle: "风暴海岸圣所地下室",
  CMP_BGO_Elfsong: "精灵之歌酒馆营地", CMP_Underdark: "幽暗地域营地",
  END_HighHall: "高城大厅", END_Beach: "海滩",
};

const prefixes = Object.entries(locations).sort(([a], [b]) => b.length - a.length);
export function levelLabel(level: string, regionName?: string, region?: string, mapName?: string) {
  const group = level.split("_")[0];
  const local = regionName ?? prefixes.find(([key]) => level.toLowerCase().startsWith(key.toLowerCase()))?.[1];
  let map = mapName ?? regions[group];
  // 荒野和幽暗地域共用 WLD 主关卡，优先按实际命中的子区域区分。
  if (!mapName && group === "WLD") {
    if (region?.startsWith("UND_") || level.startsWith("WLD_Underdark")) map = "幽暗地域";
    else if (region?.startsWith("SHA_") || level.startsWith("WLD_SharTemple")) map = "莎尔试炼场";
    else if (local) map = "荒野";
  }
  if (!local) return map ?? "未知区域";
  if (!map || local.split(" · ").some(name => name === map || name.startsWith(map + "，")) || local === "营地") return local;
  return map + " · " + local;
}
