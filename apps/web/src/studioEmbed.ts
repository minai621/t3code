const embedKey = "studio.embed.thread";

export function isStudioEmbedded(): boolean {
  if (typeof window === "undefined" || window.parent === window) return false;
  const url = new URL(window.location.href);
  if (url.searchParams.get("embed") === "studio") {
    window.sessionStorage.setItem(embedKey, url.pathname + "?embed=studio");
    return true;
  }
  return window.sessionStorage.getItem(embedKey) !== null;
}

export function studioThreadPath(): string {
  if (!isStudioEmbedded()) return "/";
  const path = window.sessionStorage.getItem(embedKey);
  return path?.startsWith("/") && !path.startsWith("//") ? path : "/";
}
