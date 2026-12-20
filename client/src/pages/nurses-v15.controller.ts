// Module state survives responsive changes and SPA remounts during this visit.
let offerPausePreference: boolean | undefined;

const INVITATION_CODE = '5A4W8GB8';
const VIDEO_IDS = new Set(['vQEPTA4Dm5U', 'nTBM6C-vT5U']);

export function initializeNursesV15(root: HTMLDivElement): () => void {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  if (!win) return () => {};

  const events = new AbortController();
  const reduced = win.matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = win.matchMedia('(min-width: 761px)');
  const mobile = win.matchMedia('(max-width: 760px)');
  const query = <T extends Element = HTMLElement>(selector: string): T | null =>
    root.querySelector<T>(selector);
  const all = <T extends Element = HTMLElement>(selector: string): T[] =>
    Array.from(root.querySelectorAll<T>(selector));
  let alive = true;
  let frame: number | null = null;
  let dialogOpen = false;
  const frameTasks = new Set<() => void>();
  const timers = new Set<number>();
  const observers: { disconnect(): void }[] = [];
  const disposers: (() => void)[] = [];
  const originals = new Map<Element, Map<string, string | null>>();
  const originalText = new Map<Element, string | null>();

  function remember(element: Element, attribute: string) {
    let attributes = originals.get(element);
    if (!attributes) originals.set(element, (attributes = new Map()));
    if (!attributes.has(attribute)) attributes.set(attribute, element.getAttribute(attribute));
  }
  function attribute(element: Element | null, name: string, value: string) {
    if (!element || element.getAttribute(name) === value) return;
    remember(element, name);
    element.setAttribute(name, value);
  }
  function className(element: Element, name: string, enabled: boolean) {
    if (element.classList.contains(name) === enabled) return;
    remember(element, 'class');
    element.classList.toggle(name, enabled);
  }
  function text(element: Element | null, value: string) {
    if (!element || element.textContent === value) return;
    if (!originalText.has(element)) originalText.set(element, element.textContent);
    element.textContent = value;
  }
  function listen(
    target: EventTarget,
    type: string,
    handler: EventListener,
    options: AddEventListenerOptions = {},
  ) {
    target.addEventListener(type, handler, { ...options, signal: events.signal });
  }
  function later(callback: () => void, delay: number): number {
    const timer = win!.setTimeout(() => {
      timers.delete(timer);
      if (alive) callback();
    }, delay);
    timers.add(timer);
    return timer;
  }
  function cancelTimer(timer: number | null) {
    if (timer === null) return;
    win!.clearTimeout(timer);
    timers.delete(timer);
  }
  function requestTask(callback: () => void) {
    if (!alive) return;
    frameTasks.add(callback);
    if (frame !== null) return;
    frame = win!.requestAnimationFrame(() => {
      frame = null;
      if (!alive) return;
      const tasks = Array.from(frameTasks);
      frameTasks.clear();
      tasks.forEach(task => task());
    });
  }
  function globallyPaused() {
    return doc.hidden || reduced.matches || dialogOpen;
  }
  function inViewport(element: Element, minimum = 0): boolean {
    const bounds = element.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return false;
    let left = Math.max(0, bounds.left);
    let right = Math.min(win!.innerWidth, bounds.right);
    let top = Math.max(0, bounds.top);
    let bottom = Math.min(win!.innerHeight, bounds.bottom);
    // The fallback respects native horizontal scroll containers as well.
    for (let parent = element.parentElement; parent; parent = parent.parentElement) {
      const style = win!.getComputedStyle(parent);
      const rect = parent.getBoundingClientRect();
      if (/(auto|scroll|hidden|clip)/.test(style.overflowX)) {
        left = Math.max(left, rect.left);
        right = Math.min(right, rect.right);
      }
      if (/(auto|scroll|hidden|clip)/.test(style.overflowY)) {
        top = Math.max(top, rect.top);
        bottom = Math.min(bottom, rect.bottom);
      }
    }
    return right > left && bottom > top &&
      ((right - left) * (bottom - top)) / (bounds.width * bounds.height) >= minimum;
  }

  type ViewWatch = { callback: (visible: boolean) => void; minimum: number; last: boolean };
  const viewWatches = new Map<Element, ViewWatch[]>();
  const viewportObserver = typeof win.IntersectionObserver === 'function'
    ? new win.IntersectionObserver(entries => {
      if (!alive) return;
      entries.forEach(entry => {
        viewWatches.get(entry.target)?.forEach(watch => {
          const visible = entry.isIntersecting && entry.intersectionRatio > 0 &&
            entry.intersectionRatio >= watch.minimum;
          if (visible !== watch.last) {
            watch.last = visible;
            watch.callback(visible);
          }
        });
      });
    }, { threshold: [0, 0.01, 0.1, 0.25] })
    : null;
  if (viewportObserver) observers.push(viewportObserver);
  function watchViewport(element: Element | null, callback: (visible: boolean) => void, minimum = 0) {
    if (!element) {
      callback(false);
      return;
    }
    const watch: ViewWatch = { callback, minimum, last: inViewport(element, minimum) };
    const watches = viewWatches.get(element) || [];
    watches.push(watch);
    viewWatches.set(element, watches);
    viewportObserver?.observe(element);
    callback(watch.last);
  }
  function updateFallbackViews() {
    if (viewportObserver) return;
    viewWatches.forEach((watches, element) => watches.forEach(watch => {
      const visible = inViewport(element, watch.minimum);
      if (watch.last !== visible) {
        watch.last = visible;
        watch.callback(visible);
      }
    }));
  }

  className(root, 'nurses-v15', true);
  className(root, 'js', true);
  const reveals = all('.reveal');
  const revealObserver = viewportObserver
    ? new win.IntersectionObserver(entries => {
      if (!alive) return;
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        className(entry.target, 'in', true);
        revealObserver?.unobserve(entry.target);
      });
    }, { threshold: 0.01 })
    : null;
  if (revealObserver) observers.push(revealObserver);
  reveals.forEach(element => {
    if (reduced.matches || !revealObserver) className(element, 'in', true);
    else revealObserver.observe(element);
  });

  type Rail = { element: HTMLElement; mark: () => void; go: (index: number) => void; move: (direction: number) => void };
  const rails: Rail[] = [];
  function makeRail(element: HTMLElement | null, changed: (index: number) => void = () => {}): Rail | null {
    if (!element) return null;
    const cards = Array.from(element.children).filter((child): child is HTMLElement => child instanceof HTMLElement);
    if (!cards.length) return null;
    if (!element.hasAttribute('tabindex')) attribute(element, 'tabindex', '0');
    const max = () => Math.max(0, element.scrollWidth - element.clientWidth);
    const position = (card: HTMLElement) => card.getBoundingClientRect().left -
      element.getBoundingClientRect().left + element.scrollLeft - element.clientLeft;
    let current = -1;
    function mark() {
      let nearest = 0;
      cards.forEach((card, index) => {
        if (Math.abs(position(card) - element!.scrollLeft) <
            Math.abs(position(cards[nearest]) - element!.scrollLeft)) nearest = index;
      });
      cards.forEach((card, index) => className(card, 'is-current', index === nearest));
      if (current !== nearest) {
        current = nearest;
        changed(nearest);
      }
    }
    function scroll(left: number) {
      element!.scrollTo({ left: Math.max(0, Math.min(max(), left)), behavior: reduced.matches ? 'instant' : 'smooth' });
      requestTask(mark);
    }
    function go(index: number) {
      const wrapped = (index % cards.length + cards.length) % cards.length;
      scroll(position(cards[wrapped]));
    }
    function move(direction: number) {
      mark();
      if (max() < 2) return;
      if (direction > 0 && element!.scrollLeft >= max() - 5) scroll(0);
      else if (direction < 0 && element!.scrollLeft <= 2) scroll(max());
      else go(current + direction);
    }
    listen(element, 'scroll', () => {
      requestTask(mark);
      if (!viewportObserver) requestTask(updateFallbackViews);
    }, { passive: true });
    listen(element, 'keydown', event => {
      const key = event as KeyboardEvent;
      const target = key.target;
      if (key.altKey || key.ctrlKey || key.metaKey || key.shiftKey) return;
      if (target instanceof HTMLElement &&
          (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key.key)) return;
      key.preventDefault();
      if (key.key === 'Home') go(0);
      else if (key.key === 'End') go(cards.length - 1);
      else move(key.key === 'ArrowRight' ? 1 : -1);
    });
    const rail = { element, mark, go, move };
    rails.push(rail);
    mark();
    return rail;
  }

  let serviceCurrent = 0;
  const serviceSlides = all('.service-slide');
  const serviceButtons = all<HTMLButtonElement>('[data-service]');
  const motionGroups = all('.hero-visual, .service-slide, .response-benefits, .response-grid');
  const motionVisibility = new Map<Element, boolean>();
  function syncMotion() {
    className(root, 'motion-off', globallyPaused());
    className(root, 'video-open', dialogOpen);
    motionGroups.forEach(group => {
      const index = serviceSlides.indexOf(group);
      const inactive = index >= 0 && index !== serviceCurrent;
      className(group, 'motion-off', !motionVisibility.get(group) || inactive);
    });
    serviceSlides.forEach((slide, index) => {
      const active = index === serviceCurrent;
      className(slide, 'is-active', active);
      if (active && motionVisibility.get(slide) && !doc.hidden && !dialogOpen) {
        // Never remove this class on slide changes. Image entry is one-shot, not a loop.
        const art = slide.querySelector('.service-art');
        if (art) className(art, 'art-entered', true);
      }
    });
  }
  const service = makeRail(query('#service-track'), index => {
    serviceCurrent = index;
    serviceButtons.forEach((button, fallbackIndex) => {
      const buttonIndex = Number(button.dataset.service ?? fallbackIndex);
      attribute(button, 'aria-pressed', String(buttonIndex === index));
    });
    text(query('.service-count'), `${String(index + 1).padStart(2, '0')} / ${String(serviceSlides.length).padStart(2, '0')}`);
    syncMotion();
  });
  serviceButtons.forEach((button, index) => listen(button, 'click', () => {
    service?.go(Number(button.dataset.service ?? index));
  }));
  listen(query('.service-nav') || root, 'keydown', event => {
    const key = event as KeyboardEvent;
    const button = key.target instanceof Element ? key.target.closest<HTMLButtonElement>('[data-service]') : null;
    if (!button || !root.contains(button) || key.altKey || key.ctrlKey || key.metaKey || key.shiftKey) return;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key.key)) return;
    key.preventDefault();
    const index = serviceButtons.indexOf(button);
    const next = key.key === 'Home' ? 0 : key.key === 'End' ? serviceButtons.length - 1 :
      (index + (key.key === 'ArrowRight' ? 1 : -1) + serviceButtons.length) % serviceButtons.length;
    service?.go(Number(serviceButtons[next]?.dataset.service ?? next));
    serviceButtons[next]?.focus({ preventScroll: true });
  });
  all('[data-service-dir]').forEach(button => listen(button, 'click', () =>
    service?.go(serviceCurrent + Number(button.dataset.serviceDir))));

  const journey = makeRail(query('#journey-rail'));
  all('.rail-nav[data-for="journey-rail"] [data-dir]').forEach(button =>
    listen(button, 'click', () => journey?.move(Number(button.dataset.dir))));
  const offer = makeRail(query('.v13-rail'));
  const feedback = makeRail(query('.v13-feedback-rail'));
  all('[data-slide-dir]').forEach(button => listen(button, 'click', () => offer?.move(Number(button.dataset.slideDir))));
  all('[data-review-dir]').forEach(button => listen(button, 'click', () => feedback?.move(Number(button.dataset.reviewDir))));

  let journeyVisible = false;
  const speedColumns = all('.speed-column');
  function paintParallax() {
    if (!desktop.matches || globallyPaused() || !journeyVisible || !journey) {
      speedColumns.forEach(column => {
        if (column.style.getPropertyValue('--speed-y')) {
          remember(column, 'style');
          column.style.removeProperty('--speed-y');
        }
      });
      return;
    }
    const rect = journey.element.getBoundingClientRect();
    const progress = win!.innerHeight / 2 - rect.top - rect.height / 2;
    speedColumns.forEach(column => {
      const speed = Number(column.dataset.speed);
      const value = `${Math.max(-28, Math.min(28, progress * (Number.isFinite(speed) ? speed : 0)))}px`;
      if (column.style.getPropertyValue('--speed-y') !== value) {
        remember(column, 'style');
        column.style.setProperty('--speed-y', value);
      }
    });
  }

  if (offerPausePreference === undefined) offerPausePreference = reduced.matches;
  const autoToggle = query<HTMLButtonElement>('[data-auto-toggle]');
  const offerInteraction = query('.v13-deals') || offer?.element;
  let offerVisible = false;
  let offerHovered = false;
  let offerFocused = false;
  let offerSettling = false;
  const touches = new Set<number>();
  const nativeTouches = new Set<number>();
  let offerTimer: number | null = null;
  let offerIdleTimer: number | null = null;
  function canRotateOffers() {
    return !!offer && offerVisible && !offerPausePreference && !globallyPaused() &&
      !offerHovered && !offerFocused && !touches.size && !nativeTouches.size && !offerSettling &&
      offer.element.scrollWidth - offer.element.clientWidth >= 2;
  }
  function syncOfferTimer() {
    cancelTimer(offerTimer);
    offerTimer = null;
    const running = canRotateOffers();
    text(autoToggle, offerPausePreference ? 'Play' : 'Pause');
    attribute(autoToggle, 'aria-label', offerPausePreference ? 'Play offer slider' : 'Pause offer slider');
    attribute(autoToggle, 'data-auto-running', String(running));
    attribute(autoToggle, 'aria-description',
      'Automatic rotation runs only while visible, with no interaction, and without reduced motion.');
    if (running) offerTimer = later(() => {
      offerTimer = null;
      if (canRotateOffers()) offer?.move(1);
      syncOfferTimer();
    }, 3800);
  }
  function settleOfferTouch() {
    cancelTimer(offerIdleTimer);
    offerIdleTimer = null;
    if (!offerVisible || doc.hidden || dialogOpen) {
      offerSettling = false;
      syncOfferTimer();
      return;
    }
    offerSettling = true;
    syncOfferTimer();
    offerIdleTimer = later(() => {
      offerIdleTimer = null;
      offerSettling = false;
      syncOfferTimer();
    }, 180);
  }
  if (autoToggle) listen(autoToggle, 'click', () => {
    offerPausePreference = !offerPausePreference;
    syncOfferTimer();
  });
  if (offerInteraction) {
    listen(offerInteraction, 'pointerenter', event => {
      if ((event as PointerEvent).pointerType === 'touch') return;
      offerHovered = true;
      syncOfferTimer();
    });
    listen(offerInteraction, 'pointerleave', event => {
      if ((event as PointerEvent).pointerType === 'touch') return;
      offerHovered = false;
      syncOfferTimer();
    });
    listen(offerInteraction, 'focusin', () => {
      offerFocused = true;
      syncOfferTimer();
    });
    listen(offerInteraction, 'focusout', () => requestTask(() => {
      offerFocused = offerInteraction.contains(doc.activeElement);
      syncOfferTimer();
    }));
    listen(offerInteraction, 'pointerdown', event => {
      const pointer = event as PointerEvent;
      if (pointer.pointerType !== 'touch' && pointer.pointerType !== 'pen') return;
      touches.add(pointer.pointerId);
      cancelTimer(offerIdleTimer);
      offerIdleTimer = null;
      syncOfferTimer();
    }, { passive: true });
    // A native pan cancels PointerEvents before the finger leaves the screen.
    // TouchEvents keep the interaction gate closed until the actual release.
    listen(offerInteraction, 'touchstart', event => {
      const touch = event as TouchEvent;
      for (const contact of Array.from(touch.changedTouches)) nativeTouches.add(contact.identifier);
      cancelTimer(offerIdleTimer);
      offerIdleTimer = null;
      syncOfferTimer();
    }, { passive: true });
    const releaseNativeTouch: EventListener = event => {
      const touch = event as TouchEvent;
      let released = false;
      for (const contact of Array.from(touch.changedTouches)) {
        released = nativeTouches.delete(contact.identifier) || released;
      }
      if (released && !nativeTouches.size && !touches.size) settleOfferTouch();
    };
    listen(doc, 'touchend', releaseNativeTouch, { passive: true });
    listen(doc, 'touchcancel', releaseNativeTouch, { passive: true });
    const releaseTouch: EventListener = event => {
      if (touches.delete((event as PointerEvent).pointerId) && !touches.size && !nativeTouches.size) settleOfferTouch();
    };
    listen(doc, 'pointerup', releaseTouch, { passive: true });
    listen(doc, 'pointercancel', releaseTouch, { passive: true });
    if (offer) listen(offer.element, 'scroll', () => {
      if (offerSettling && !touches.size && !nativeTouches.size) settleOfferTouch();
    }, { passive: true });
    offerFocused = offerInteraction.contains(doc.activeElement);
    offerHovered = win.matchMedia('(hover: hover)').matches && offerInteraction.matches(':hover');
  }

  const states = [
    ['01 / CHECK IN', 'Missed home visit check-in', 'Are you safe?'],
    ['02 / NOTIFY', 'No response. Panic Alarm', 'Your contacts and monitoring can be alerted.'],
    ['03 / RESPOND', 'Monitoring review', 'A professional can help coordinate emergency assistance.'],
  ];
  const responseSteps = all('.response-step');
  const demoIcon = query('#demo-icon');
  const initialIcon = demoIcon ? Array.from(demoIcon.childNodes) : [];
  if (demoIcon) disposers.push(() => demoIcon.replaceChildren(...initialIcon));
  let responseIndex = 0;
  let responseVisible = false;
  let responseTimer: number | null = null;
  function renderResponse(index: number) {
    responseIndex = index;
    text(query('#demo-kicker'), states[index][0]);
    text(query('#demo-title'), states[index][1]);
    text(query('#demo-text'), states[index][2]);
    const icon = responseSteps[index]?.querySelector('svg');
    if (demoIcon && icon) demoIcon.replaceChildren(icon.cloneNode(true));
    const progress = query('#demo-progress');
    if (progress) {
      remember(progress, 'style');
      progress.style.width = `${(index + 1) / states.length * 100}%`;
    }
    responseSteps.forEach((step, stepIndex) => {
      className(step, 'active', index === stepIndex);
      className(step, 'complete', stepIndex < index);
      if (index === stepIndex) attribute(step, 'aria-current', 'step');
      else if (step.hasAttribute('aria-current')) {
        remember(step, 'aria-current');
        step.removeAttribute('aria-current');
      }
    });
  }
  function syncResponseTimer() {
    cancelTimer(responseTimer);
    responseTimer = null;
    if (reduced.matches) {
      renderResponse(2);
      return;
    }
    if (responseVisible && !globallyPaused()) responseTimer = later(() => {
      responseTimer = null;
      renderResponse((responseIndex + 1) % states.length);
      syncResponseTimer();
    }, 1900);
  }
  // All three source step descriptions remain present and readable at every state.
  renderResponse(reduced.matches ? 2 : 0);

  function analytics(event: Record<string, unknown>) {
    const layer = (win as Window & { dataLayer?: unknown }).dataLayer;
    if (Array.isArray(layer)) layer.push({ ...event, landing_page: 'nurses_power_up_v15' });
  }
  const toast = query('.copy-toast');
  attribute(toast, 'aria-live', 'polite');
  attribute(toast, 'role', 'status');
  attribute(toast, 'aria-atomic', 'true');
  let toastTimer: number | null = null;
  let copying = false;
  const copyFallbacks = new Map<Element, HTMLElement>();
  function showToast(message: string) {
    cancelTimer(toastTimer);
    text(toast, message);
    toastTimer = later(() => {
      toastTimer = null;
      text(toast, '');
    }, 2500);
  }
  function legacyCopy(): boolean {
    const focused = doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
    const selection = doc.getSelection();
    const ranges: Range[] = [];
    if (selection) for (let index = 0; index < selection.rangeCount; index++) ranges.push(selection.getRangeAt(index).cloneRange());
    const textarea = doc.createElement('textarea');
    textarea.value = INVITATION_CODE;
    textarea.readOnly = true;
    textarea.tabIndex = -1;
    textarea.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;pointer-events:none;';
    root.append(textarea);
    let succeeded = false;
    try {
      textarea.focus({ preventScroll: true });
      textarea.select();
      textarea.setSelectionRange(0, textarea.value.length);
      succeeded = typeof doc.execCommand === 'function' && doc.execCommand('copy') === true;
    } catch {
      succeeded = false;
    } finally {
      textarea.remove();
      if (focused?.isConnected) focused.focus({ preventScroll: true });
      if (selection) {
        try {
          selection.removeAllRanges();
          ranges.forEach(range => selection.addRange(range));
        } catch { /* A selection may have changed while copying. */ }
      }
    }
    return succeeded;
  }
  async function copyCode(button: HTMLElement) {
    if (copying || !alive) return;
    copying = true;
    let succeeded = false;
    try {
      if (typeof win!.navigator.clipboard?.writeText === 'function') {
        await win!.navigator.clipboard.writeText(INVITATION_CODE);
        succeeded = true;
      }
    } catch { /* Permission failures fall through to the native fallback. */ }
    if (!alive) return;
    if (!succeeded) succeeded = legacyCopy();
    copying = false;
    if (succeeded) {
      copyFallbacks.forEach(fallback => fallback.remove());
      copyFallbacks.clear();
      showToast('Invitation code copied');
    } else {
      if (!copyFallbacks.has(button)) {
        const fallback = doc.createElement('span');
        fallback.className = 'copy-code-fallback';
        fallback.append('Copy manually: ');
        const code = doc.createElement('code');
        code.textContent = INVITATION_CODE;
        code.tabIndex = 0;
        code.style.userSelect = 'all';
        code.style.webkitUserSelect = 'all';
        code.setAttribute('aria-label', 'Invitation code. Select and copy manually.');
        fallback.append(code);
        button.after(fallback);
        copyFallbacks.set(button, fallback);
      }
      showToast('Could not copy automatically. Select invitation code 5A4W8GB8 to copy manually.');
    }
    analytics({ event: 'mysentry_invite_copy', copy_success: succeeded });
  }
  all('[data-copy-code]').forEach(button => listen(button, 'click', () => { void copyCode(button); }));
  listen(root, 'click', event => {
    const anchor = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-offer], [data-store]') : null;
    if (!anchor || !root.contains(anchor)) return;
    analytics({
      event: anchor.hasAttribute('data-offer') ? 'mysentry_partner_offer_click' : 'mysentry_store_click',
      store: anchor.dataset.store || undefined,
    });
  });

  all<HTMLImageElement>('img[data-thumbnail], img[data-fallback]').forEach(image => {
    let failed = false;
    const fail = () => {
      if (!alive || failed) return;
      failed = true;
      attribute(image, 'hidden', '');
      remember(image, 'style');
      image.style.display = 'none';
      const poster = image.closest('.v13-poster');
      if (poster && root.contains(poster)) {
        className(poster, 'thumbnail-unavailable', true);
        const fallback = doc.createElement('span');
        fallback.className = 'v13-thumbnail-fallback';
        fallback.textContent = 'Video thumbnail unavailable';
        fallback.setAttribute('aria-hidden', 'true');
        poster.append(fallback);
        disposers.push(() => fallback.remove());
      }
    };
    listen(image, 'error', fail, { once: true });
    if (image.complete && !image.naturalWidth) fail();
  });

  const dialog = query<HTMLDialogElement>('#v13-video-dialog');
  const videoFrame = query('#v13-video-frame');
  const videoLink = query<HTMLAnchorElement>('#v13-video-link');
  const closeVideo = query<HTMLButtonElement>('#v13-video-close');
  let videoInvoker: HTMLAnchorElement | null = null;
  let videoIframe: HTMLIFrameElement | null = null;
  function removeVideo() {
    if (!videoIframe) return;
    videoIframe.src = 'about:blank';
    videoIframe.remove();
    videoIframe = null;
  }
  function finishVideo() {
    removeVideo();
    dialogOpen = false;
    const invoker = videoInvoker;
    videoInvoker = null;
    syncGates();
    if (invoker?.isConnected) invoker.focus({ preventScroll: true });
  }
  function closeDialog() {
    if (!dialog || !dialogOpen) return;
    dialog.close();
    // Closing is also synchronous for sticky and timer gates.
    finishVideo();
  }
  all<HTMLAnchorElement>('[data-video]').forEach(anchor => listen(anchor, 'click', event => {
    const id = anchor.dataset.video || '';
    // No preloads, synthetic opens, or automatic audio playback.
    if (!event.isTrusted || !VIDEO_IDS.has(id) || !dialog || !videoFrame ||
        typeof dialog.showModal !== 'function') return;
    if (win.navigator.userActivation && !win.navigator.userActivation.isActive) return;
    try {
      dialog.showModal();
    } catch {
      return; // The source YouTube link still works when a dialog is unavailable.
    }
    event.preventDefault();
    removeVideo();
    videoInvoker = anchor;
    dialogOpen = true;
    attribute(videoLink, 'href', `https://www.youtube.com/shorts/${id}`);
    attribute(videoLink, 'target', '_blank');
    attribute(videoLink, 'rel', 'noopener noreferrer');
    const iframe = doc.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0`;
    iframe.title = anchor.getAttribute('aria-label') || 'Nursing video';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    videoIframe = iframe;
    videoFrame.append(iframe);
    syncGates();
    closeVideo?.focus({ preventScroll: true });
  }));
  if (closeVideo) listen(closeVideo, 'click', closeDialog);
  if (dialog) {
    listen(dialog, 'cancel', event => {
      if (!dialogOpen) return;
      event.preventDefault();
      closeDialog();
    });
    listen(dialog, 'close', () => {
      // A queued close event must not tear down a newly reopened dialog.
      if (!dialog.open && dialogOpen) finishVideo();
    });
    listen(dialog, 'click', event => {
      if (event.target !== dialog) return;
      const click = event as MouseEvent;
      const bounds = dialog.getBoundingClientRect();
      if (click.clientX < bounds.left || click.clientX > bounds.right ||
          click.clientY < bounds.top || click.clientY > bounds.bottom) closeDialog();
    });
  }

  const sticky = query('.sticky-cta');
  const hero = query('#hero');
  const finalCta = query('#download');
  const consentCandidates = new Set<Element>();
  // Consent discovery is the only read-only inspection outside this root.
  // Never mutate an application banner, the shared chat, or document classes.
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
  function isConsent(element: Element) {
    if (root.contains(element)) return false;
    if (element.matches(consentSelector)) return true;
    const tokens = `${element.id} ${element.getAttribute('class') || ''}`;
    return /(?:cookie|consent)[-_]?(?:banner|dialog|modal|popup|overlay|notice)(?:\b|[-_])/i.test(tokens);
  }
  const resizeObserver = typeof win.ResizeObserver === 'function'
    ? new win.ResizeObserver(() => requestTask(updateGeometry)) : null;
  if (resizeObserver) {
    observers.push(resizeObserver);
    [root, hero, finalCta, ...rails.map(rail => rail.element)].forEach(element => {
      if (element) resizeObserver.observe(element);
    });
  }
  function discoverConsent(node: Node) {
    if (!(node instanceof Element) || root.contains(node)) return;
    function inspect(element: Element) {
      if (!isConsent(element)) return;
      consentCandidates.add(element);
      resizeObserver?.observe(element);
    }
    inspect(node);
    const walker = doc.createTreeWalker(node, NodeFilter.SHOW_ELEMENT, {
      acceptNode: element => root.contains(element) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
    });
    while (walker.nextNode()) inspect(walker.currentNode as Element);
  }
  function visibleConsent() {
    let visible = false;
    consentCandidates.forEach(element => {
      if (!element.isConnected) {
        consentCandidates.delete(element);
        resizeObserver?.unobserve(element);
        return;
      }
      if (!isConsent(element)) return;
      const bounds = element.getBoundingClientRect();
      if (!bounds.width || !bounds.height || bounds.bottom <= 0 || bounds.top >= win!.innerHeight ||
          bounds.right <= 0 || bounds.left >= win!.innerWidth) return;
      for (let ancestor: Element | null = element; ancestor; ancestor = ancestor.parentElement) {
        const style = win!.getComputedStyle(ancestor);
        if (ancestor.hasAttribute('hidden') || ancestor.getAttribute('aria-hidden') === 'true' ||
            style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return;
      }
      visible = true;
    });
    return visible;
  }
  function inputFocused() {
    const active = doc.activeElement;
    return active instanceof HTMLElement &&
      (active.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
  }
  function updateSticky() {
    if (!sticky) return;
    const heroPassed = !!hero && hero.getBoundingClientRect().bottom <= 0;
    const finalVisible = !!finalCta && inViewport(finalCta);
    const hidden = !mobile.matches || !heroPassed || finalVisible || doc.hidden ||
      dialogOpen || !!dialog?.open || inputFocused() || visibleConsent();
    remember(sticky, 'hidden');
    sticky.hidden = hidden;
  }
  if (doc.body) {
    discoverConsent(doc.body);
    const consentObserver = new win.MutationObserver(records => {
      if (!alive) return;
      let changed = false;
      records.forEach(record => {
        if (root.contains(record.target)) return;
        if (record.type === 'attributes') {
          if (record.target instanceof Element &&
              (isConsent(record.target) || consentCandidates.has(record.target))) discoverConsent(record.target);
        } else record.addedNodes.forEach(node => discoverConsent(node));
        changed = true;
      });
      if (changed) requestTask(updateSticky);
    });
    consentObserver.observe(doc.body, {
      subtree: true, childList: true, attributes: true,
      attributeFilter: ['class', 'style', 'hidden', 'aria-hidden', 'open', 'id'],
    });
    observers.push(consentObserver);
    const consentTransition: EventListener = event => {
      if (!(event.target instanceof Element) || root.contains(event.target)) return;
      for (let element: Element | null = event.target; element; element = element.parentElement) {
        if (isConsent(element)) {
          requestTask(updateSticky);
          break;
        }
      }
    };
    listen(doc.body, 'transitionend', consentTransition, { passive: true });
    listen(doc.body, 'animationend', consentTransition, { passive: true });
  }

  function updateGeometry() {
    updateFallbackViews();
    rails.forEach(rail => rail.mark());
    paintParallax();
    updateSticky();
    syncOfferTimer();
  }
  function syncGates() {
    syncMotion();
    if (globallyPaused()) {
      cancelTimer(offerIdleTimer);
      offerIdleTimer = null;
      offerSettling = false;
    }
    syncOfferTimer();
    syncResponseTimer();
    paintParallax();
    updateSticky();
  }
  motionGroups.forEach(group => watchViewport(group, visible => {
    motionVisibility.set(group, visible);
    syncMotion();
  }));
  watchViewport(journey?.element || null, visible => {
    journeyVisible = visible;
    requestTask(paintParallax);
  });
  watchViewport(offer?.element || null, visible => {
    offerVisible = visible;
    if (!visible) {
      cancelTimer(offerIdleTimer);
      offerIdleTimer = null;
      offerSettling = false;
    }
    syncOfferTimer();
  });
  watchViewport(query('.response-grid'), visible => {
    responseVisible = visible;
    syncResponseTimer();
  }, 0.1);
  // IO also refreshes sticky state when layout changes without a window scroll.
  watchViewport(hero, () => requestTask(updateSticky));
  watchViewport(finalCta, () => requestTask(updateSticky));

  listen(win, 'scroll', () => {
    if (!viewportObserver) requestTask(updateFallbackViews);
    if (journeyVisible) requestTask(paintParallax);
    requestTask(updateSticky);
  }, { passive: true });
  listen(win, 'resize', () => requestTask(updateGeometry), { passive: true });
  listen(doc, 'visibilitychange', () => {
    if (doc.hidden) {
      touches.clear();
      nativeTouches.clear();
      offerHovered = false;
    } else if (offerInteraction) {
      offerFocused = offerInteraction.contains(doc.activeElement);
      offerHovered = win.matchMedia('(hover: hover)').matches && offerInteraction.matches(':hover');
    }
    syncGates();
    if (!doc.hidden) requestTask(updateGeometry);
  });
  listen(win, 'blur', () => {
    touches.clear();
    nativeTouches.clear();
    offerHovered = false;
    settleOfferTouch();
  });
  listen(doc, 'focusin', updateSticky);
  listen(doc, 'focusout', () => requestTask(updateSticky));
  listen(reduced, 'change', () => {
    if (reduced.matches) reveals.forEach(element => {
      className(element, 'in', true);
      revealObserver?.unobserve(element);
    });
    syncGates();
  });
  listen(desktop, 'change', () => requestTask(updateGeometry));
  listen(mobile, 'change', updateSticky);
  if (win.visualViewport) {
    listen(win.visualViewport, 'resize', () => requestTask(updateGeometry), { passive: true });
    listen(win.visualViewport, 'scroll', () => requestTask(updateSticky), { passive: true });
  }
  syncGates();

  return () => {
    if (!alive) return;
    alive = false;
    events.abort();
    observers.forEach(observer => observer.disconnect());
    timers.forEach(timer => win.clearTimeout(timer));
    timers.clear();
    if (frame !== null) win.cancelAnimationFrame(frame);
    frame = null;
    frameTasks.clear();
    removeVideo();
    if (dialogOpen && dialog?.open) dialog.close();
    dialogOpen = false;
    if (videoInvoker?.isConnected && dialog?.contains(doc.activeElement)) videoInvoker.focus({ preventScroll: true });
    videoInvoker = null;
    touches.clear();
    nativeTouches.clear();
    copyFallbacks.forEach(fallback => fallback.remove());
    copyFallbacks.clear();
    disposers.forEach(dispose => dispose());
    originalText.forEach((value, element) => { element.textContent = value; });
    originals.forEach((attributes, element) => attributes.forEach((value, name) => {
      if (value === null) element.removeAttribute(name);
      else element.setAttribute(name, value);
    }));
    viewWatches.clear();
    consentCandidates.clear();
  };
}
