/** Secondary content stays in the DOM; only its mobile presentation changes. */
export function initializeHowItWorksMobile(root: HTMLElement): () => void {
  const win = root.ownerDocument.defaultView;
  if (!win || typeof win.matchMedia !== "function") return () => {};
  const query = win.matchMedia("(max-width:760px), (min-width:761px) and (max-width:980px) and (max-height:500px) and (hover:none) and (pointer:coarse)");
  const groups = [
    { selector: "#devices .connect-band, #devices > .wrap > .fineprint", label: "Watch setup and compatibility" },
    { selector: "#ecosystem .partner-band, #ecosystem > .wrap > .fineprint", label: "For business partners" },
    { selector: "#reviews .review-preview", label: "Illustrative safety use cases" },
  ];
  let mounted: Array<() => void> = [];
  let disposed = false;
  const initialClass = root.getAttribute("class");
  function mount() {
    root.classList.add("hiw-mobile-structured");
    for (const group of groups) {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>(group.selector));
      const first = nodes[0];
      if (!first?.parentNode) continue;
      const details = root.ownerDocument.createElement("details");
      details.className = "hiw-mobile-disclosure";
      const summary = root.ownerDocument.createElement("summary");
      summary.textContent = group.label;
      details.append(summary);
      const anchors = nodes.map(node => {
        const marker = root.ownerDocument.createComment("mobile disclosure position");
        node.before(marker);
        return marker;
      });
      first.before(details);
      nodes.forEach(node => details.append(node));
      mounted.push(() => {
        nodes.forEach((node, i) => anchors[i].replaceWith(node));
        details.remove();
      });
    }
  }
  function unmount() {
    mounted.reverse().forEach(restore => restore());
    mounted = [];
    root.classList.remove("hiw-mobile-structured");
  }
  function sync() {
    if (disposed) return;
    if (query.matches && !mounted.length) mount();
    else if (!query.matches && mounted.length) unmount();
  }
  query.addEventListener("change", sync);
  sync();
  return () => {
    if (disposed) return;
    disposed = true;
    query.removeEventListener("change", sync);
    unmount();
    if (initialClass === null) root.removeAttribute("class");
    else root.setAttribute("class", initialClass);
  };
}
