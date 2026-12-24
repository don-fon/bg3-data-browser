# 升环与后续效果审计

本次对比以已补录强酸箭 4、6 环状态的查询页为基线，按合并前的 Stats ID 计数。每套规则新增 175 条定义，其中技能 64、状态 53、反应 51、被动 7。56 条新增定义的最短可达路径经过 RootSpellID。另有 13 条改为默认隐藏，包括 4 条灼热金属技术状态及陷阱、NPC 或不可用装备相关的定义。荣誉由 7201 变为 7363，非荣誉由 7197 变为 7359。

packages/references/index.js 将 RootSpellID 按子定义指向根法术记录为 upcast 引用。packages/entities/visibility.mjs 从已审校入口、职业、专长和物品出发，沿授予关系正向、升环引用反向遍历。每个定义只进入队列一次。技术节点与无名称节点可以继续传递引用。普通继承及条件检查不授予能力，技能可升环也不代表物品能够升环。

新增解析反应原型、专注重施、物品栏状态、墙体状态、爆炸和额外投射物。运行 npm run audit:visibility 可在 .stats-cache 查看两套规则的 reachability 和 unresolved JSON，沿 previous 回溯最短来源路径。npm test 构建页面并执行回归。历史快照见[可见性变化](../evidence-roll/upcast-visibility.tsv)和[缺失引用](../evidence-roll/upcast-unresolved.tsv)。

每套规则有 27 处引用无法匹配精确 ID，涉及 6 个目标。DIVINE_STRIKE_TECHNICAL 有 22 处，另有 UNI_POISON_IMMUNE、HELLISH_REBUKE_5、HELLISH_REBUKE_6、Shield、HAG_RingEquipped_Passive 各 1 处。Shield 出现在 PassivesOnEquip，不能直接替换成状态 SHIELD。5、6 环炼狱叱喝的 ApplyStatus 找不到对应定义，但仍有 InterruptPrototype 到反应再到目标伤害技能的路径。以上是本机 PAK 的静态分析，未验证实际游戏中的可用性和触发次数。
