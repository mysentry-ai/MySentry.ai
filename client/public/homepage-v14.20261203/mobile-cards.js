/* Phone carousels with one slider. Original cards and desktop stay authoritative. */
(() => {
  const mobile = matchMedia('(max-width:760px), (min-width:761px) and (max-width:980px) and (max-height:500px) and (hover:none) and (pointer:coarse)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const groups = [
    { selector:'#problem .scenarios', name:'Everyday safety situations' },
    { selector:'#features .peace-coverflow-stage', name:'MySentry safety features' },
    { selector:'#pricing .plans', name:'MySentry plans' }
  ];
  let mounted = [];
  const manualStops = new Map();

  function mount({ selector, name }, groupIndex) {
    const rail = document.querySelector(selector);
    if (!rail) return null;
    const slides = [...rail.children];
    const saved = [];
    function attr(element, key, value) {
      const before = element.getAttribute(key);
      saved.push(() => before === null ? element.removeAttribute(key) : element.setAttribute(key, before));
      element.setAttribute(key, value);
    }
    attr(rail, 'id', rail.id || `mobile-card-rail-${groupIndex + 1}`);
    attr(rail, 'role', 'region');
    attr(rail, 'aria-roledescription', 'carousel');
    attr(rail, 'aria-label', `${name}. Swipe or use the slider to browse. Interact to stop rotation.`);
    attr(rail, 'tabindex', '0');
    rail.classList.add('mobile-card-rail');
    slides.forEach((slide, i) => {
      attr(slide, 'role', 'group');
      attr(slide, 'aria-roledescription', 'slide');
      attr(slide, 'aria-label', `${i + 1} of ${slides.length}`);
    });

    const controls = document.createElement('div');
    controls.className = 'mobile-card-controls';
    controls.setAttribute('role', 'group');
    controls.setAttribute('aria-label', `${name} controls`);
    const scroller = document.createElement('input');
    scroller.type = 'range';
    scroller.className = 'mobile-card-scroller';
    scroller.min = '1';
    scroller.max = String(slides.length);
    scroller.step = '1';
    scroller.value = '1';
    scroller.setAttribute('aria-label', `${name}: choose a card`);
    scroller.setAttribute('aria-controls', rail.id);
    const count = document.createElement('p');
    count.className = 'mobile-card-count';
    count.setAttribute('role', 'status');
    count.setAttribute('aria-atomic', 'true');
    const rotation = document.createElement('button');
    rotation.type = 'button';
    rotation.className = 'mobile-card-rotation';
    rotation.setAttribute('aria-controls', rail.id);
    controls.append(scroller, count, rotation);
    rail.after(controls);

    let index = -1;
    let frame = 0;
    let timer = null;
    let stopped = manualStops.get(selector) || false;
    let visible = false;
    const offset = i => slides[i].offsetLeft - slides[0].offsetLeft;
    function go(i, instant = false) {
      const target = Math.max(0, Math.min(slides.length - 1, i));
      rail.scrollTo({ left:offset(target), behavior:instant || reduced.matches ? 'instant' : 'smooth' });
    }
    function stopTimer() {
      if (timer !== null) clearInterval(timer);
      timer = null;
    }
    function syncRotation() {
      stopTimer();
      const paused = stopped || reduced.matches;
      rail.dataset.rotation = paused ? 'paused' : 'auto';
      count.setAttribute('aria-live', paused ? 'polite' : 'off');
      rotation.textContent = reduced.matches ? 'Paused' : stopped ? 'Resume' : 'Pause';
      rotation.disabled = reduced.matches;
      rotation.setAttribute('aria-label', `${paused ? 'Resume' : 'Pause'} ${name.toLowerCase()} automatic rotation`);
      rotation.setAttribute('aria-pressed', String(paused));
      if (!paused && visible && !document.hidden) {
        timer = setInterval(() => go((index + 1) % slides.length), 3500);
      }
    }
    function stop() {
      stopped = true;
      manualStops.set(selector, true);
      syncRotation();
    }
    function update() {
      frame = 0;
      const distances = slides.map((slide, i) => Math.abs(offset(i) - rail.scrollLeft));
      const current = distances.indexOf(Math.min(...distances));
      if (current === index) return;
      index = current;
      rail.dataset.mobileActive = String(index + 1);
      count.textContent = `${index + 1} / ${slides.length}`;
      scroller.value = String(index + 1);
      scroller.style.setProperty('--position', `${index / Math.max(1, slides.length - 1) * 100}%`);
      const title = slides[index].querySelector('h3')?.textContent.trim() || `Card ${index + 1}`;
      scroller.setAttribute('aria-valuetext', `${index + 1} of ${slides.length}: ${title}`);
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function onInput() {
      stop();
      go(Number(scroller.value) - 1, true);
    }
    function onKey(event) {
      if (event.target.matches('input,textarea,select') || event.altKey || event.ctrlKey || event.metaKey) return;
      const destinations = { ArrowLeft:index - 1, ArrowRight:index + 1, Home:0, End:slides.length - 1 };
      if (!(event.key in destinations)) return;
      event.preventDefault();
      stop();
      go(destinations[event.key], true);
    }
    function onFocus(event) {
      stop();
      const i = slides.findIndex(slide => slide.contains(event.target));
      if (i >= 0) go(i, true);
    }
    function onHash() {
      let id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
      const target = document.getElementById(id);
      const i = target ? slides.findIndex(slide => slide.contains(target)) : -1;
      if (i >= 0) { stop(); go(i, true); }
    }
    function toggleRotation() {
      stopped = !stopped;
      manualStops.set(selector, stopped);
      syncRotation();
    }
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting && entries[0].intersectionRatio >= .35;
      syncRotation();
    }, { threshold:[0, .35] });
    observer.observe(rail);
    rail.addEventListener('scroll', onScroll, { passive:true });
    rail.addEventListener('keydown', onKey);
    rail.addEventListener('focusin', onFocus);
    rail.addEventListener('pointerdown', stop, { passive:true });
    rail.addEventListener('click', stop);
    rail.addEventListener('touchstart', stop, { passive:true });
    rail.addEventListener('wheel', stop, { passive:true });
    scroller.addEventListener('input', onInput);
    scroller.addEventListener('pointerdown', stop, { passive:true });
    scroller.addEventListener('focus', stop);
    rotation.addEventListener('click', toggleRotation);
    document.addEventListener('visibilitychange', syncRotation);
    reduced.addEventListener('change', syncRotation);
    addEventListener('hashchange', onHash);
    update();
    syncRotation();
    onHash();
    return {
      resize() { go(index, true); update(); },
      destroy() {
        stopTimer();
        observer.disconnect();
        if (frame) cancelAnimationFrame(frame);
        rail.removeEventListener('scroll', onScroll);
        rail.removeEventListener('keydown', onKey);
        rail.removeEventListener('focusin', onFocus);
        for (const type of ['pointerdown', 'click', 'touchstart', 'wheel']) rail.removeEventListener(type, stop);
        scroller.removeEventListener('input', onInput);
        scroller.removeEventListener('pointerdown', stop);
        scroller.removeEventListener('focus', stop);
        rotation.removeEventListener('click', toggleRotation);
        document.removeEventListener('visibilitychange', syncRotation);
        reduced.removeEventListener('change', syncRotation);
        removeEventListener('hashchange', onHash);
        controls.remove();
        rail.classList.remove('mobile-card-rail');
        delete rail.dataset.mobileActive;
        delete rail.dataset.rotation;
        saved.reverse().forEach(restore => restore());
        rail.scrollLeft = 0;
      }
    };
  }

  function sync() {
    if (mobile.matches && !mounted.length) mounted = groups.map(mount).filter(Boolean);
    else if (!mobile.matches && mounted.length) {
      mounted.forEach(group => group.destroy());
      mounted = [];
    }
  }
  mobile.addEventListener('change', sync);
  addEventListener('resize', () => { sync(); mounted.forEach(group => group.resize()); }, { passive:true });
  sync();
})();
