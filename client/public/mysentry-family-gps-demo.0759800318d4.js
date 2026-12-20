/* Website-only Family GPS explanation. No real location, account, alert or API access. */
(() => {
  'use strict';
  const demo = document.querySelector('[data-home-gps-demo]');
  if (!demo || demo.dataset.gpsReady) return;
  demo.dataset.gpsReady = 'true';
  let place = 'Home', enabled = true, inside = false, event = 'initial';
  const stage = demo.querySelector('.gps-demo-stage');
  const zones = [...demo.querySelectorAll('.gps-demo-places button')];
  const controls = [...demo.querySelectorAll('.gps-demo-controls button')];
  const title = demo.querySelector('.gps-demo-notification strong');
  const text = demo.querySelector('.gps-demo-notification p');
  const report = demo.querySelector('.gps-demo-report span');
  const render = () => {
    stage.classList.toggle('is-inside', inside);
    stage.classList.toggle('is-off', !enabled);
    demo.querySelector('.gps-demo-place-icon strong').textContent = place;
    demo.querySelector('.gps-demo-status').textContent = enabled ? 'Active zone · Arrival & Departure' : 'Zone off';
    report.firstChild.textContent = 'Example last report: ' + (inside ? 'inside ' : 'outside ') + place;
    zones.forEach(button => button.setAttribute('aria-pressed', String(button.textContent.trim() === place)));
    controls[0].disabled = inside;
    controls[1].disabled = !inside;
    controls[2].textContent = enabled ? 'Turn zone off' : 'Turn zone on';
    controls[2].setAttribute('aria-pressed', String(!enabled));
    title.textContent = event === 'arrival' ? 'Arrival at ' + place : event === 'departure' ? 'Departure from ' + place : event === 'off' ? 'Zone off. No new alert.' : 'Set the place. Choose the people.';
    text.textContent = event === 'arrival' || event === 'departure' ? 'Example of a recognized crossing after activation. An app notification follows a successful check and delivery.' : event === 'off' ? 'Moving across a disabled zone does not create a new crossing alert.' : 'This example starts with no crossing alert. The first reported position is not an arrival event.';
  };
  zones.forEach(button => button.addEventListener('click', () => { place = button.textContent.trim(); inside = false; event = 'initial'; render(); }));
  controls[0].addEventListener('click', () => { inside = true; event = enabled ? 'arrival' : 'off'; render(); });
  controls[1].addEventListener('click', () => { inside = false; event = enabled ? 'departure' : 'off'; render(); });
  controls[2].addEventListener('click', () => { enabled = !enabled; event = enabled ? 'initial' : 'off'; render(); });
  render();
})();
