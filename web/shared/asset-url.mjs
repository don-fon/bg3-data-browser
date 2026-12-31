// Inlined into the first-page loader as well as bundled for lazy loads.
export function assetUrl(name, hashes = globalThis.bg3Hashes) {
  const hash = hashes?.[name];
  if (!hash) return "./bg3-assets/" + name;
  const dot = name.lastIndexOf(".");
  return "./assets/" + name.slice(0, dot) + "." + hash + name.slice(dot);
}

// Shared by the inline bootstrap and the application. A failed fetch may be retried.
export function loadScript(name, priority = "auto") {
  const pending = window.bg3Pending ??= new Map();
  if (!pending.has(name)) {
    const request = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = assetUrl(name + ".js");
      script.fetchPriority = priority;
      script.onload = () => resolve();
      script.onerror = () => {
        pending.delete(name);
        reject(Error("无法加载 " + name + ".js，请检查同目录下的 bg3-assets 文件夹。"));
      };
      document.head.append(script);
    });
    pending.set(name, request);
  }
  return pending.get(name);
}
