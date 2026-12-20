// One owner per mounted root, including StrictMode and repeated SPA hydration.
const familyControllers = new WeakMap<HTMLElement, () => void>();

export function initializeFamilyV4(root: HTMLElement): () => void {
  familyControllers.get(root)?.();
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  if (!win) return () => {};
  const view = win;
  const events = new view.AbortController();
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = view.matchMedia('(max-width: 760px)');
  const query = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const all = <T extends Element = HTMLElement>(selector: string) => Array.from(root.querySelectorAll<T>(selector));
  const main = query('#family-main');
  const dialog = query<HTMLDialogElement>('#download-dialog');
  const sticky = query('#sticky');
  const demo = query('.family-demo');
  const playToggle = demo?.querySelector<HTMLButtonElement>('.play-toggle');
  const arts = demo ? Array.from(demo.querySelectorAll<SVGElement>('.response-art')) : [];
  const steps = all('.response-step');
  const responseButtons = demo ? Array.from(demo.querySelectorAll<HTMLButtonElement>('[data-response]')) : [];
  const rail = query('#daily-rail');
  const cards = rail ? Array.from(rail.children).filter((element): element is HTMLElement =>
    element instanceof view.HTMLElement && element.matches('.scene')) : [];
  const count = query('#daily-count');
  const railButtons = all<HTMLButtonElement>('[data-daily-dir]');
  const originals = new Map<Element, Map<string, string | null>>();
  const originalText = new Map<Element, string | null>();
  const observers: { disconnect(): void }[] = [];
  const frameTasks = new Set<() => void>();
  let frame: number | null = null;
  let timer: number | null = null;
  let alive = true;
  let invoker: HTMLElement | null = null;
  let ownsDialog = false;

  function remember(element: Element, name: string) {
    let attributes = originals.get(element);
    if (!attributes) originals.set(element, (attributes = new Map()));
    if (!attributes.has(name)) attributes.set(name, element.getAttribute(name));
  }
  function attribute(element: Element, name: string, value: string | null) {
    if (element.getAttribute(name) === value) return;
    remember(element, name);
    if (value === null) element.removeAttribute(name);
    else element.setAttribute(name, value);
  }
  function toggle(element: Element, name: string, enabled: boolean) {
    if (element.classList.contains(name) === enabled) return;
    remember(element, 'class');
    element.classList.toggle(name, enabled);
  }
  function style(element: HTMLElement | SVGElement, property: string, value: string, priority = '') {
    if (element.style.getPropertyValue(property) === value &&
        element.style.getPropertyPriority(property) === priority) return;
    remember(element, 'style');
    if (value) element.style.setProperty(property, value, priority);
    else element.style.removeProperty(property);
  }
  function text(element: Element, value: string) {
    if (element.textContent === value) return;
    if (!originalText.has(element)) originalText.set(element, element.textContent);
    element.textContent = value;
  }
  function listen(target: EventTarget, type: string, handler: EventListener, options: AddEventListenerOptions = {}) {
    target.addEventListener(type, handler, { ...options, signal: events.signal });
  }
  function requestTask(task: () => void) {
    if (!alive) return;
    frameTasks.add(task);
    if (frame !== null) return;
    frame = view.requestAnimationFrame(() => {
      frame = null;
      if (!alive) return;
      const tasks = Array.from(frameTasks);
      frameTasks.clear();
      tasks.forEach(callback => callback());
    });
  }
  function viewport() {
    const visual = view.visualViewport;
    const left = visual?.offsetLeft ?? 0;
    const top = visual?.offsetTop ?? 0;
    return { left, top, right: left + (visual?.width ?? view.innerWidth),
      bottom: top + (visual?.height ?? view.innerHeight) };
  }
  function rendered(element: Element, ignoreOwnOpacity = false): boolean {
    for (let ancestor: Element | null = element; ancestor;) {
      const computed = view.getComputedStyle(ancestor);
      if (ancestor.hasAttribute('hidden') || ancestor.getAttribute('aria-hidden') === 'true' ||
          computed.display === 'none' || computed.visibility === 'hidden' ||
          computed.visibility === 'collapse' ||
          (Number(computed.opacity) === 0 && !(ignoreOwnOpacity && ancestor === element))) return false;
      const parent: Element | null = ancestor.parentElement;
      const tree: Node = ancestor.getRootNode();
      ancestor = parent || (tree instanceof view.ShadowRoot ? tree.host : null);
    }
    return true;
  }
  // Account for clipping and the visual viewport, not just a fully visible box.
  function visibleRatio(element: Element, clearance = 0, ignoreOwnOpacity = false): number {
    if (!element.isConnected || !rendered(element, ignoreOwnOpacity)) return 0;
    const bounds = element.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return 0;
    const port = viewport();
    let left = Math.max(port.left, bounds.left);
    let right = Math.min(port.right, bounds.right);
    let top = Math.max(port.top, clearance, bounds.top);
    let bottom = Math.min(port.bottom, bounds.bottom);
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      const computed = view.getComputedStyle(parent);
      const rect = parent.getBoundingClientRect();
      if (/(auto|scroll|hidden|clip)/.test(computed.overflowX)) {
        left = Math.max(left, rect.left + parent.clientLeft);
        right = Math.min(right, rect.left + parent.clientLeft + parent.clientWidth);
      }
      if (/(auto|scroll|hidden|clip)/.test(computed.overflowY)) {
        top = Math.max(top, rect.top + parent.clientTop);
        bottom = Math.min(bottom, rect.top + parent.clientTop + parent.clientHeight);
      }
    }
    return right > left && bottom > top
      ? ((right - left) * (bottom - top)) / (bounds.width * bounds.height) : 0;
  }

  // Page queries and writes stay inside root. Shared chrome discovery is the
  // read-only exception: never change body, header, consent, chat or footer.
  const consentSelector = [
    '#onetrust-banner-sdk', '#onetrust-pc-sdk', '#CybotCookiebotDialog',
    '#CybotCookiebotDialogBodyUnderlay', '#didomi-notice', '#didomi-host [role="dialog"]',
    '.cc-window', '.cky-consent-container', '.cky-modal', '.iubenda-cs-banner',
    '.osano-cm-dialog', '.osano-cm-window', '.qc-cmp2-container', '.fc-consent-root',
    'uc-banner', 'uc-preference-center', '[data-testid="uc-default-banner"]',
    '[data-cookie-banner]', '[data-consent-banner]', '[data-cookie-consent]',
    '.cookie-banner', '.cookie-consent', '.cookie-notice', '.cookie-modal',
    '.consent-banner', '.consent-modal', '#cookie-banner', '#cookie-consent', '#cookie-notice',
  ].join(',');
  const sharedSelector = `${consentSelector}, dialog, [role="dialog"], [aria-modal="true"], ` +
    '#siteHeader, .site-header, .site-footer, flowise-chatbot, ' +
    '[data-chat-widget], [data-chat-launcher], [aria-label="Open MySentry Assistant"], ' +
    '[aria-label="Close MySentry Assistant"]';
  const shared = new Set<Element>();
  const shadowRoots = new Set<ShadowRoot>();
  const sharedMutation = new view.MutationObserver(records => {
    if (!alive) return;
    let changed = false;
    records.forEach(record => {
      if (root.contains(record.target)) {
        if (record.type === 'childList') changed = true;
        return;
      }
      changed = true;
      if (record.type === 'attributes' && record.target instanceof view.Element) inspectShared(record.target);
      record.addedNodes.forEach(discoverShared);
    });
    if (changed) requestTask(updateGeometry);
  });
  observers.push(sharedMutation);
  const resizeObserver = typeof view.ResizeObserver === 'function'
    ? new view.ResizeObserver(() => requestTask(updateGeometry)) : null;
  if (resizeObserver) observers.push(resizeObserver);
  function isConsent(element: Element) {
    return element.matches(consentSelector) ||
      /(?:cookie|consent)[-_]?(?:banner|dialog|modal|popup|overlay|notice)(?:\b|[-_])/i
        .test(`${element.id} ${element.getAttribute('class') || ''}`);
  }
  function watchShadow(element: Element) {
    const shadow = element.shadowRoot;
    if (!shadow || shadowRoots.has(shadow)) return;
    shadowRoots.add(shadow);
    sharedMutation.observe(shadow, { subtree: true, childList: true, attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'aria-hidden', 'open', 'part', 'aria-expanded'] });
    shadow.querySelectorAll('[part="button"], [part="bot"], .tooltip').forEach(part => resizeObserver?.observe(part));
    listen(shadow, 'click', () => requestTask(updateGeometry), { passive: true });
    listen(shadow, 'transitionend', () => requestTask(updateGeometry), { passive: true });
  }
  function inspectShared(element: Element) {
    if (root.contains(element) || (!element.matches(sharedSelector) && !isConsent(element))) return;
    if (!shared.has(element)) {
      shared.add(element);
      resizeObserver?.observe(element);
    }
    if (element.matches('flowise-chatbot, [data-chat-widget]')) watchShadow(element);
  }
  function discoverShared(node: Node) {
    if (!(node instanceof view.Element) || root.contains(node)) return;
    inspectShared(node);
    const walker = doc.createTreeWalker(node, view.NodeFilter.SHOW_ELEMENT, {
      acceptNode: child => root.contains(child) ? view.NodeFilter.FILTER_REJECT : view.NodeFilter.FILTER_ACCEPT,
    });
    while (walker.nextNode()) inspectShared(walker.currentNode as Element);
  }
  function sharedGeometry() {
    const port = viewport();
    let headerBottom = port.top;
    let bottomClearance = 0;
    let blocked = false;
    let footerVisible = false;
    shared.forEach(element => {
      if (!element.isConnected) {
        shared.delete(element);
        resizeObserver?.unobserve(element);
        return;
      }
      if (element.matches('flowise-chatbot, [data-chat-widget]')) {
        watchShadow(element);
        if (!rendered(element)) return;
        const parts = element.shadowRoot?.querySelectorAll('[part="button"], [part="bot"], .tooltip');
        if (parts?.length) {
          parts.forEach(part => {
            if (visibleRatio(part) <= 0) return;
            if (part.matches('[part="bot"]')) blocked = true;
            else bottomClearance = Math.max(bottomClearance, port.bottom - part.getBoundingClientRect().top + 10);
          });
        } else if (visibleRatio(element) > 0) {
          // Suppress rather than assume a closed/opaque shadow panel is safe.
          blocked = true;
        }
        return;
      }
      if (visibleRatio(element) <= 0) return;
      if (isConsent(element)) blocked = true;
      else if (element.matches('dialog, [role="dialog"], [aria-modal="true"]')) {
        if (!(element instanceof view.HTMLDialogElement) || element.open) blocked = true;
      } else if (element.matches('#siteHeader, .site-header')) {
        const computed = view.getComputedStyle(element);
        if (computed.position === 'fixed' || computed.position === 'sticky') {
          headerBottom = Math.max(headerBottom, element.getBoundingClientRect().bottom);
        }
        if (element.getAttribute('data-menu-open') === 'true' ||
            element.querySelector('[aria-expanded="true"]')) blocked = true;
      } else if (element.matches('.site-footer')) footerVisible = true;
      else if (element.getAttribute('aria-label') === 'Close MySentry Assistant') blocked = true;
      else bottomClearance = Math.max(bottomClearance, port.bottom - element.getBoundingClientRect().top + 10);
    });
    return { headerBottom, bottomClearance: Math.max(0, bottomClearance), blocked, footerVisible };
  }

  // Include the real Ring/contact/pricing CTAs, not plain legal or store badges.
  const localButtons = main ? Array.from(main.querySelectorAll<HTMLElement>(
    '[data-download], a.btn[href], .hero-price a[href="#plans"], #plans .note a[href^="https://ring.com/"]'
  )) : [];
  const localControls = main ? Array.from(main.querySelectorAll<HTMLElement>(
    'a[href], button, summary, input, textarea, select, [contenteditable="true"], [tabindex]'
  )) : [];
  const readableCopy = main ? Array.from(main.querySelectorAll<HTMLElement>(
    'p, h1, h2, h3, li, .eyebrow, .partner-list > div, .map-caption, .hero-label, svg text'
  )) : [];
  const faq = query('.faq');
  const stickyDisplay = sticky?.style.getPropertyValue('display') || '';
  const stickyDisplayPriority = sticky?.style.getPropertyPriority('display') || '';
  const stickyBottom = sticky?.style.getPropertyValue('bottom') || '';
  const stickyBottomPriority = sticky?.style.getPropertyPriority('bottom') || '';
  let stickyHeight = 86;
  function setSticky(show: boolean, clearance = 0) {
    if (!sticky) return;
    // CSS display:flex overrides UA [hidden]; no initial or exit flash, and no
    // hidden sticky link remains keyboard-reachable.
    attribute(sticky, 'hidden', show ? null : '');
    attribute(sticky, 'inert', show ? null : '');
    attribute(sticky, 'aria-hidden', String(!show));
    style(sticky, 'display', show ? stickyDisplay : 'none', show ? stickyDisplayPriority : 'important');
    style(sticky, 'bottom', clearance > 0 ? `${clearance}px` : stickyBottom,
      clearance > 0 ? '' : stickyBottomPriority);
    toggle(sticky, 'show', show);
    if (show && sticky.offsetHeight > 0) stickyHeight = sticky.offsetHeight;
  }
  setSticky(false);
  function updateSticky(chrome = sharedGeometry()) {
    if (!sticky) return;
    const port = viewport();
    const active = doc.activeElement;
    const typing = active instanceof view.HTMLElement &&
      (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
    // ANY positive visible area counts, including a one-pixel edge. Never
    // subtract the sticky's own footprint, which would make this oscillate.
    const ctaVisible = localButtons.some(button => visibleRatio(button, chrome.headerBottom) > 0);
    const mainBounds = main?.getBoundingClientRect();
    const pageVisible = !!main && visibleRatio(main, chrome.headerBottom) > 0;
    const pageEndVisible = !!mainBounds && mainBounds.bottom <= port.bottom;
    const bottom = port.bottom - chrome.bottomClearance;
    const top = bottom - stickyHeight;
    const controlsCollide = localControls.some(control => {
      if (visibleRatio(control, chrome.headerBottom) <= 0) return false;
      const bounds = control.getBoundingClientRect();
      return bounds.bottom > top && bounds.top < bottom && bounds.right > port.left && bounds.left < port.right;
    });
    const copyCollides = readableCopy.some(copy => {
      if (visibleRatio(copy, chrome.headerBottom) <= 0) return false;
      const bounds = copy.getBoundingClientRect();
      return bounds.bottom > top && bounds.top < bottom && bounds.right > port.left && bounds.left < port.right;
    });
    // Explicitly repair the source bottom-overlay defect without padding body
    // or moving content: suppress over FAQ, final links and interactive targets.
    const faqVisible = !!faq && visibleRatio(faq, chrome.headerBottom) > 0;
    const room = bottom - chrome.headerBottom;
    const show = mobile.matches && pageVisible && !pageEndVisible && !ctaVisible &&
      !doc.hidden && !dialog?.open && !ownsDialog && !typing && !chrome.blocked &&
      !chrome.footerVisible && !faqVisible && !controlsCollide && !copyCollides && room >= stickyHeight + 16;
    setSticky(show, chrome.bottomClearance);
  }

  function finishDialog() {
    const trigger = invoker;
    const returnFocus = ownsDialog;
    ownsDialog = false;
    invoker = null;
    // Restore a sticky invoker before attempting focus return.
    syncGates();
    if (!returnFocus) return;
    if (trigger?.isConnected && !trigger.closest('[inert], [hidden]') && rendered(trigger)) {
      trigger.focus({ preventScroll: true });
    } else if (main?.isConnected) main.focus({ preventScroll: true });
  }
  function closeDialog() {
    if (!dialog?.open) return;
    dialog.close();
    finishDialog();
  }
  listen(root, 'click', event => {
    const anchor = event.target instanceof view.Element
      ? event.target.closest<HTMLElement>('a[data-download], .skip') : null;
    if (!anchor || !root.contains(anchor) || event.defaultPrevented) return;
    if (anchor.matches('.skip')) {
      if (anchor.getAttribute('href') === '#family-main') main?.focus({ preventScroll: true });
      return; // Preserve native hash navigation and page scrolling.
    }
    const click = event as MouseEvent;
    if (click.button !== 0 || click.metaKey || click.ctrlKey || click.altKey || click.shiftKey ||
        !dialog || typeof dialog.showModal !== 'function') return;
    if (dialog.open) { event.preventDefault(); return; }
    try { dialog.showModal(); } catch { return; } // Keep the bounded #download fallback.
    event.preventDefault();
    invoker = anchor;
    ownsDialog = true;
    syncGates();
    dialog.querySelector<HTMLButtonElement>('.close')?.focus({ preventScroll: true });
  });
  const close = dialog?.querySelector<HTMLButtonElement>('.close');
  if (close) listen(close, 'click', closeDialog);
  if (dialog) {
    listen(dialog, 'close', () => {
      // A queued close must not finish a freshly reopened native dialog.
      if (!dialog.open) finishDialog();
    });
    listen(dialog, 'cancel', () => requestTask(syncGates)); // Native Escape owns dismissal.
    listen(dialog, 'click', event => {
      if (event.target !== dialog || (event as MouseEvent).detail === 0) return;
      const click = event as MouseEvent;
      const bounds = dialog.getBoundingClientRect();
      if (click.clientX < bounds.left || click.clientX > bounds.right ||
          click.clientY < bounds.top || click.clientY > bounds.bottom) closeDialog();
    });
  }

  const reveals = all('.reveal');
  toggle(root, 'motion', !reduced.matches);
  const revealObserver = typeof view.IntersectionObserver === 'function'
    ? new view.IntersectionObserver(entries => {
      if (!alive) return;
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.08) {
          toggle(entry.target, 'seen', true);
          revealObserver?.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 }) : null;
  if (revealObserver) observers.push(revealObserver);
  reveals.forEach(element => {
    if (reduced.matches || !revealObserver) toggle(element, 'seen', true);
    else revealObserver.observe(element);
  });
  // Do not set opacity, transform or transition. The later source cascade makes
  // reveals immediately visible while retaining its original delays and easing.
  const panels = all('.map-stage, .hero-visual, .partner-panel, .extra-visual, .independent-points, .family-feature-panel');
  const panelVisibility = new Map<Element, boolean>();
  const animated = all<HTMLElement | SVGElement>([
    '.hero-watch', '.orbit', '.product-stage img', '.hero h1 em', '.section-head h2 em',
    '.extra-icon', '.health-icon', '.ico', '.watch-tag', '.health-dot', '.signal',
    '.cancel-ring', '.cancel-hand', '.zone-pulse', '.gps-route', '.zone-notice',
    '.demo-halo', '.v3-wave', '.v3-signal', '.meet-stage', '.meet-link',
    '.feature-orbit', '.health-trace', '.health-alert-dot',
  ].join(','));
  const animationOriginals = new Map(animated.map(element => [element, {
    value: element.style.getPropertyValue('animation-play-state'),
    priority: element.style.getPropertyPriority('animation-play-state'),
  }]));
  let responseVisible = !!demo && visibleRatio(demo) >= 0.25;
  let userPaused = false;
  let active = Math.max(0, arts.findIndex(art => art.classList.contains('active')));
  function choose(index: number) {
    if (!Number.isInteger(index) || index < 0 || index >= arts.length) return;
    active = index;
    arts.forEach((art, position) => toggle(art, 'active', position === index));
    steps.forEach((step, position) => {
      const stepIndex = Number(step.getAttribute('data-step') ?? position);
      toggle(step, 'active', stepIndex === index);
    });
    responseButtons.forEach((button, position) => {
      const buttonIndex = Number(button.getAttribute('data-response') ?? position);
      attribute(button, 'aria-pressed', String(buttonIndex === index));
    });
  }
  function stopResponse() {
    if (timer === null) return;
    view.clearInterval(timer);
    timer = null;
  }
  function responseAllowed(blocked: boolean) {
    return alive && !!demo && responseVisible && !userPaused && !reduced.matches &&
      !doc.hidden && !dialog?.open && !ownsDialog && !blocked && rendered(demo);
  }
  function syncResponse(blocked: boolean) {
    const paused = userPaused || reduced.matches;
    if (playToggle) {
      text(playToggle, paused ? 'Play' : 'Pause');
      attribute(playToggle, 'aria-label', paused ? 'Play animation' : 'Pause animation');
    }
    // Consolidate v4-03's aria-label mirror directly; no button MutationObserver.
    if (demo) toggle(demo, 'v3-paused', paused);
    if (!responseAllowed(blocked) || arts.length < 2) { stopResponse(); return; }
    if (timer !== null) return; // Geometry/observer notifications never duplicate or restart a live timer.
    timer = view.setInterval(() => {
      if (!alive) return;
      responseVisible = !!demo && visibleRatio(demo) >= 0.25;
      const chrome = sharedGeometry();
      if (!responseAllowed(chrome.blocked)) { syncGates(); return; }
      choose((active + 1) % arts.length);
      syncMotion(chrome.blocked);
    }, 3000);
  }
  responseButtons.forEach(button => listen(button, 'click', () => {
    const index = Number(button.getAttribute('data-response'));
    if (!Number.isInteger(index) || index < 0 || index >= arts.length) return;
    userPaused = true;
    choose(index);
    syncGates();
  }));
  if (playToggle) listen(playToggle, 'click', () => {
    // Reduced motion never starts a timer, including a manual Play request.
    if (!reduced.matches) userPaused = !userPaused;
    syncGates();
  });
  choose(active);

  function nearViewport(element: Element) {
    const bounds = element.getBoundingClientRect();
    const port = viewport();
    return rendered(element) && bounds.width > 0 && bounds.height > 0 &&
      bounds.bottom > port.top - 80 && bounds.top < port.bottom + 80 &&
      bounds.right > port.left - 80 && bounds.left < port.right + 80;
  }
  function syncMotion(blocked: boolean) {
    const available = !doc.hidden && !reduced.matches && !dialog?.open && !ownsDialog && !blocked;
    panels.forEach(panel => {
      const inView = available && !!panelVisibility.get(panel);
      toggle(panel, 'in-view', inView);
      toggle(panel, 'offscreen', !inView);
    });
    if (demo) toggle(demo, 'in-view', available && responseVisible);
    animated.forEach(element => {
      // Source panel observers use an 80px pre-roll. Actual animation playback
      // additionally needs visible pixels, so no decorative loops run offscreen.
      // Ignore an effect's own zero-opacity keyframe, not ancestor hiding.
      const paused = !available || visibleRatio(element, 0, true) <= 0 ||
        (!!demo?.contains(element) && (!responseVisible || userPaused));
      const original = animationOriginals.get(element)!;
      style(element, 'animation-play-state', paused ? 'paused' : original.value,
        paused ? 'important' : original.priority);
    });
  }
  const panelObserver = typeof view.IntersectionObserver === 'function'
    ? new view.IntersectionObserver(entries => {
      if (!alive) return;
      entries.forEach(entry => panelVisibility.set(entry.target, entry.isIntersecting));
      requestTask(updateGeometry);
    }, { rootMargin: '80px' }) : null;
  if (panelObserver) observers.push(panelObserver);
  panels.forEach(panel => {
    panelVisibility.set(panel, nearViewport(panel));
    panelObserver?.observe(panel);
  });
  const viewportObserver = typeof view.IntersectionObserver === 'function'
    ? new view.IntersectionObserver(() => {
      if (alive) updateGeometry();
    }, { threshold: [0, 0.25] }) : null;
  if (viewportObserver) observers.push(viewportObserver);
  animated.forEach(element => viewportObserver?.observe(element));
  if (demo) viewportObserver?.observe(demo);
  // Sticky thresholds remain zero: partial visibility of every real CTA counts.
  const ctaObserver = typeof view.IntersectionObserver === 'function'
    ? new view.IntersectionObserver(() => requestTask(updateGeometry), { threshold: 0 }) : null;
  if (ctaObserver) observers.push(ctaObserver);
  localButtons.forEach(element => ctaObserver?.observe(element));
  if (faq) ctaObserver?.observe(faq);
  [root, main, sticky, rail, demo, ...cards, ...localButtons].forEach(element => {
    if (element) resizeObserver?.observe(element);
  });

  // Keep the source desktop three-card grid and mobile CSS-owned native snap
  // rail. No autoplay, touch listeners, wheel interception or additional controls.
  function cardTargets(): number[] {
    if (!rail) return [];
    const railBounds = rail.getBoundingClientRect();
    const computed = view.getComputedStyle(rail);
    const padding = parseFloat(computed.paddingLeft) || 0;
    const scrollPadding = parseFloat(computed.scrollPaddingLeft) || 0;
    const origin = railBounds.left + rail.clientLeft + padding + scrollPadding;
    const maximum = Math.max(0, rail.scrollWidth - rail.clientWidth);
    // Rect differences yield offsets relative to this scroll container even
    // when offsetParent is outside it; padding must not shift the chosen index.
    return cards.map(card => Math.max(0, Math.min(maximum,
      rail.scrollLeft + card.getBoundingClientRect().left - origin)));
  }
  function currentCard(targets = cardTargets()) {
    if (!rail || !targets.length || !mobile.matches) return 0;
    let index = 0;
    let best = Infinity;
    targets.forEach((target, position) => {
      const distance = Math.abs(rail.scrollLeft - target);
      if (distance < best) { index = position; best = distance; }
    });
    return index;
  }
  function updateRail() {
    if (!count || !cards.length) return;
    text(count, `${currentCard() + 1} of ${cards.length}`);
  }
  function goToCard(index: number) {
    if (!rail || !cards.length || !mobile.matches) return;
    const targets = cardTargets();
    const bounded = Math.max(0, Math.min(cards.length - 1, index));
    if (typeof rail.scrollTo === 'function') {
      rail.scrollTo({ left: targets[bounded], behavior: reduced.matches ? 'instant' : 'smooth' });
    } else rail.scrollLeft = targets[bounded];
    // Native smooth scrolling drives subsequent scroll updates; instant moves
    // and no-op boundary clicks still get a synchronous counter refresh.
    updateRail();
  }
  railButtons.forEach(button => listen(button, 'click', () => {
    const direction = Number(button.getAttribute('data-daily-dir'));
    if (direction === -1 || direction === 1) goToCard(currentCard() + direction);
  }));
  if (rail) {
    listen(rail, 'scroll', () => requestTask(updateRail), { passive: true });
    listen(rail, 'scrollend', updateRail, { passive: true });
    listen(rail, 'keydown', event => {
      const keyboard = event as KeyboardEvent;
      if (!mobile.matches || event.target !== rail || keyboard.defaultPrevented ||
          keyboard.altKey || keyboard.ctrlKey || keyboard.metaKey || keyboard.shiftKey) return;
      let index: number;
      if (keyboard.key === 'ArrowLeft') index = currentCard() - 1;
      else if (keyboard.key === 'ArrowRight') index = currentCard() + 1;
      else if (keyboard.key === 'Home') index = 0;
      else if (keyboard.key === 'End') index = cards.length - 1;
      else return; // ArrowUp/Down, Space, PageUp/Down and touch stay native.
      keyboard.preventDefault();
      goToCard(index);
    });
  }

  function updateGeometry() {
    if (!alive) return;
    responseVisible = !!demo && visibleRatio(demo) >= 0.25;
    if (!panelObserver) panels.forEach(panel => panelVisibility.set(panel, nearViewport(panel)));
    updateRail();
    syncGates();
  }
  function syncGates() {
    if (!alive) return;
    // Fresh geometry also covers immediate clicks, ancestor hiding, and motion
    // changes before an IntersectionObserver notification has been delivered.
    responseVisible = !!demo && visibleRatio(demo) >= 0.25;
    const chrome = sharedGeometry();
    updateSticky(chrome);
    syncResponse(chrome.blocked);
    syncMotion(chrome.blocked);
  }
  if (doc.body) {
    discoverShared(doc.body);
    sharedMutation.observe(doc.body, { subtree: true, childList: true, attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'aria-hidden', 'open', 'id', 'aria-expanded', 'data-menu-open'] });
    const sharedTransition: EventListener = event => {
      if (event.target instanceof view.Element && !root.contains(event.target)) requestTask(updateGeometry);
    };
    listen(doc.body, 'transitionend', sharedTransition, { passive: true });
    listen(doc.body, 'animationend', sharedTransition, { passive: true });
    listen(doc.body, 'close', () => requestTask(updateGeometry), { capture: true });
    listen(doc.body, 'cancel', () => requestTask(updateGeometry), { capture: true });
  }
  listen(view, 'scroll', () => requestTask(updateGeometry), { passive: true });
  listen(root, 'scroll', () => requestTask(updateGeometry), { capture: true, passive: true });
  listen(view, 'resize', () => requestTask(updateGeometry), { passive: true });
  listen(doc, 'visibilitychange', () => {
    if (doc.hidden) syncGates(); // Stop immediately, not in a background-throttled RAF.
    else updateGeometry();
  });
  listen(doc, 'focusin', () => requestTask(updateSticky));
  listen(doc, 'focusout', () => requestTask(updateSticky));
  listen(reduced, 'change', () => {
    toggle(root, 'motion', !reduced.matches);
    if (reduced.matches) {
      reveals.forEach(element => {
        toggle(element, 'seen', true);
        revealObserver?.unobserve(element);
      });
    }
    // A manual choice/Pause survives visibility and preference changes until Play.
    syncGates();
  });
  listen(mobile, 'change', () => requestTask(updateGeometry));
  if (view.visualViewport) {
    listen(view.visualViewport, 'resize', () => requestTask(updateGeometry), { passive: true });
    listen(view.visualViewport, 'scroll', () => requestTask(updateGeometry), { passive: true });
  }
  updateGeometry();

  const cleanup = () => {
    if (!alive) return;
    alive = false;
    events.abort();
    stopResponse();
    observers.forEach(observer => observer.disconnect());
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
    frameTasks.clear();
    const returnFocus = invoker;
    const focusInDialog = !!dialog?.contains(doc.activeElement);
    if (dialog?.open) dialog.close();
    ownsDialog = false;
    invoker = null;
    originalText.forEach((value, element) => { element.textContent = value; });
    originals.forEach((attributes, element) => attributes.forEach((value, name) => {
      // Flush CSSOM serialization before removing an originally absent style.
      if (name === 'style') element.getAttribute('style');
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }));
    if (focusInDialog && returnFocus?.isConnected && !returnFocus.closest('[inert], [hidden]')) {
      returnFocus.focus({ preventScroll: true });
    }
    originals.clear();
    originalText.clear();
    shared.clear();
    shadowRoots.clear();
    panelVisibility.clear();
    animationOriginals.clear();
    if (familyControllers.get(root) === cleanup) familyControllers.delete(root);
  };
  familyControllers.set(root, cleanup);
  return cleanup;
}
