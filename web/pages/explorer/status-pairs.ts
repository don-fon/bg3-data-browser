import events from "../../../packages/entities/status-events.json";

type Handler = (typeof events)[number];

// Evaluate a single existing status only. Never assume a tag or player check.
function selectCase(event: Handler, before: string) {
  for (const branch of event.cases) {
    if (!branch.tests.length) return branch;
    const matches: boolean[] = [];
    for (const [i, [test, id]] of branch.tests.entries()) {
      if (test.endsWith("HasStatus"))
        matches.push((before === id) !== branch.expr.includes("!c" + (i + 1)));
      else if (
        test === "IsEqual" &&
        event.code.includes("Set(_Result," + id + ")")
      )
        matches.push(true);
      else return;
    }
    if (
      branch.expr.includes("|") ? matches.some(Boolean) : matches.every(Boolean)
    )
      return branch;
  }
}

export function statusPairs(id: string, handlers: Handler[]) {
  const pairs = new Map<
    string,
    {
      before: string;
      incoming: string;
      result: string;
      turns: number | null;
      events: string[];
    }
  >();
  for (const event of handlers) {
    const incoming = event.incoming;
    const candidates = new Set<string>();
    for (const c of event.cases) {
      for (const removed of c.remove) candidates.add(removed);
      for (const [test, value] of c.tests)
        if (test.endsWith("HasStatus")) candidates.add(value);
    }
    // For a status test in the opposite order, also show the default outcome
    // when this direction has an actual handler but no matching interaction.
    for (const other of handlers) {
      if (other.incoming === incoming) continue;
      if (
        other.cases.some((c) =>
          c.tests.some(
            ([test, v]) => test.endsWith("HasStatus") && v === incoming,
          ),
        )
      )
        candidates.add(other.incoming);
    }
    for (const before of candidates) {
      const c = selectCase(event, before);
      if (!c || !c.result) continue;
      const removed = c.remove.includes(before);
      if (before !== id && incoming !== id && c.result !== id) continue;
      if (
        c.result === id &&
        incoming !== id &&
        before !== id &&
        !c.tests.length
      )
        continue;
      const result =
        c.result === "null"
          ? removed
            ? ""
            : before
          : !removed && c.result === incoming
            ? "unchanged"
            : c.result;
      const key = JSON.stringify([before, incoming, result, c.turns]);
      if (!pairs.has(key))
        pairs.set(key, {
          before,
          incoming,
          result,
          turns: c.turns,
          events: [],
        });
      pairs.get(key)!.events.push(event.event);
    }
  }
  const rows = [...pairs.values()];
  const rank = (row: (typeof rows)[number]) =>
    row.turns !== null
      ? 0
      : row.result &&
          row.result !== "unchanged" &&
          ![row.before, row.incoming].includes(row.result)
        ? 1
        : 2;
  const group = (row: (typeof rows)[number]) =>
    [row.before, row.incoming].sort().join("|");
  const order = new Map<string, number>();
  for (const row of rows)
    order.set(group(row), Math.min(order.get(group(row)) ?? 3, rank(row)));
  return rows.sort(
    (a, b) =>
      order.get(group(a))! - order.get(group(b))! ||
      group(a).localeCompare(group(b)) ||
      rank(a) - rank(b) ||
      Number(b.before === id) - Number(a.before === id),
  );
}
