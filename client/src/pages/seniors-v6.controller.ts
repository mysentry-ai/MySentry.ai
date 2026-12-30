// One owner per mounted root, including React StrictMode and repeated hydration.
const seniorControllers = new WeakMap<HTMLElement, () => void>();

export function initializeSeniorsV6(root: HTMLElement): () => void {
  seniorControllers.get(root)?.();
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  if (!win) return () => {};
  const view = win;
  const events = new view.AbortController();
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = view.matchMedia('(max-width: 760px)');
  const query = <T extends Element = HTMLElement>(selector: string) => root.querySelector<T>(selector);
  const all = <T extends Element = HTMLElement>(selector: string) => Array.from(root.querySelectorAll<T>(selector));
  const main = query('#senior-main');
  const dialog = query<HTMLDialogElement>('#download-dialog');
  const sticky = query('#sticky');
  const video = query<HTMLVideoElement>('#response video');
  const health = query('#health');
  const localButtons = main ? Array.from(main.querySelectorAll<HTMLElement>('[data-download], a.btn[href="/get"]')) : [];
  const originals = new Map<Element, Map<string, string | null>>();
  const observers: { disconnect(): void }[] = [];
  const frameTasks = new Set<() => void>();
  let frame: number | null = null;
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
  function rendered(element: Element): boolean {
    for (let ancestor: Element | null = element; ancestor;) {
      const computed = view.getComputedStyle(ancestor);
      if (ancestor.hasAttribute('hidden') || ancestor.getAttribute('aria-hidden') === 'true' ||
          computed.display === 'none' || computed.visibility === 'hidden' ||
          computed.visibility === 'collapse' || Number(computed.opacity) === 0) return false;
      const parent: Element | null = ancestor.parentElement;
      const tree: Node = ancestor.getRootNode();
      ancestor = parent || (tree instanceof view.ShadowRoot ? tree.host : null);
    }
    return true;
  }
  // Geometry fallback also handles clipped ancestors and the visual viewport.
  function visibleRatio(element: Element, clearance = 0): number {
    if (!element.isConnected || !rendered(element)) return 0;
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

  // All page behavior is root-scoped. These are read-only shared-chrome checks,
  // like nurses-v15: never alter document/body, consent, header, footer or chat.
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
      // Ignore our own attributes/classes, but notice root geometry/content edits.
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
          // Closed/opaque shadow DOM cannot be inspected safely. Suppress rather
          // than assume the launcher or an open panel does not overlap the CTA.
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
        if (element.getAttribute('data-menu-open') === 'true') blocked = true;
      } else if (element.matches('.site-footer')) footerVisible = true;
      else {
        const panel = element.getAttribute('aria-label') === 'Close MySentry Assistant'
          ? element.parentElement : null;
        if (panel) blocked = true;
        else bottomClearance = Math.max(bottomClearance, port.bottom - element.getBoundingClientRect().top + 10);
      }
    });
    return { headerBottom, bottomClearance: Math.max(0, bottomClearance), blocked, footerVisible };
  }

  const stickyDisplay = sticky?.style.getPropertyValue('display') || '';
  const stickyDisplayPriority = sticky?.style.getPropertyPriority('display') || '';
  const stickyBottom = sticky?.style.getPropertyValue('bottom') || '';
  const stickyBottomPriority = sticky?.style.getPropertyPriority('bottom') || '';
  function setSticky(show: boolean, clearance = 0) {
    if (!sticky) return;
    // display:none prevents initial/exit flashes even where CSS display:flex
    // overrides the browser's hidden attribute. Hidden links are also inert.
    attribute(sticky, 'hidden', show ? null : '');
    attribute(sticky, 'inert', show ? null : '');
    attribute(sticky, 'aria-hidden', String(!show));
    style(sticky, 'display', show ? stickyDisplay : 'none', show ? stickyDisplayPriority : 'important');
    style(sticky, 'bottom', clearance > 0 ? `${clearance}px` : stickyBottom,
      clearance > 0 ? '' : stickyBottomPriority);
    toggle(sticky, 'show', show);
  }
  setSticky(false);
  function updateSticky(chrome = sharedGeometry()) {
    if (!sticky) return;
    const port = viewport();
    const active = doc.activeElement;
    const typing = active instanceof view.HTMLElement &&
      (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
    // ANY positive visible area counts, including a one-pixel edge. Do not
    // subtract the sticky's own footprint: that would cause show/hide oscillation.
    const ctaVisible = localButtons.some(button => visibleRatio(button, chrome.headerBottom) > 0);
    const mainBounds = main?.getBoundingClientRect();
    const pageVisible = !!mainBounds && visibleRatio(main!, chrome.headerBottom) > 0;
    const pageEndVisible = !!mainBounds && mainBounds.bottom <= port.bottom;
    const room = port.bottom - chrome.bottomClearance - chrome.headerBottom;
    const show = mobile.matches && pageVisible && !pageEndVisible && !ctaVisible &&
      !doc.hidden && !dialog?.open && !ownsDialog && !typing && !chrome.blocked &&
      !chrome.footerVisible && room >= (sticky.offsetHeight || 86) + 16;
    setSticky(show, chrome.bottomClearance);
  }

  function finishDialog() {
    if (!ownsDialog) return;
    ownsDialog = false;
    const trigger = invoker;
    invoker = null;
    // A sticky trigger may have become hidden while the dialog was open.
    // Restore its visibility before attempting native focus return.
    syncGates();
    if (trigger?.isConnected && !trigger.closest('[inert], [hidden]')) trigger.focus({ preventScroll: true });
    else if (main?.isConnected) main.focus({ preventScroll: true });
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
      if (anchor.getAttribute('href') === '#senior-main') main?.focus({ preventScroll: true });
      return; // Leave the native hash/scroll behavior intact.
    }
    const click = event as MouseEvent;
    if (click.button !== 0 || click.metaKey || click.ctrlKey || click.altKey || click.shiftKey ||
        !dialog || typeof dialog.showModal !== 'function') return;
    if (dialog.open) { event.preventDefault(); return; }
    try { dialog.showModal(); } catch { return; } // The #download fallback still works.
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
      // A queued close must not finish a newly reopened native dialog.
      if (!dialog.open) finishDialog();
    });
    // Do not cancel Escape: the native dialog owns keyboard dismissal.
    listen(dialog, 'cancel', () => requestTask(syncGates));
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

  const animated = all<HTMLElement | SVGElement>([
    '.hero-watch', '.orbit', '.product-stage img', '.hero h1 em', '.section-head h2 em',
    '.extra-icon', '.health-icon', '.ico', '.watch-tag', '.health-dot', '.signal',
    '.cancel-ring', '.cancel-hand',
  ].join(','));
  const animationOriginals = new Map(animated.map(element => [element, {
    value: element.style.getPropertyValue('animation-play-state'),
    priority: element.style.getPropertyPriority('animation-play-state'),
  }]));
  const animationVisibility = new Map<Element, boolean>();
  let healthVisible = !!health && visibleRatio(health) >= 0.1;
  let videoVisible = !!video && visibleRatio(video) >= 0.25;
  function syncMotion(blocked = sharedGeometry().blocked) {
    if (health) toggle(health, 'in-view', healthVisible && !doc.hidden && !reduced.matches && !dialog?.open && !blocked);
    animated.forEach(element => {
      const paused = doc.hidden || reduced.matches || !!dialog?.open || blocked || !animationVisibility.get(element);
      const original = animationOriginals.get(element)!;
      style(element, 'animation-play-state', paused ? 'paused' : original.value, paused ? 'important' : original.priority);
    });
  }

  let userPaused = false;
  let playback: 'automatic' | 'manual' | 'none' = 'none';
  let automaticPlayQueued = false;
  let playRequest = 0;
  // Native pause events are queued tasks, not microtasks. Keep each automatic
  // reason until its corresponding pause event consumes it, even across a fast
  // offscreen -> onscreen transition or a manual play in between those events.
  const automaticPauseReasons: string[] = [];
  const originalMuted = video?.muted;
  function pauseVideo(reason: string) {
    if (!video || video.paused) return;
    automaticPauseReasons.push(reason);
    playback = 'none';
    video.pause();
  }
  function syncVideo(blocked = sharedGeometry().blocked) {
    if (!video) return;
    if (doc.hidden || !videoVisible || dialog?.open || blocked) {
      pauseVideo(doc.hidden ? 'document-hidden' : !videoVisible ? 'offscreen' : 'overlay');
      return;
    }
    if (reduced.matches) {
      if (playback === 'automatic' || automaticPlayQueued) pauseVideo('reduced-motion');
      return; // A genuine manual play is permitted with reduced motion.
    }
    if (userPaused || !video.paused || automaticPlayQueued) return;
    automaticPlayQueued = true;
    const request = ++playRequest;
    try {
      const promise = video.play();
      if (promise) void promise.catch(() => {
        if (alive && request === playRequest) automaticPlayQueued = false;
      });
    } catch { automaticPlayQueued = false; }
  }
  if (video) {
    // Keep the original silent seven-second asset and native controls. No source,
    // duration, playback-rate, time, poster, geometry or animation timing changes.
    attribute(video, 'loop', '');
    attribute(video, 'muted', '');
    attribute(video, 'playsinline', '');
    attribute(video, 'controls', '');
    attribute(video, 'preload', 'none');
    attribute(video, 'autoplay', null);
    video.muted = true;
    listen(video, 'play', () => {
      playback = automaticPlayQueued ? 'automatic' : 'manual';
      automaticPlayQueued = false;
      userPaused = false;
      syncVideo();
    });
    listen(video, 'pause', () => {
      if (automaticPauseReasons.length) { automaticPauseReasons.shift(); return; }
      userPaused = true;
      playback = 'none';
    });
  }
  // There is currently no verified consent-aware analytics helper in this
  // project. Deliberately do not call the ungated dataLayer/fbq/umami helpers,
  // invent an analytics API, queue pre-consent events, or report conversions.

  const viewportObserver = typeof view.IntersectionObserver === 'function'
    ? new view.IntersectionObserver(entries => {
      if (!alive) return;
      entries.forEach(entry => {
        const intersects = entry.isIntersecting && entry.intersectionRatio > 0;
        if (entry.target === video) videoVisible = intersects && entry.intersectionRatio >= 0.25;
        if (entry.target === health) healthVisible = intersects && entry.intersectionRatio >= 0.1;
        if (animationVisibility.has(entry.target)) animationVisibility.set(entry.target, intersects);
      });
      syncGates();
    }, { threshold: [0, 0.1, 0.25] }) : null;
  if (viewportObserver) observers.push(viewportObserver);
  animated.forEach(element => {
    animationVisibility.set(element, visibleRatio(element) > 0);
    viewportObserver?.observe(element);
  });
  if (video) viewportObserver?.observe(video);
  if (health) viewportObserver?.observe(health);
  // Sticky observations use threshold zero: every visible portion matters.
  const ctaObserver = typeof view.IntersectionObserver === 'function'
    ? new view.IntersectionObserver(() => { if (alive) requestTask(updateGeometry); }, { threshold: 0 }) : null;
  if (ctaObserver) observers.push(ctaObserver);
  localButtons.forEach(element => ctaObserver?.observe(element));
  [root, main, sticky, ...localButtons].forEach(element => { if (element) resizeObserver?.observe(element); });

  function updateGeometry() {
    if (!alive) return;
    if (!viewportObserver) {
      animated.forEach(element => animationVisibility.set(element, visibleRatio(element) > 0));
      healthVisible = !!health && visibleRatio(health) >= 0.1;
      videoVisible = !!video && visibleRatio(video) >= 0.25;
    }
    syncGates();
  }
  function syncGates() {
    if (!alive) return;
    const chrome = sharedGeometry();
    updateSticky(chrome);
    syncMotion(chrome.blocked);
    syncVideo(chrome.blocked);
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
    // Shared native close/cancel events do not bubble.
    listen(doc.body, 'close', () => requestTask(updateGeometry), { capture: true });
    listen(doc.body, 'cancel', () => requestTask(updateGeometry), { capture: true });
  }
  listen(view, 'scroll', () => requestTask(updateGeometry), { passive: true });
  listen(root, 'scroll', () => requestTask(updateGeometry), { capture: true, passive: true });
  listen(view, 'resize', () => requestTask(updateGeometry), { passive: true });
  listen(doc, 'visibilitychange', () => {
    // Pause immediately on hide, not in a throttled background animation frame.
    if (doc.hidden) syncGates();
    else updateGeometry();
  });
  listen(doc, 'focusin', () => requestTask(updateSticky));
  listen(doc, 'focusout', () => requestTask(updateSticky));
  listen(reduced, 'change', () => {
    toggle(root, 'motion', !reduced.matches);
    if (reduced.matches) reveals.forEach(element => {
      toggle(element, 'seen', true);
      revealObserver?.unobserve(element);
    });
    syncGates();
  });
  listen(mobile, 'change', () => requestTask(updateGeometry));
  if (view.visualViewport) {
    listen(view.visualViewport, 'resize', () => requestTask(updateGeometry), { passive: true });
    listen(view.visualViewport, 'scroll', () => requestTask(updateGeometry), { passive: true });
  }
  syncGates();

  const cleanup = () => {
    if (!alive) return;
    alive = false;
    events.abort();
    observers.forEach(observer => observer.disconnect());
    if (frame !== null) view.cancelAnimationFrame(frame);
    frame = null;
    frameTasks.clear();
    // Closing is mandatory even if native code opened this page's dialog.
    const returnFocus = invoker;
    const focusInDialog = !!dialog?.contains(doc.activeElement);
    if (dialog?.open) dialog.close();
    if (video) {
      video.pause();
      if (originalMuted !== undefined) video.muted = originalMuted;
    }
    ownsDialog = false;
    invoker = null;
    originals.forEach((attributes, element) => attributes.forEach((value, name) => {
      // Flush lazy CSSOM serialization before removing an originally absent
      // style attribute; otherwise Chromium can recreate an empty style="".
      if (name === 'style') element.getAttribute('style');
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }));
    if (focusInDialog && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    originals.clear();
    shared.clear();
    shadowRoots.clear();
    animationVisibility.clear();
    animationOriginals.clear();
    automaticPauseReasons.length = 0;
    if (seniorControllers.get(root) === cleanup) seniorControllers.delete(root);
  };
  seniorControllers.set(root, cleanup);
  return cleanup;
}
