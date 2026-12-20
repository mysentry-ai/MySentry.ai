/** Native, page-scoped behavior for the approved How It Works V14 markup. */
export function initializeHowItWorksV14(root: HTMLElement): () => void {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  if (!win) return () => {};

  let disposed = false;
  const cleanups: Array<() => void> = [];
  const timeouts = new Set<number>();
  const frames = new Set<number>();
  const originalAttributes = new Map<Element, Map<string, string | null>>();
  const originalText = new Map<Node, string | null>();
  const $ = <T extends Element = HTMLElement>(selector: string, parent: ParentNode = root) =>
    parent.querySelector<T>(selector);
  const $$ = <T extends Element = HTMLElement>(selector: string, parent: ParentNode = root) =>
    Array.from(parent.querySelectorAll<T>(selector));
  const clamp = (n: number) => Math.max(0, Math.min(1, n));

  // Record only controller-owned changes so a Strict Mode remount starts cleanly.
  function remember(el: Element, name: string) {
    let attrs = originalAttributes.get(el);
    if (!attrs) {
      attrs = new Map();
      originalAttributes.set(el, attrs);
    }
    if (!attrs.has(name)) attrs.set(name, el.getAttribute(name));
  }
  function attribute(el: Element, name: string, value: string | null) {
    if (el.getAttribute(name) === value) return;
    remember(el, name);
    if (value === null) el.removeAttribute(name);
    else el.setAttribute(name, value);
  }
  function toggle(el: Element, name: string, on: boolean) {
    if (el.classList.contains(name) === on) return;
    remember(el, "class");
    el.classList.toggle(name, on);
  }
  function style(el: HTMLElement, name: string, value: string) {
    if (el.style.getPropertyValue(name) === value) return;
    remember(el, "style");
    el.style.setProperty(name, value);
  }
  function text(el: Element | null, value: string) {
    if (!el || el.textContent === value) return;
    if (!originalText.has(el)) originalText.set(el, el.textContent);
    el.textContent = value;
  }
  function listen<E extends Event = Event>(
    target: EventTarget,
    name: string,
    callback: (event: E) => void,
    options?: AddEventListenerOptions | boolean,
    scope: Array<() => void> = cleanups,
  ) {
    const listener: EventListener = event => {
      if (!disposed) callback(event as E);
    };
    target.addEventListener(name, listener, options);
    scope.push(() => target.removeEventListener(name, listener, options));
  }
  function later(callback: () => void, delay: number) {
    const id = win!.setTimeout(() => {
      timeouts.delete(id);
      if (!disposed) callback();
    }, delay);
    timeouts.add(id);
    return id;
  }
  function cancelTimer(id: number) {
    if (!id) return;
    win!.clearTimeout(id);
    timeouts.delete(id);
  }
  function frame(callback: () => void) {
    const id = win!.requestAnimationFrame(() => {
      frames.delete(id);
      if (!disposed) callback();
    });
    frames.add(id);
    return id;
  }
  function cancelFrame(id: number) {
    if (!id) return;
    win!.cancelAnimationFrame(id);
    frames.delete(id);
  }

  const reducedQuery = typeof win.matchMedia === "function"
    ? win.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const desktopQuery = typeof win.matchMedia === "function"
    ? win.matchMedia("(min-width:1051px)") : null;
  const mobileQuery = typeof win.matchMedia === "function"
    ? win.matchMedia("(max-width:760px), (min-width:761px) and (max-width:980px) and (max-height:500px) and (hover:none) and (pointer:coarse)") : null;
  const hasObserver = typeof win.IntersectionObserver === "function";
  const reduced = () => reducedQuery?.matches ?? true;
  const desktop = () => desktopQuery?.matches ?? win.innerWidth >= 1051;
  const mobile = () => mobileQuery?.matches ?? win.innerWidth <= 760;
  const canAnimate = () => !disposed && !doc.hidden && !reduced() && hasObserver;
  function mediaListener(query: MediaQueryList | null, callback: () => void) {
    if (!query) return;
    if (typeof query.addEventListener === "function") listen(query, "change", callback);
    else {
      query.addListener(callback);
      cleanups.push(() => query.removeListener(callback));
    }
  }

  const visibilityHandlers = new Map<Element, Array<(entry: IntersectionObserverEntry) => void>>();
  const observer = hasObserver ? new win.IntersectionObserver(entries => {
    if (disposed) return;
    entries.forEach(entry => visibilityHandlers.get(entry.target)?.forEach(fn => fn(entry)));
  }, { threshold: [0, 0.12, 0.25] }) : null;
  if (observer) cleanups.push(() => observer.disconnect());
  function observe(el: Element, callback: (entry: IntersectionObserverEntry) => void) {
    const handlers = visibilityHandlers.get(el);
    if (handlers) handlers.push(callback);
    else {
      visibilityHandlers.set(el, [callback]);
      observer?.observe(el);
    }
  }
  // isIntersecting alone is true even below the requested quarter-visible threshold.
  const quarterVisible = (entry: IntersectionObserverEntry) =>
    entry.isIntersecting && entry.intersectionRatio >= 0.25;

  const revealElements = $$(".reveal");
  const entranceElements = $$("#info-track > article, #device-track > article, #setup .setup-step");
  revealElements.forEach(el => observe(el, entry => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.12) toggle(el, "in", true);
  }));
  entranceElements.forEach(el => observe(el, entry => {
    if (entry.isIntersecting && entry.intersectionRatio >= 0.12) toggle(el, "motion-in", true);
  }));
  const motionVisuals = $$(
    ".service-visual, .media-visual, .location-visual, .device-art, .detail-visual, .monitor-scene, .v14-stage",
  );
  motionVisuals.forEach(el => {
    toggle(el, "motion-paused", true);
    observe(el, entry => toggle(el, "motion-paused", !quarterVisible(entry)));
  });

  const fan = $("#triggers");
  const ecosystem = $("#eco-track");
  const monitor = $("#monitoring .monitor-steps");
  const activeGeometry = new Set<Element>();
  let renderFrame = 0;
  let forceMonitor = false;
  function progress(el: HTMLElement, start: number, end: number) {
    return clamp((win!.innerHeight * start - el.getBoundingClientRect().top) /
      Math.max(1, win!.innerHeight * (start - end)));
  }
  function monitorProgress() {
    if (!monitor) return;
    const steps = $$(".monitor-step", monitor);
    const origin = monitor.getBoundingClientRect();
    const centers = steps.map(step => {
      const marker = $(":scope > span", step);
      if (!marker) return 0;
      const bounds = marker.getBoundingClientRect();
      return bounds.top - origin.top + bounds.height / 2;
    });
    const y = reduced() || !hasObserver ? (centers.at(-1) ?? 0) : win!.innerHeight * 0.72 - origin.top;
    $$(".response-segment", monitor).forEach((segment, i) => {
      const a = centers[i] ?? 0;
      const b = centers[i + 1] ?? a;
      style(segment, "top", `${a}px`);
      style(segment, "height", `${Math.max(0, b - a)}px`);
      style(segment, "--fill", String(clamp((y - a) / Math.max(1, b - a))));
    });
    steps.forEach((step, i) => toggle(step, "milestone", y >= centers[i]));
  }
  function resetAssembly() {
    if (fan) Array.from(fan.children).forEach(el => {
      if (!(el instanceof win!.HTMLElement)) return;
      style(el, "--fan-x", "0px");
      style(el, "--fan-y", "0px");
      style(el, "--fan-r", "0deg");
      style(el, "--fan-s", "1");
    });
    if (ecosystem) Array.from(ecosystem.children).forEach(el => {
      if (!(el instanceof win!.HTMLElement)) return;
      style(el, "--scatter-x", "0px");
      style(el, "--scatter-y", "0px");
      style(el, "--scatter-r", "0deg");
      style(el, "--scatter-s", "1");
    });
  }
  function render() {
    renderFrame = 0;
    if (doc.hidden) return;
    if (forceMonitor || (monitor && activeGeometry.has(monitor))) monitorProgress();
    forceMonitor = false;
    if (!canAnimate() || !desktop()) return;
    if (fan && activeGeometry.has(fan)) {
      const q = 1 - progress(fan, 0.99, 0.47);
      Array.from(fan.children).forEach((child, i) => {
        if (!(child instanceof win!.HTMLElement)) return;
        const a = i - 1;
        style(child, "--fan-x", `${-a * 27 * q}px`);
        style(child, "--fan-y", `${Math.abs(a) * 12 * q}px`);
        style(child, "--fan-r", `${a * -5 * q}deg`);
        style(child, "--fan-s", String(1 - 0.12 * q));
      });
    }
    if (ecosystem && activeGeometry.has(ecosystem)) {
      const q = 1 - progress(ecosystem, 0.99, 0.43);
      Array.from(ecosystem.children).forEach((child, i) => {
        if (!(child instanceof win!.HTMLElement)) return;
        const x = i % 2 ? 1 : -1;
        const y = i < 2 ? -1 : 1;
        style(child, "--scatter-x", `${x * 19 * q}px`);
        style(child, "--scatter-y", `${y * 12 * q}px`);
        style(child, "--scatter-r", `${x * y * 3.5 * q}deg`);
        style(child, "--scatter-s", String(1 - 0.075 * q));
      });
    }
  }
  function queueRender() {
    if (!disposed && !doc.hidden && !renderFrame) renderFrame = frame(render);
  }
  [fan, ecosystem, monitor].forEach(el => {
    if (!el) return;
    observe(el, entry => {
      if (entry.isIntersecting && entry.intersectionRatio > 0) activeGeometry.add(el);
      else activeGeometry.delete(el);
      queueRender();
    });
  });

  const sim = $("#sim");
  const prompt = $("#prompt");
  const choices = $$<HTMLButtonElement>("#escalation .outcome-choice");
  const sequence = ["pending", "safe", "pending", "help", "pending", "timeout"] as const;
  type DemoState = typeof sequence[number];
  const states: Record<DemoState, readonly [string, string, string]> = {
    pending: ["!", "SAFETY CHECK", "Are you safe?"],
    safe: ["✓", "SAFETY CONFIRMED", "You’re safe."],
    help: ["!", "HELP REQUESTED", "Panic Alarm"],
    timeout: ["!", "NO RESPONSE", "Panic Alarm"],
  };
  let simVisible = false;
  let simIndex = 0;
  let simManual = false;
  let simUserStopped = false;
  let simTimer = 0;
  let promptFrame = 0;
  function motionButton(parent: HTMLElement, controls: string, label: string) {
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "hiw-motion-toggle";
    button.setAttribute("aria-controls", controls);
    button.setAttribute("aria-label", `Pause animation: ${label}`);
    button.textContent = "Pause animation";
    parent.append(button);
    cleanups.push(() => button.remove());
    return button;
  }
  const simExplanation = $("#escalation .sim-explain");
  const simToggle = sim && simExplanation ? motionButton(simExplanation, sim.id, "safety check") : null;
  function setState(state: DemoState) {
    if (!sim) return;
    attribute(sim, "data-state", state);
    const values = states[state];
    ["prompt-icon", "prompt-label", "prompt-title"].forEach((id, i) => text($(`#${id}`), values[i]));
    choices.forEach(button => attribute(button, "aria-pressed", String(button.dataset.outcome === state)));
    const phase = Math.floor(simIndex / 2);
    $$(".auto-progress i", sim).forEach((el, i) => {
      toggle(el, "done", i < phase || (i === phase && state !== "pending"));
      toggle(el, "current", i === phase && state === "pending");
    });
    cancelFrame(promptFrame);
    promptFrame = 0;
    if (prompt) {
      toggle(prompt, "changed", false);
      if (canAnimate() && simVisible && !simManual && !simUserStopped) {
        promptFrame = frame(() => {
          promptFrame = 0;
          if (prompt && canAnimate() && simVisible && !simManual && !simUserStopped) {
            toggle(prompt, "changed", true);
          }
        });
      }
    }
  }
  function syncSimulation() {
    cancelTimer(simTimer);
    simTimer = 0;
    const paused = simManual || simUserStopped;
    const running = canAnimate() && simVisible && !paused;
    if (sim) toggle(sim, "motion-paused", !running);
    if (simToggle) {
      text(simToggle, paused ? "Resume animation" : "Pause animation");
      attribute(simToggle, "aria-label", `${paused ? "Resume" : "Pause"} animation: safety check`);
      attribute(simToggle, "aria-pressed", String(paused));
      attribute(simToggle, "disabled", reduced() || !hasObserver ? "" : null);
    }
    if (!running) {
      cancelFrame(promptFrame);
      promptFrame = 0;
      return;
    }
    simTimer = later(() => {
      simTimer = 0;
      simIndex = (simIndex + 1) % sequence.length;
      setState(sequence[simIndex]);
      syncSimulation();
    }, simIndex % 2 === 0 ? 1800 : 3000);
  }
  choices.forEach(button => listen(button, "click", () => {
    const outcome = button.dataset.outcome;
    if (outcome !== "safe" && outcome !== "help" && outcome !== "timeout") return;
    simManual = true;
    simIndex = sequence.indexOf(outcome);
    setState(outcome);
    syncSimulation();
  }));
  if (simToggle) listen(simToggle, "click", () => {
    if (simUserStopped || simManual) {
      simUserStopped = false;
      simManual = false;
    } else simUserStopped = true;
    syncSimulation();
  });
  if (sim) {
    setState("pending");
    observe(sim, entry => {
      const next = quarterVisible(entry);
      if (next === simVisible) return;
      if (next) {
        simIndex = 0;
        simManual = false;
      }
      simVisible = next;
      if (next) setState("pending");
      syncSimulation();
    });
  }

  type RailController = { layout: () => void; sync: () => void; suspend: () => void };
  const rails: RailController[] = [];
  // Reviews are deliberately excluded: only these four approved tracks are rails.
  const railIds = new Set(["triggers", "info-track", "device-track", "eco-track"]);
  $$("[data-rail]").forEach(rail => {
    const track = $(".track", rail);
    if (!track || !railIds.has(track.id)) return;
    const cards = Array.from(track.children).filter((el): el is HTMLElement => el instanceof win.HTMLElement);
    const prev = $<HTMLButtonElement>("[data-prev]", rail);
    const next = $<HTMLButtonElement>("[data-next]", rail);
    const dots = $(".rail-dots", rail);
    const count = $(".rail-count", rail);
    if (!cards.length || !prev || !next || !dots || !count) return;
    const originalDots = Array.from(dots.childNodes);
    cleanups.push(() => dots.replaceChildren(...originalDots));
    const automatic = track.id === "eco-track" && rail.hasAttribute("data-auto");
    const navigation = $(".rail-nav", rail);
    const autoToggle = automatic && navigation ? motionButton(navigation, track.id, "ecosystem") : null;
    let stops: number[] = [];
    let dotButtons: HTMLButtonElement[] = [];
    let active = 0;
    let overflow = false;
    let visible = false;
    let hovered = false;
    let focused = rail.contains(doc.activeElement);
    let touching = false;
    let userStopped = false;
    let manualHold = false;
    let touchResumeAt = 0;
    let autoTimer = 0;
    let readTimer = 0;
    let scrollFrame = 0;
    let settledFrame = 0;
    let mobileTimer = 0;
    let mobileStopped = false;
    let mobileHovered = false;
    const mobileCleanups: Array<() => void> = [];
    let mobileControls: {
      container: HTMLDivElement;
      slider: HTMLInputElement;
      count: HTMLParagraphElement;
      rotation: HTMLButtonElement;
    } | null = null;
    const railLabel = track.getAttribute("aria-label") || track.id;
    function syncMobile() {
      cancelTimer(mobileTimer);
      mobileTimer = 0;
      if (!mobileControls) return;
      const { rotation } = mobileControls;
      // The rotation control may keep keyboard focus after Resume. Other
      // reading elements still block rotation, even after an explicit Resume.
      const reading = rail.contains(doc.activeElement) && !rotation.contains(doc.activeElement);
      text(rotation, mobileStopped ? "Resume" : "Pause");
      attribute(rotation, "aria-label", `${mobileStopped ? "Resume" : "Pause"} automatic rotation: ${railLabel}`);
      attribute(rotation, "aria-pressed", String(mobileStopped));
      attribute(rotation, "disabled", reduced() || !hasObserver || !overflow ? "" : null);
      if (!canAnimate() || !visible || !overflow || mobileHovered || reading || mobileStopped) return;
      mobileTimer = later(() => {
        mobileTimer = 0;
        update();
        go((active + 1) % stops.length, false);
        syncMobile();
      }, 3500);
    }
    function stopMobile() {
      if (!mobileControls) return;
      mobileStopped = true;
      syncMobile();
    }
    function rotationAction(event: Event) {
      return mobileControls && event.target instanceof win!.Node && mobileControls.rotation.contains(event.target);
    }
    function unmountMobile() {
      cancelTimer(mobileTimer);
      mobileTimer = 0;
      mobileCleanups.splice(0).reverse().forEach(cleanup => cleanup());
      mobileControls?.container.remove();
      mobileControls = null;
      mobileHovered = false;
      toggle(rail, "hiw-single-scroller", false);
    }
    function mountMobile() {
      if (mobileControls || !navigation) return;
      // The original ecosystem timer/reading grace must never compete with
      // the mobile timer; its independent desktop state is left intact.
      suspend();
      const container = doc.createElement("div");
      container.className = "hiw-mobile-controls";
      const slider = doc.createElement("input");
      slider.type = "range";
      slider.className = "hiw-mobile-slider";
      slider.min = "1";
      slider.step = "1";
      slider.setAttribute("aria-label", `Carousel position: ${railLabel}`);
      slider.setAttribute("aria-controls", track!.id);
      const status = doc.createElement("p");
      status.className = "hiw-mobile-count";
      status.id = `${track!.id}-mobile-count`;
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      status.setAttribute("aria-atomic", "true");
      slider.setAttribute("aria-describedby", status.id);
      const rotation = doc.createElement("button");
      rotation.type = "button";
      rotation.className = "hiw-mobile-rotation";
      rotation.setAttribute("aria-controls", track!.id);
      container.append(slider, status, rotation);
      navigation.append(container);
      mobileControls = { container, slider, count: status, rotation };
      toggle(rail, "hiw-single-scroller", true);
      const interaction = (event: Event) => {
        // Ignore every precursor of the explicit toggle (including bubbling
        // focus/click); otherwise Resume would immediately stop itself.
        if (!rotationAction(event)) stopMobile();
      };
      ["touchstart", "pointerdown", "click"].forEach(name =>
        listen(rail, name, interaction, { passive: true }, mobileCleanups));
      listen(rail, "wheel", stopMobile, { passive: true }, mobileCleanups);
      listen<KeyboardEvent>(rail, "keydown", event => {
        if (rotationAction(event) && (event.key === "Enter" || event.key === " ")) return;
        stopMobile();
      }, undefined, mobileCleanups);
      listen(rail, "focusin", event => {
        interaction(event);
        syncMobile();
      }, undefined, mobileCleanups);
      listen<FocusEvent>(rail, "focusout", event => {
        if (event.relatedTarget instanceof win!.Node && rail.contains(event.relatedTarget)) return;
        cancelFrame(settledFrame);
        settledFrame = 0;
        if (!doc.hidden) settledFrame = frame(() => { settledFrame = 0; syncMobile(); });
        else syncMobile();
      }, undefined, mobileCleanups);
      listen(rail, "mouseenter", () => { mobileHovered = true; syncMobile(); }, undefined, mobileCleanups);
      listen(rail, "mouseleave", () => { mobileHovered = false; syncMobile(); }, undefined, mobileCleanups);
      listen(slider, "input", () => {
        stopMobile();
        go(Number(slider.value) - 1, true);
        update();
      }, undefined, mobileCleanups);
      listen<KeyboardEvent>(slider, "keydown", event => {
        stopMobile();
        if (event.key !== "Home" && event.key !== "End") return;
        event.preventDefault();
        go(event.key === "Home" ? 0 : stops.length - 1, true);
        update();
      }, undefined, mobileCleanups);
      listen(rotation, "click", () => {
        mobileStopped = !mobileStopped;
        syncMobile();
      }, undefined, mobileCleanups);
    }
    cleanups.push(unmountMobile);
    function suspend() {
      cancelTimer(autoTimer);
      cancelTimer(readTimer);
      cancelTimer(mobileTimer);
      autoTimer = 0;
      readTimer = 0;
      mobileTimer = 0;
    }
    function sync() {
      if (mobileControls) {
        cancelTimer(autoTimer);
        cancelTimer(readTimer);
        autoTimer = 0;
        readTimer = 0;
        syncMobile();
        return;
      }
      if (!automatic) return;
      suspend();
      focused = rail.contains(doc.activeElement);
      const reading = touchResumeAt > 0;
      const stopped = userStopped || manualHold || touching || reading;
      if (autoToggle) {
        text(autoToggle, stopped ? "Resume animation" : "Pause animation");
        attribute(autoToggle, "aria-label", `${stopped ? "Resume" : "Pause"} animation: ecosystem`);
        attribute(autoToggle, "aria-pressed", String(stopped));
        attribute(autoToggle, "disabled", reduced() || !hasObserver || !overflow || desktop() ? "" : null);
      }
      if (!canAnimate() || desktop() || !overflow || !visible || hovered || focused || touching || userStopped || manualHold) return;
      if (touchResumeAt) {
        const remaining = touchResumeAt - Date.now();
        if (remaining > 0) {
          readTimer = later(() => { readTimer = 0; sync(); }, remaining);
          return;
        }
        touchResumeAt = 0;
        sync();
        return;
      }
      autoTimer = later(() => {
        autoTimer = 0;
        update();
        go((active + 1) % stops.length, false);
        sync();
      }, 3200);
    }
    function manualInteraction() {
      if (mobileControls) { stopMobile(); return; }
      if (!automatic) return;
      // Mouse/keyboard navigation is an explicit reading stop, not a brief hover.
      manualHold = true;
      touchResumeAt = 0;
      sync();
    }
    function update() {
      scrollFrame = 0;
      if (!stops.length) return;
      active = stops.reduce((best, x, i) =>
        Math.abs(x - track!.scrollLeft) < Math.abs(stops[best] - track!.scrollLeft) ? i : best, 0);
      dotButtons.forEach((dot, i) => attribute(dot, "aria-current", String(i === active)));
      text(count, `${String(active + 1).padStart(2, "0")} / ${String(stops.length).padStart(2, "0")}`);
      if (mobileControls) {
        const { slider, count: status } = mobileControls;
        slider.max = String(stops.length);
        slider.value = String(active + 1);
        slider.disabled = !overflow;
        attribute(slider, "aria-valuetext", `${active + 1} of ${stops.length}`);
        text(status, `${active + 1} / ${stops.length}`);
      }
      attribute(prev!, "disabled", active === 0 ? "" : null);
      attribute(next!, "disabled", active === stops.length - 1 ? "" : null);
      if (automatic) cards.forEach((card, i) => toggle(card, "is-current", overflow && i === active));
    }
    function go(index: number, keyboard: boolean) {
      if (!stops.length) return;
      const target = stops[Math.max(0, Math.min(stops.length - 1, index))];
      track!.scrollTo({ left: target, behavior: reduced() || keyboard ? "auto" : "smooth" });
      if (!scrollFrame && !doc.hidden) scrollFrame = frame(update);
    }
    function layout() {
      if (mobile()) mountMobile();
      else if (mobileControls) {
        unmountMobile();
        cancelFrame(settledFrame);
        settledFrame = 0;
      }
      const max = Math.max(0, track!.scrollWidth - track!.clientWidth);
      overflow = max > 3;
      const newStops = overflow
        ? Array.from(new Set(cards.map(card => Math.round(Math.max(0, Math.min(max, card.offsetLeft - cards[0].offsetLeft))))))
        : [0];
      toggle(rail, "scrollable", overflow);
      if (newStops.length !== dotButtons.length) {
        dotButtons = newStops.map((_, i) => {
          const button = doc.createElement("button");
          button.type = "button";
          button.dataset.hiwPosition = String(i);
          button.setAttribute("aria-label", `Go to carousel position ${i + 1}`);
          button.setAttribute("aria-controls", track!.id);
          return button;
        });
        // Retain dot nodes while counts are unchanged, preserving keyboard focus.
        dots!.replaceChildren(...dotButtons);
      }
      stops = newStops;
      update();
      sync();
    }
    listen(dots, "click", event => {
      const target = event.target;
      if (!(target instanceof win.Element)) return;
      const button = target.closest<HTMLButtonElement>("button[data-hiw-position]");
      if (!button || !dots.contains(button)) return;
      manualInteraction();
      go(Number(button.dataset.hiwPosition), false);
    });
    listen(prev, "click", () => { manualInteraction(); update(); go(active - 1, false); });
    listen(next, "click", () => { manualInteraction(); update(); go(active + 1, false); });
    listen<KeyboardEvent>(track, "keydown", event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const target = event.target;
      if (target instanceof win.Element && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      manualInteraction();
      update();
      const targetIndex = event.key === "Home" ? 0 : event.key === "End" ? stops.length - 1
        : active + (event.key === "ArrowRight" ? 1 : -1);
      go(targetIndex, true);
    });
    listen(track, "scroll", () => {
      if (!scrollFrame && !doc.hidden) scrollFrame = frame(update);
    }, { passive: true });
    // Observe each approved rail once, including the three formerly manual
    // rails. The existing observer deduplicates targets used by other effects.
    observe(rail, entry => {
      const nextVisible = quarterVisible(entry);
      if (nextVisible === visible) return;
      visible = nextVisible;
      if (!visible) {
        cancelFrame(scrollFrame);
        scrollFrame = 0;
      }
      sync();
    });
    if (automatic) {
      listen(rail, "mouseenter", () => { if (mobileControls) return; hovered = true; sync(); });
      listen(rail, "mouseleave", () => { if (mobileControls) return; hovered = false; sync(); });
      listen(rail, "focusin", () => {
        if (mobileControls) return;
        focused = true;
        cancelFrame(settledFrame);
        settledFrame = 0;
        sync();
      });
      listen<FocusEvent>(rail, "focusout", event => {
        if (mobileControls) return;
        if (event.relatedTarget instanceof win.Node && rail.contains(event.relatedTarget)) return;
        focused = false;
        // Recheck after native focus transfer without a background timeout.
        cancelFrame(settledFrame);
        if (!doc.hidden) settledFrame = frame(() => {
          settledFrame = 0;
          focused = rail.contains(doc.activeElement);
          sync();
        });
        else sync();
      });
      listen<TouchEvent>(rail, "touchstart", event => {
        if (mobileControls) return;
        if (autoToggle && event.target instanceof win.Node && autoToggle.contains(event.target)) return;
        touching = true;
        touchResumeAt = 0;
        sync();
      }, { passive: true });
      const finishTouch = () => {
        if (mobileControls || !touching) return;
        touching = false;
        touchResumeAt = Date.now() + 10000;
        sync();
      };
      listen<TouchEvent>(rail, "touchend", event => { if (!event.touches.length) finishTouch(); }, { passive: true });
      listen<TouchEvent>(rail, "touchcancel", event => { if (!event.touches.length) finishTouch(); }, { passive: true });
      listen<PointerEvent>(track, "pointerdown", event => {
        if (mobileControls) return;
        if (event.pointerType !== "touch") manualInteraction();
      }, { passive: true });
      listen(track, "wheel", () => { if (!mobileControls) manualInteraction(); }, { passive: true });
      if (autoToggle) listen(autoToggle, "click", () => {
        if (mobileControls) return;
        if (userStopped || manualHold || touchResumeAt || touching) {
          userStopped = false;
          manualHold = false;
          touchResumeAt = 0;
        } else userStopped = true;
        sync();
      });
    }
    const controller = {
      layout,
      sync,
      suspend: () => {
        suspend();
        cancelFrame(scrollFrame);
        cancelFrame(settledFrame);
        scrollFrame = 0;
        settledFrame = 0;
      },
    };
    rails.push(controller);
    cleanups.push(controller.suspend);
    layout();
  });

  const dialog = $<HTMLDialogElement>("#trialdialog");
  if (dialog) {
    let opener: HTMLElement | null = null;
    let backdropDown = false;
    remember(dialog, "open");
    const returnFocus = () => {
      const target = opener;
      opener = null;
      if (!disposed && target?.isConnected && root.contains(target)) target.focus({ preventScroll: true });
    };
    const closeDialog = () => {
      if (!dialog!.open) return;
      if (typeof dialog!.close === "function") dialog!.close();
      else attribute(dialog!, "open", null);
      returnFocus();
    };
    const focusable = () => {
      return $$<HTMLElement>(
        "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
        dialog!,
      ).filter(el => !el.hidden && !el.closest("[inert]") && el.getClientRects().length > 0);
    };
    $$(".trial").forEach(button => listen(button, "click", event => {
      event.preventDefault();
      if (dialog.open) return;
      opener = button;
      attribute(dialog, "aria-modal", "true");
      if (typeof dialog.showModal === "function") dialog.showModal();
      else {
        attribute(dialog, "role", "dialog");
        attribute(dialog, "open", "");
      }
      const first = focusable()[0];
      if (first) first.focus({ preventScroll: true });
      else {
        attribute(dialog, "tabindex", "-1");
        dialog.focus({ preventScroll: true });
      }
    }));
    const close = $(".close", dialog);
    if (close) listen(close, "click", closeDialog);
    listen(dialog, "close", returnFocus);
    listen(dialog, "cancel", event => { event.preventDefault(); closeDialog(); });
    listen<KeyboardEvent>(dialog, "keydown", event => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
      } else if (event.key === "Tab") {
        const items = focusable();
        const first = items[0];
        const last = items.at(-1);
        if (!first || !last) {
          event.preventDefault();
          dialog.focus({ preventScroll: true });
        } else if (event.shiftKey && (doc.activeElement === first || doc.activeElement === dialog)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (doc.activeElement === last || doc.activeElement === dialog)) {
          event.preventDefault();
          first.focus();
        }
      }
    });
    const outside = (event: MouseEvent) => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    listen<PointerEvent>(dialog, "pointerdown", event => {
      backdropDown = event.target === dialog && outside(event);
    });
    listen<MouseEvent>(dialog, "click", event => {
      if (event.target === dialog && backdropDown && outside(event)) closeDialog();
      backdropDown = false;
    });
    cleanups.push(() => {
      opener = null;
      if (dialog.open && typeof dialog.close === "function") dialog.close();
    });
  }

  $$<HTMLImageElement>("#devices img.real-product").forEach(image => {
    const parent = image.parentElement;
    if (!parent) return;
    const failed = () => toggle(parent, "unavailable", true);
    listen(image, "error", failed);
    listen(image, "load", () => toggle(parent, "unavailable", false));
    if (image.complete && !image.naturalWidth) failed();
  });

  let layoutFrame = 0;
  function queueLayout() {
    if (disposed || doc.hidden || layoutFrame) return;
    layoutFrame = frame(() => {
      layoutFrame = 0;
      rails.forEach(rail => rail.layout());
      forceMonitor = true;
      queueRender();
    });
  }
  if (typeof win.ResizeObserver === "function") {
    const resizeObserver = new win.ResizeObserver(queueLayout);
    $$("#triggers, #info-track, #device-track, #eco-track, #monitoring .monitor-steps, #monitoring .monitor-step > span")
      .forEach(el => resizeObserver.observe(el));
    cleanups.push(() => resizeObserver.disconnect());
  }
  listen(win, "scroll", queueRender, { passive: true });
  listen(win, "resize", queueLayout, { passive: true });

  function syncEnvironment() {
    toggle(root, "js", hasObserver && !reduced());
    toggle(root, "motion-ready", hasObserver && !reduced());
    toggle(root, "page-hidden", doc.hidden);
    toggle(root, "motion-paused", reduced() || !hasObserver);
    if (reduced() || !hasObserver) {
      revealElements.forEach(el => toggle(el, "in", true));
      entranceElements.forEach(el => toggle(el, "motion-in", true));
    }
    if (reduced() || !hasObserver || !desktop()) resetAssembly();
    if (doc.hidden) {
      cancelFrame(renderFrame);
      cancelFrame(layoutFrame);
      renderFrame = 0;
      layoutFrame = 0;
      rails.forEach(rail => rail.suspend());
    } else {
      // Focus/hover can change while a tab is hidden, so layout/sync rechecks it.
      queueLayout();
      forceMonitor = true;
      queueRender();
    }
    syncSimulation();
    rails.forEach(rail => rail.sync());
  }
  listen(doc, "visibilitychange", syncEnvironment);
  mediaListener(reducedQuery, syncEnvironment);
  mediaListener(desktopQuery, syncEnvironment);
  mediaListener(mobileQuery, () => {
    // Apply responsive controls even in a hidden tab, where layout frames are
    // deliberately suspended. layout/sync will still respect all motion gates.
    rails.forEach(rail => rail.layout());
  });
  syncEnvironment();
  if (!doc.hidden) monitorProgress();

  return () => {
    if (disposed) return;
    disposed = true;
    cleanups.reverse().forEach(cleanup => cleanup());
    timeouts.forEach(id => win.clearTimeout(id));
    frames.forEach(id => win.cancelAnimationFrame(id));
    timeouts.clear();
    frames.clear();
    visibilityHandlers.clear();
    activeGeometry.clear();
    originalText.forEach((value, node) => { node.textContent = value; });
    originalAttributes.forEach((attrs, el) => attrs.forEach((value, name) => {
      if (value === null) el.removeAttribute(name);
      else el.setAttribute(name, value);
    }));
  };
}
