import { EnvironmentId } from "@t3tools/contracts";

const embedKey = "studio.embed.thread";

export function isStudioEmbedded(): boolean {
  if (typeof window === "undefined" || window.parent === window) return false;
  const url = new URL(window.location.href);
  if (url.searchParams.get("embed") === "studio") {
    const path =
      url.pathname === "/pair"
        ? readStudioHostedPairing()?.threadPath
        : url.pathname + "?embed=studio";
    if (path) window.sessionStorage.setItem(embedKey, path);
    return true;
  }
  return window.sessionStorage.getItem(embedKey) !== null;
}

export function studioThreadPath(): string {
  if (!isStudioEmbedded()) return "/";
  const path = window.sessionStorage.getItem(embedKey);
  return path?.startsWith("/") && !path.startsWith("//") ? path : "/";
}

/** Automatic pairing is limited to the deployed Studio parent and its pinned environment. */
export function readStudioHostedPairing() {
  if (typeof window === "undefined" || window.parent === window) return null;
  const url = new URL(window.location.href);
  const studioOrigin = import.meta.env.VITE_STUDIO_ORIGIN?.trim();
  const backend = import.meta.env.VITE_STUDIO_BACKEND_URL?.trim();
  const environmentId = import.meta.env.VITE_STUDIO_ENVIRONMENT_ID?.trim();
  const threadId = url.searchParams.get("threadId");
  const host = url.searchParams.get("host");
  if (
    !studioOrigin ||
    !backend ||
    !environmentId ||
    !threadId ||
    !host ||
    url.pathname !== "/pair" ||
    url.searchParams.get("embed") !== "studio" ||
    url.searchParams.get("environmentId") !== environmentId
  )
    return null;
  try {
    const target = new URL(host);
    if (
      new URL(document.referrer).origin !== studioOrigin ||
      target.href !== new URL(backend).href ||
      target.protocol !== "https:" ||
      target.username ||
      target.password ||
      target.pathname !== "/" ||
      target.search ||
      target.hash
    )
      return null;
  } catch {
    return null;
  }
  return {
    environmentId: EnvironmentId.make(environmentId),
    threadPath: `/${encodeURIComponent(environmentId)}/${encodeURIComponent(threadId)}?embed=studio`,
  };
}
