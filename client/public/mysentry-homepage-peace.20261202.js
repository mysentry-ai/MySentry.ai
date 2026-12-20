/* Existing homepage choreography owns the visual state. These controls only choose a scroll position. */
(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function go(section, index, count, keyboard) {
    if (!section) return;
    const gap = Math.max(1, section.offsetHeight - innerHeight);
    const top = section.getBoundingClientRect().top + scrollY + gap * ((index + .5) / count);
    scrollTo({ top, behavior: keyboard || reduced.matches ? 'instant' : 'smooth' });
  }
  function keys(buttons, section, count) {
    buttons.forEach((button, index) => button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = (index + 1) % count;
      if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = (index + count - 1) % count;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = count - 1;
      if (event.key === 'Enter' || event.key === ' ') next = index;
      if (next === undefined) return;
      event.preventDefault();
      buttons[next].focus({ preventScroll: true });
      go(section, next, count, true);
    }));
  }
  const people = document.getElementById('people');
  const audienceButtons = [...document.querySelectorAll('[data-go-aud]')];
  keys(audienceButtons, people, audienceButtons.length);
  const story = document.getElementById('how');
  const storyButtons = [...document.querySelectorAll('[data-go-scene]')];
  storyButtons.forEach((button, index) => button.addEventListener('click', event => go(story, index, storyButtons.length, event.detail === 0)));
  keys(storyButtons, story, storyButtons.length);
  document.querySelectorAll('[data-app-scene]').forEach(link => link.addEventListener('click', event => {
    event.preventDefault();
    go(story, Number(link.dataset.appScene), storyButtons.length, event.detail === 0);
  }));
})();
