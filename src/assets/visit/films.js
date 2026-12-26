const timestamps = (t) => '00:' + num(Math.floor(t));
function player(short) {
  const names = short
    ? ['Enter a headline', 'Catch the failure', 'Inspect mobile', 'Edit the text', 'Verify both sizes']
    : [
        'Open VSCodium',
        'Edit the API',
        'Connect React',
        'Start the stack',
        'Open Chromium',
        'Create two tasks',
        'Verify the database',
      ];
  const steps = short ? bakeryFilm : RECORDING.steps;
  const next = short
    ? btn('#/tour/website', 'Try this edit', 'hot small')
    : external('presentations/todo-fastapi-postgres-react/', 'Full presentation', 'textlink');
  return `<div class="filmnav">
 <a href="#/tour/record" class="${short ? '' : 'chosen'}">${icon('clapperboard', 17)} Full-stack app <span>00:40</span></a>
 <a href="#/tour/record/starter" class="${short ? 'chosen' : ''}">${icon('panels-top-left', 17)} Web starter <span>00:17</span></a></div>
 <div class="theater"><div><div class="video"><video controls playsinline preload="metadata" poster="${short ? 'content-assets/main/website-content/starter.png' : media + 'step-048.png'}" src="${short ? 'content-assets/main/website-content/starter.webm' : media + RECORDING.video.file}" aria-label="${short ? 'Starter layout check in Chromium' : 'Full-stack task app recorded in DevCapsule'}"><track label="English" kind="captions" srclang="en" src="${short ? 'content-assets/main/website-content/starter.vtt' : 'presentations/todo-fastapi-postgres-react/captions.vtt'}" default></video><button class="playcover" aria-label="Play recording">${icon('play', 30)}</button></div><div class="notes"><b></b><p></p></div></div>
 <div class="cues"><div class="mono">${short ? 'Playwright · Passed · 2 sizes' : 'Passed · 56 steps · 00:40'}</div>${steps.map((s, i) => `<button data-cue="${i}"><span>${timestamps(s.start)}</span>${names[i]}${icon('play', 14)}</button>`).join('')}${next}</div></div>`;
}
function initPlayer(short) {
  const steps = short ? bakeryFilm : RECORDING.steps;
  let video = q('video'),
    cover = q('.playcover'),
    active = -1;
  function mark(i) {
    if (active === i) return;
    active = i;
    let s = steps[i];
    all('[data-cue]').forEach((el, k) => el.setAttribute('aria-pressed', i === k));
    q('.notes b').textContent = s.title.replaceAll('`', '');
    q('.notes p').textContent = s.expected.replaceAll('`', '');
  }
  const play = () =>
    video.play().catch(() => {
      if (video.isConnected) toast('Use the native video controls or open the full presentation.');
    });
  cover.onclick = play;
  video.onplay = () => (cover.hidden = true);
  video.onended = () => (cover.hidden = false);
  video.ontimeupdate = () => mark(steps.reduce((n, s, k) => (s.start <= video.currentTime ? k : n), 0));
  all('[data-cue]').forEach(
    (el, i) =>
      (el.onclick = () => {
        video.currentTime = steps[i].start;
        mark(i);
        play();
      }),
  );
  mark(0);
  stop.push(() => video.pause());
}
