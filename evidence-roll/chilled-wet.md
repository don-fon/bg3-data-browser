# 冻僵后施加濡湿

静态核对 Shared.pak，未做游戏内实测。运行 `python -X utf8 evidence-roll/status-events.py "<游戏 Data 目录>"` 重建 packages/entities/status-events.json。扫描基础包及补丁中的 .gameScript，解析 27 个 FetchCharacterApplyStatusData / FetchItemApplyStatusData 事件，共 54 条分支（含默认处理），关联 28 个状态。按事件分别展示，不推断多个监听器的运行优先级。脚本没有覆盖时长时沿用原施加参数，不将 null 解释成永久。

物品例外见同文件第 439 行起 ItemSetChilled。先判断 BURNING，随后检查已有 CHILLED 或 WET，符合任一条件就移除两者并返回 FROZEN 1 回合。ItemSetWet 还会移除 INVISIBLE。以下均为角色事件。

- Public/Shared/Stats/Generated/Data/Spell_Target.txt › Target_CreateWater 的 SpellProperties 在荣誉和非荣誉均为 `ApplyStatus(WET,100, 3); GROUND:CreateSurface(4,0, Water);`。直接施加濡湿和生成地表分开执行。
- Public/Shared/Scripts/Game/Statuses.gameScript 第 33–61 行 CharacterSetWet 和 Public/SharedDev/Scripts/StatusesDev.gameScript 第 3–32 行 CharacterSetWetDev 都监听 FetchCharacterApplyStatusData(_Character, WET)。先判 BURNING，命中则移除燃烧并取消濡湿。否则第 50–55 行及 Dev 第 21–26 行均为

```text
ELIF "c1"
    CharacterHasStatus(_Character, CHILLED)
THEN
    ListAdd(_RemoveList, CHILLED)
    Set(_Result,FROZEN)
    Set(_Turns,1)
```

返回 `RETURN(_RemoveList,_Result,_Turns)`，所以本次 WET 改为 1 回合 FROZEN，消耗 CHILLED。已冰冻时单独再施加濡湿会取消本次濡湿。

- 同文件 Statuses.gameScript 第 63–85 行 CharacterSetChilled 只判 BURNING 和 FROZEN，无 WET 分支。先濡湿再冻僵不会因这次冻僵直接冰冻。若之后又施加濡湿，则重新进入 CharacterSetWet。
