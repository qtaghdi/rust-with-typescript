import { mountNavigationMotion } from "./navigation-motion";
import { highlightDocumentMatch } from "../search/document-highlight";

let disposePage: (() => void) | undefined;
let token = 0;
let pending: number | undefined;
let finishing: number | undefined;
let navigating = false;
let restoreScroll = false;

const resetProgress = () => {
  clearTimeout(pending);
  clearTimeout(finishing);
  delete document.documentElement.dataset.rtsProgress;
  navigating = false;
};
const mountPage = () => {
  disposePage?.();
  const navigate = mountNavigationMotion();
  const highlight = highlightDocumentMatch(!restoreScroll);
  restoreScroll = false;
  disposePage = () => { highlight?.(); navigate(); };
};
document.addEventListener("astro:before-preparation", (event) => {
  const transition = event as Event & { from: URL; to: URL; signal?: AbortSignal };
  resetProgress();
  const current = ++token;
  if (transition.from.pathname === transition.to.pathname && transition.from.search === transition.to.search) return;
  navigating = true;
  document.documentElement.dataset.rtsProgress = "loading";
  pending = window.setTimeout(() => {
    if (current === token && navigating) document.documentElement.dataset.rtsProgress = "waiting";
  }, 80);
  transition.signal?.addEventListener("abort", () => { if (token === current) resetProgress(); }, { once: true });
});
document.addEventListener("astro:before-swap", (event) => {
  const transition = event as Event & { newDocument: Document; navigationType?: string; viewTransition?: ViewTransition };
  restoreScroll = transition.navigationType === "traverse";
  const theme = document.documentElement.dataset.theme;
  if (theme) transition.newDocument.documentElement.dataset.theme = theme;
  if (navigating) transition.newDocument.documentElement.dataset.rtsProgress = "waiting";
  // A single DOM swap with the persistent header progress indicator avoids cross-fade flashes.
  if (transition.viewTransition) {
    void transition.viewTransition.ready.catch(() => {});
    transition.viewTransition.skipTransition();
  }
  disposePage?.();
  disposePage = undefined;
});
document.addEventListener("astro:page-load", () => {
  mountPage();
  if (!navigating) return;
  const current = token;
  clearTimeout(pending);
  document.documentElement.dataset.rtsProgress = "done";
  finishing = window.setTimeout(() => { if (token === current) resetProgress(); }, 200);
});
window.addEventListener("pagehide", resetProgress);
if (document.readyState !== "loading") mountPage();
