export type Rule = {name: string; op: string; value: string};
export type Group = {logic: "&&" | "||"; children: (Rule | Group)[]};
export const blankRule = (): Rule => ({name: "", op: "=", value: ""});
export const blankGroup = (logic: Group["logic"] = "&&"): Group => ({logic, children: [blankRule()]});
