function lab() {
  return `<section class="workshop"><div class="story">${over('Web starter · Live in your browser')}<h1>Make it your own.</h1><p>${guideText.lab1}</p></div>
 <div class="labgrid">
 <form class="bench"><label for="heading">Your new headline</label><input id="heading" type="text" value="Fresh bread. Every day." maxlength="72" autocomplete="off">
 <div class="actions"><button type="submit" class="btn hot small">Apply & check ${icon('play', 14)}</button><button type="reset">Reset</button></div>
 <div class="validation" aria-live="polite"></div><p>${guideText.lab2}</p>
 <a href="#/start/web" class="textlink">Build it on your computer ${icon('arrow-right')}</a></form>
 <div class="labphoto">
 <div class="labtop"><span class="mono">site/index.html</span><div class="switches"><button data-width="1440" aria-pressed="true">${icon('monitor', 15)} Desktop</button><button data-width="390" aria-pressed="false">${icon('laptop', 15)} Mobile</button></div></div>
 <div class="canvas">${[1440, 390].map((w, k) => `<iframe sandbox="allow-same-origin" title="Starter preview at ${w} pixels" width="${w}" height="${k ? 844 : 920}" tabindex="-1" aria-hidden="true"></iframe>`).join('')}</div>
 </div></div><a class="replay" href="#/tour/record/starter">${icon('circle-play', 19)} Watch a headline fail on mobile and see the fix <span>00:17</span></a></section>`;
}
function initLab() {
  const frames = all('.canvas iframe'),
    canvas = q('.canvas'),
    form = q('.bench'),
    input = q('#heading'),
    out = q('.validation');
  let width = 1440;
  function size() {
    frames.forEach((f) => {
      const scale = Math.min(canvas.clientWidth / Number(f.width), canvas.clientHeight / Number(f.height));
      f.style.transform = `translate(-50%, -50%) scale(${scale})`;
      f.style.visibility = Number(f.width) === width ? 'visible' : 'hidden';
    });
  }
  const ob = new ResizeObserver(size);
  ob.observe(canvas);
  stop.push(() => ob.disconnect());
  for (const f of frames) f.srcdoc = starter;
  const waiting = () => (out.innerHTML = line('circle-dot', 'Ready to check · 1440 px and 390 px'));
  waiting();
  size();
  all('[data-width]').forEach(
    (b) =>
      (b.onclick = () => {
        width = +b.dataset.width;
        size();
        all('[data-width]').forEach((k) => k.setAttribute('aria-pressed', k === b));
      }),
  );
  input.oninput = waiting;
  form.onreset = () => {
    frames.forEach((f) => (f.srcdoc = starter));
    waiting();
    q('[data-width="1440"]').click();
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) {
      out.innerHTML = status('Add a heading before checking.', false);
      input.focus();
      return;
    }
    out.innerHTML = frames
      .map((f) => {
        const doc = f.contentDocument,
          h = doc.querySelector('h1');
        if (!h) return status('Preview loading. Try again.', false);
        h.textContent = title;
        const ok = h.textContent === title && doc.documentElement.scrollWidth <= Number(f.width);
        return status(f.width + ' px · ' + (ok ? 'Heading fits' : 'Page overflows'), ok);
      })
      .join('');
  };
}
