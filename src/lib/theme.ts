/** Whether the page is light now, by the visitor's choice or by their device. */
export function isLight() {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === "light" : window.matchMedia("(prefers-color-scheme: light)").matches;
}
