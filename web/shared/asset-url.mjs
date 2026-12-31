// Inlined into the first-page loader as well as bundled for lazy loads.
export function assetUrl(name, hashes = globalThis.bg3Hashes) {
  const hash = hashes?.[name];
  if (!hash) return "./bg3-assets/" + name;
  const dot = name.lastIndexOf(".");
  return "./assets/" + name.slice(0, dot) + "." + hash + name.slice(dot);
}
