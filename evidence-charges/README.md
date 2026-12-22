# 闪电充能与 OncePerAttack

本机 bin/bg3_dx11.exe 静态分析。SHA-256 为 96c77045bd06acf4821a0e3c7a44938b51adba19b41d696289693878177c2791。地址为十六进制 RVA，文件名对应函数或展开片段起点。下文为指令语义还原，尚未实测。probe22.log 记录原始字节复核。脚本需在本目录运行，依赖 Python、capstone 和 lz4。

## 配置
- [游戏数据](data.txt) 第 280、292、493 行及后续。长弓和三叉戟检查 AttackedWithPassiveSourceWeapon，法杖检查 IsSpell，徒手手套检查 IsUnarmedAttack。前两种被动有 OncePerAttack。实际授予需要 Character() 且来源的充能少于 5。每次授予 2，状态为 Additive。第 149 行的传奇法杖被动另排除自身。提取脚本为 check.py。
- [必杀箭](arrows.txt) 查找 Projectile__ArrowOfXSlaying。SpellSuccess 在一个成功分支内连续执行两次武器 DealDamage，随后一次 ExecuteWeaponFunctors。提取见 probe20.py。
- [PassiveFlags](Shared-ValueLists.txt.excerpt) 的 OncePerAttack 序号为 11，对应位 10 即 0x400。见 probe3.log。事件掩码取自 [注册表](probe19.log)，不是被动属性位。

## 计数路径
- [主流程](032B7E50.asm) 32B86CC 先调用清零阶段，再在 32B86DB 调用 [队列处理](032B9620.asm)，32B8711 合并计数。注意是按批次执行。
- [清零](032B55B0.asm) 32B5988 读取队列项 +18，测试 0x18000 即 OnAttack 或 OnAttacked，32B59A3 将队列项首字段的实体加入集合。32B5E2F 起查该集合，32B6051 判断是否命中，32B6056 将各被动记录首个 16 位计数清零，步长 10 字节。回合、战斗重置也清除该字段。单独 OnDamage 的 0x20000 不命中这项测试。参见 [来源侧事件](036E9FD0.asm) 36EB26C 至 36EB315。
- [检查](032B9D10.asm) 32B9F07 读属性，32BA195 检查事件，32BA1B0 以 0x65C1 筛计数类属性。32BA1E3 起按实体与被动标识读取已记录次数，32BA262 起从 +230 临时表查同一组合。32BA301 至 32BA367 对满足检查且同标识的实例计数。32BA3D9 至 32BA3FB 对第 10 位检查已记录首字段加待写首字段，和小于实例数才放行。该比较不使用伤害段编号。单份被动的额度通常为 1。
- [递增](032B1CB0.asm) 32B1EE9 至 32B1FAE 对适用的被动累加临时表首字段。[合并](032B61B0.asm) 32B67B2 至 32B67C2 加入已记录首字段。组件查询关联见 probe13 至 probe16，UsageCountComponent 对应 5811980 处类型名。
- 据此单份长弓被动、正常命中适配目标、从零层起且无其他来源时，必杀箭预计共加 2。连续两次伤害本身不能刷新额度。没有逐帧记录必杀箭的全部队列，不能据此断言每个多段法术、额外攻击或反应的分批情况。徒手被动没有此标志也不能证明每段都会产生有效事件。
