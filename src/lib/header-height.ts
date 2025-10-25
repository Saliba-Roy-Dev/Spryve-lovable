export function setHeaderHeightVar() {
  const header = document.getElementById("site-header");
  const h = header?.offsetHeight ?? 64; // default 64px
  document.documentElement.style.setProperty("--header-h", `${h}px`);
}

export function initHeaderHeightObserver() {
  setHeaderHeightVar();
  const ro = new ResizeObserver(() => setHeaderHeightVar());
  const header = document.getElementById("site-header");
  if (header) ro.observe(header);
  window.addEventListener("resize", setHeaderHeightVar);
  return () => {
    ro.disconnect();
    window.removeEventListener("resize", setHeaderHeightVar);
  };
}
