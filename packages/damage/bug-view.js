import { bracketParts } from "./brackets.js";
import { bugNotes } from "./bugs.js";
import excerpts from "./bug-evidence.json" with { type: "json" };

const crime = [
  ["assault", "状态对应袭击事件"],
  ["event", "队员对队外角色施加标记时尝试登记袭击"],
  ["crime", "登记前还要检查战斗状态等条件"],
];
export const proofs = {
  "BG3-001": [
    ["club", "额外穿刺伤害直接写在武器上，没有野兽条件"],
    ["rats", "捕鼠人的野兽条件只限制攻击掷骰优势"],
  ],
  "BG3-002": [
    ["normal", "非荣誉 · 目标生命值不超过 50% 时附加 1d4 穿刺"],
    ["honour", "荣誉 · 整个字段被覆盖，优势时的 7 穿刺属于猩红残暴"],
  ],
  "BG3-003": [
    ["hits", "SpellSuccess · 同色括号成对，红底标出没有左括号与之匹配的右括号"],
    ["tooltip", "面板 · 两次 Bludgeoning 都在参数内"],
  ],
  "BG3-004": [
    ["hits", "土元素的多重攻击 · 只检查状态名 PRONE"],
    ["prone", "冰面倒伏 · PRONE_ICE 继承了 SG_Prone 状态组"],
    ["jugular", "锁喉扑击 · 按 SG_Prone 判断额外伤害"],
    ["hook", "恐爪怪的多重攻击 · 按 SG_Prone 判断目标是否倒伏"],
  ],
  "BG3-005": [
    ["mockery", "恶毒嘲笑 · 两个 IF 之间是逗号，解析器只执行第一条的条件判断"],
    ["toll", "亡者丧钟 · 分号将施加标记的条件单独分开"],
    ...crime,
  ],
  "BG3-006": [
    ["heat4tip", "四环首次 · 提示为 4d8"],
    ["heat4", "四环首次 · IF(Character()) 分支只掷 2d8"],
    ["repeat4", "四环叠加 · 另一个技能执行 4d8"],
    ["heat3", "三环首次 · 对照为 3d8"],
  ],
  "BG3-007": [
    ["repeat5tip", "五环叠加 · 提示为 3d8"],
    ["repeat5", "五环叠加 · 执行为 5d8"],
    ["repeat6tip", "六环叠加 · 提示为 3d8"],
    ["repeat6", "六环叠加 · 执行为 6d8"],
  ],
  "BG3-008": [
    ["steamMerge", "合并判定 · 一方时长为正、另一方为负时，跳过合并调用 0x30296E0"],
    ["steamFlags", "邻接标记表 0x552C3D0 · 带电的水（2）、带电血液（5）、普通蒸汽云（39）均为 1，电蒸汽（40）却为 0。云层在 0x2CD42D3 按类型编号查表。"],
    ["steamAction", "邻接检查 · 新铺普通云（类别 13）查邻格标记 1，新铺电蒸汽（类别 14）查邻格类别 13。操作 3 为 Electrify，39 → 40 表示蒸汽云变成电蒸汽"],
    ["steamOutside", "院外 · 新建的限时云遇到永久云，触发带电"],
    ["steamInside", "二楼 · 新建的永久云遇到限时云，触发带电"],
    ["steamBarrel", "水桶与炼金火焰 · 永久云与剩余 17.97 秒的普通云相邻，触发带电"],
  ],
  marker: [["flags", "隐藏状态提示、战斗日志和头像标记"], ...crime],
};

const contextNotes = new Map([
  ["Target_TollTheDead", { id: "BG3-005", label: "对照", text: "无强力戏法且目标豁免成功时，亡者丧钟会施加袭击判定标记。实测卡尔豁免成功后，伊卡隆喊出“袭击！”并触发交谈。"}],
  ["SAVED_AGAINST_HOSTILE_SPELL", { id: "marker", label: "脚本", text: "队员对队外角色施加此标记时，剧情脚本会尝试登记袭击。是否触发犯罪反应还取决于目标是否在战斗中等条件。"}],
  ["MAG_WYR_Orin_Bhaalist_Dagger_Passive", { id: "BG3-002", label: "关联", text: "猩红诡计的弱肉强食在荣誉规则下失效。证据是这件武器的字段覆盖，不能套用到其他武器。"}],
]);

function add(parent, tag, name, text) {
  const el = document.createElement(tag);
  if (name) el.className = name;
  if (text) el.textContent = text;
  parent.append(el);
  return el;
}

export function renderBugNotes(host, key, source = "stats") {
  const related = source === "stats" && contextNotes.get(key);
  const notes = related ? [related] : bugNotes(key, source);
  host.replaceChildren();
  host.hidden = !notes.length;
  host.dataset.context = related ? "related" : "bug";
  for (const note of notes) {
    const row = add(host, "div", "entry-note");
    if (!related) row.dataset.bug = note.id;
    add(row, "strong", "entry-note-label", note.label || "Bug");
    const body = add(row, "div", "entry-note-body");
    add(body, "span", "", note.text);
    const details = add(body, "details", "bug-proof");
    add(details, "summary", "", "代码证据");
    for (const [ref, title] of proofs[note.id]) {
      const {path, key: field, code} = excerpts[ref];
      add(details, "div", "proof-title", title);
      add(details, "div", "proof-path", field ? path + " › " + field : path);
      const pre = add(details, "pre");
      const text = field ? code.replaceAll(";", ";\n") : code;
      if (note.id === "BG3-003") {
        for (const part of bracketParts(text)) {
          if (part.style) add(pre, "strong", part.style, part.text);
          else pre.append(part.text);
        }
      } else if (note.id === "BG3-004") {
        for (const part of text.split(/(\b(?:PRONE|SG_Prone)\b)/)) {
          if (part === "PRONE" || part === "SG_Prone") add(pre, "strong", "", part);
          else pre.append(part);
        }
      } else pre.textContent = text;
    }
    if (note.id === "BG3-003")
      add(details, "div", "", "DX11 参数解析模拟读到类型 0，修正括号后为 3（钝击）。尚未验证抗性和免疫结算。");
    if (note.id === "BG3-005")
      add(details, "div", "", "实测仅对比基础恶毒嘲笑和亡者丧钟，未读取内部犯罪登记。继承同一字段的变体未逐一实测。");
  }
}
