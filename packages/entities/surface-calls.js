// Use only the explicit type argument. SurfaceChange names an operation, not a surface.
export function surfaceResolver(names) {
  const folded = new Map();
  const exact = new Set(names);
  for (const name of exact) {
    const key = name.toLowerCase();
    folded.set(key, folded.has(key) ? null : name);
  }
  return name => exact.has(name) ? name : folded.get(name.toLowerCase());
}

export const actionId = name => "SurfaceChange_" + name;

export function surfaceCalls(text, field = "") {
  if (field === "SurfaceChange" && /^\w+$/.test(text.trim())) {
    const value = text.trim();
    return [{id: actionId(value), value, start: text.indexOf(value), change: true, cover: false, creates: false}];
  }
  const result = [];
  const calls = /\b(CreateSurface\s*\(\s*[^,();]*,[^,();]*,\s*|(?:SurfaceChange|InSurface|Surface|IgnoreSurfaceCover)\s*\(\s*)['"]?(\w+)['"]?(?=\s*[,)])/g;
  for (const m of text.matchAll(calls)) {
    const value = m[2];
    const change = m[1].startsWith("SurfaceChange");
    result.push({
      change,
      id: change ? actionId(value) : value.startsWith("Surface") ? value : "Surface" + value,
      cover: m[1].startsWith("IgnoreSurfaceCover"),
      creates: m[1].startsWith("CreateSurface"),
      start: m.index + m[0].lastIndexOf(value), value,
    });
  }
  return result;
}
