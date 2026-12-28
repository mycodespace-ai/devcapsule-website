'use strict';
const q = (sel, from = document) => from.querySelector(sel);
const all = (sel, from = document) => [...from.querySelectorAll(sel)];
const main = q('main'),
  gh = 'https://github.com/mycodespace-ai/devcapsule',
  doc = 'docs/current/';
const {
  chapters,
  tourReasons,
  headline: lines,
  profiles,
  cards,
  bakeryFilm,
  hero,
  guideText,
  release: v,
  install: { install, macInstall, macExports },
  starter,
  recording: RECORDING,
  media,
} = JSON.parse(q('#visit-content').textContent);
const reasons = lines.map((id) => tourReasons[id]);
const originalTitle = document.title;
const palette = q('.palette-picker');
const build = q('.build-details');
const icon = (key, size = 18) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${ICONS[key] || ''}</svg>`;
const num = (i) => String(i).padStart(2, '0');
const logo = `<a href="#/" class="logo"><img alt="" width="34" height="37" src="assets/visit/mark.svg">DevCapsule</a>`;
const brand = (name, s = 24) =>
  `<img src="assets/visit/brand/${name}.svg" alt="" width="${s}" height="${s}">`;
const btn = (to, title, kind = 'hot', ic = 'arrow-right') =>
  `<a class="btn ${kind}" href="${to}">${title} ${ic ? icon(ic) : ''}</a>`;
const external = (to, title, cls = '') =>
  `<a href="${to}" class="${cls}" target="_blank" rel="noopener noreferrer">${title} ${icon('arrow-up-right', 15)}</a>`;
const github = `<a class="gh" href="${gh}" target="_blank" rel="noopener" aria-label="DevCapsule on GitHub">${brand('github', 21)} GitHub</a>`;
const esc = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const wrap = (body, cl = '') => `<div class="wrap ${cl}">${body}</div>`;
const over = (t) => `<div class="over"><i></i>${t}</div>`;
const command = (text, what = 'On your computer') =>
  `<div class="command"><div class="cmdmeta"><span>${icon('terminal', 16)}${what}</span><button type="button" class="copy" aria-label="Copy ${what.toLowerCase()} text">${icon('copy', 14)} Copy</button></div><pre><code>${esc(text)}</code></pre></div>`;
const jump = (id) => chapters.find((c) => c.id === id) || chapters[0];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let stop = [],
  page,
  carouselIndex = 0,
  slidePaused = reduce.matches,
  toastClock;
const listen = (o, k, fn, opt) => {
  o.addEventListener(k, fn, opt);
  stop.push(() => o.removeEventListener(k, fn, opt));
};
function header() {
  const nav = [
    ['', 'Overview'],
    ['tour', 'Product tour'],
    ['start', 'Quickstart'],
    ['journal', 'Journal'],
  ]
    .map(
      ([key, title]) =>
        `<a href="${key === 'journal' ? 'journal/' : '#/' + key}" ${page === key ? 'aria-current="page"' : ''}>${title}</a>`,
    )
    .join('');
  q('header').innerHTML = wrap(
    `${logo}<nav id="nav" aria-label="Main">${nav}<a href="docs/current/">Docs</a><span>${github}</span></nav><div class="navright">${github}${btn('#/download', 'Download', 'dark small', 'download')}<button class="menu" aria-label="Open menu" aria-controls="nav" aria-expanded="false">${icon('menu', 23)}</button></div>`,
    'navbar',
  );
  q('.menu').onclick = () => {
    let open = q('nav').classList.toggle('open');
    q('.menu').setAttribute('aria-expanded', open);
    q('.menu').setAttribute('aria-label', (open ? 'Close' : 'Open') + ' menu');
    q('.menu').innerHTML = icon(open ? 'x' : 'menu', 23);
  };
  q('nav').onclick = () => {
    if (q('nav').classList.contains('open')) q('.menu').click();
  };
}
function footer() {
  q('footer').innerHTML =
    wrap(
      `<div>${logo}<span class="fine">Open source · Apache 2.0</span></div><div class="footlinks"><a href="#/tour">Product tour</a><a href="#/start">Quickstart</a><a href="docs/">All versions</a><a href="journal/">Journal</a><a href="releases/">Releases</a><a href="why/">Why DevCapsule</a><a href="contribute/">Contribute</a>${github}</div>`,
      'foot',
    ) +
    wrap(
      `<a href="docs/current/getting-started/first-session/">Open your first workspace · v${v}</a>`,
      'localbar',
    );
  q('.localbar').append(palette, build);
}
function plate() {
  return `<div class="plate">
 <div class="dots"></div>
 <svg class="gridlines" viewBox="0 0 600 560" aria-hidden="true">
 <g stroke="currentColor" fill="none" stroke-width=".8" opacity=".55" stroke-dasharray="4 5"><path d="M66 377L294 506 542 382 315 254Z M66 417L294 545 542 420M68 377v50m226 79v39m248-164v40"/><path d="M26 356L588 43 M6 166L565 478 M300 9V548" opacity=".3"/></g>
 <path d="M35 64h12m-6-6v12M547 64h12m-6-6v12M35 485h12m-6-6v12M547 485h12m-6-6v12" fill="none" stroke="currentColor"/></svg>
 <span class="dshadow"></span>
 <button class="device" aria-label="Assemble the capsule illustration" aria-pressed="false"><img src="assets/visit/device.webp" alt="Exploded view of a silver, orange and graphite device with a terminal symbol" fetchpriority="high"></button>
 <svg class="leads" viewBox="0 0 600 560" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1"><path d="M428 147l51-49h33M151 280l-44-44H65M426 418l50 39h41"/></svg>
 ${[
   ['agent', 'AI agents', 'agents'],
   ['tools', 'IDE + tools', 'debug'],
   ['base', 'Container', 'isolation'],
 ]
   .map(
     ([cl, title, id]) =>
       `<a class="pin ${cl}" href="#/tour/${id}" aria-label="Explore ${title}"><span></span><b>${title}</b></a>`,
   )
   .join('')}
 <button class="assembly mono">${icon('layers', 15)} <span>Assemble</span></button>
 </div>`;
}
const marks = [
  ['openai', 'Codex', 'agents'],
  ['claude', 'Claude Code', 'agents'],
  ['antigravity', 'Antigravity', 'agents'],
  ['pycharm', 'PyCharm', 'debug'],
  ['visualstudiocode', 'VS Code', 'debug'],
  ['docker', 'Docker', 'isolation'],
];
function home() {
  main.innerHTML = `<section class="hero"><div class="wrap hero-grid"><div class="copyblock">
 <a class="version" href="${gh}/releases/tag/v${v}" target="_blank" rel="noopener"><span class="statusdot"></span>DevCapsule ${v}<small></small>Open source ${icon('arrow-up-right', 14)}</a>
 ${headline()}
 <p class="lead"><b>${hero.promise}</b><br>${hero.intro}</p>
 <div class="row">${btn('#/start', 'Get started', 'hot')}${btn('#/tour', 'Take the tour', 'outline', 'circle-play')}</div>
 <a class="tryweb" href="#/tour/website">${icon('mouse-pointer-click', 16)} Try the web starter in your browser ${icon('arrow-right', 15)}</a>
 </div>${plate()}</div></section>
 <div class="brands"><div class="wrap brandbar"><span class="mono">Works with</span>${marks.map(([src, alt, id]) => `<a href="#/tour/${id}">${brand(src, 25)}${alt}</a>`).join('')}</div></div>
 <section class="block wrap feature" id="explore" aria-roledescription="carousel" aria-label="Explore DevCapsule">
 <div class="section-top"><div>${over('The product tour')}<h2>One workspace. <span>Many ways in.</span></h2></div><div class="transport"><span class="index mono"></span>
 <button data-dir="-1" aria-label="Previous benefit">${icon('arrow-left')}</button><button id="pauser"></button><button data-dir="1" aria-label="Next benefit">${icon('arrow-right')}</button></div></div>
 <div class="strip">${chapters.map((c, i) => `<button data-index="${i}">${icon(c.icon, 17)}${c.name}</button>`).join('')}</div>
 <div id="benefit"></div>
 </section>
 <section class="moviebar"><div class="wrap moviegrid"><div>
 ${over('Recorded in DevCapsule')}<h2>See the whole stack come to life.</h2>
 <p>${guideText.home1}</p>
 <div class="row">${btn('#/tour/record', 'Watch the session', 'light', 'circle-play')}<a class="othermovie" href="#/tour/record/starter">Web starter · 00:17 ${icon('arrow-right', 16)}</a></div></div>
 <a href="#/tour/record" class="still" aria-label="Open the 40-second full-stack recording"><img loading="lazy" src="${media}step-048.png" alt="Recorded task manager running in Chromium"><span>${icon('play', 28)}</span><b class="mono">00:40</b></a>
 </div></section>
 <section class="block wrap"><div class="section-top"><div>${over('Quickstart')}<h2>What will you build?</h2></div>${btn('#/start', 'All guides', 'outline')}</div>${starterCards()}</section>
 ${ending()}`;
  initPlate();
  initCarousel();
}
function ending() {
  return `<aside class="end"><div class="wrap"><div><h2>Make it yours.</h2><p>${guideText.ending1}</p></div>${btn('#/download', 'Download DevCapsule', 'dark', 'download')}</div></aside>`;
}
function initPlate() {
  let f = 0,
    frames = [],
    dest = 0,
    anim;
  const holder = q('.plate'),
    device = q('.device'),
    photo = q('img', device),
    ctl = q('.assembly');
  const load = () => {
    if (!frames.length) {
      frames[0] = new Image();
      frames[0].src = 'assets/visit/device.webp';
      for (let i = 1; i <= 16; i++) {
        frames[i] = new Image();
        frames[i].src = `assets/visit/motion/layer${i}.webp`;
      }
    }
  };
  const draw = () => {
    f = reduce.matches ? dest : f + Math.sign(dest - f);
    if (frames[f].complete) photo.src = frames[f].src;
    if (f !== dest) anim = setTimeout(draw, 28);
    else photo.src = frames[f].src;
  };
  const toggle = () => {
    load();
    clearTimeout(anim);
    dest = dest === 16 ? 0 : 16;
    holder.classList.toggle('closed', !!dest);
    device.setAttribute('aria-pressed', !!dest);
    device.setAttribute(
      'aria-label',
      dest ? 'Separate the capsule layers' : 'Assemble the capsule illustration',
    );
    q('span', ctl).textContent = dest ? 'Separate' : 'Assemble';
    draw();
  };
  device.onpointerenter = ctl.onpointerenter = load;
  device.onclick = ctl.onclick = toggle;
  stop.push(() => clearTimeout(anim));
}
function initCarousel() {
  const box = q('.feature'),
    stage = q('#benefit'),
    pauser = q('#pauser');
  let timer,
    visible = false,
    hover = false;
  function start() {
    clearInterval(timer);
    if (!hover && visible && !slidePaused && !document.hidden)
      timer = setInterval(() => show(carouselIndex + 1), 8500);
  }
  function state(pause) {
    slidePaused = pause;
    pauser.setAttribute('aria-label', pause ? 'Play carousel' : 'Pause carousel');
    pauser.innerHTML = icon(pause ? 'play' : 'pause', 16);
    start();
  }
  function show(i, scroll = false) {
    carouselIndex = (i + chapters.length) % chapters.length;
    let c = chapters[carouselIndex];
    q('.index').textContent = num(carouselIndex + 1) + ' / ' + num(chapters.length);
    all('.strip button').forEach((el, n) => {
      el.setAttribute('aria-pressed', n === carouselIndex);
      if (n === carouselIndex && (scroll || visible)) {
        let strip = el.parentElement;
        strip.scrollLeft = el.offsetLeft - strip.offsetLeft - (strip.clientWidth - el.clientWidth) / 2;
      }
    });
    stage.innerHTML = `<a class="spot" href="#/tour/${c.id}"><div class="spotcopy"><span class="tag">${icon(c.icon, 20)} ${c.name}</span><h3>${c.title}</h3><p>${c.intro}</p><span class="textlink">${c.action} ${icon('arrow-right')}</span></div><div class="graphic">${picture(c)}</div></a>`;
  }
  show(carouselIndex);
  state(slidePaused);
  const obs = new IntersectionObserver(
    (es) => {
      visible = es[0].isIntersecting;
      start();
    },
    { threshold: 0.17 },
  );
  obs.observe(stage);
  stop.push(() => {
    clearInterval(timer);
    obs.disconnect();
  });
  listen(document, 'visibilitychange', start);
  box.addEventListener('mouseenter', () => {
    hover = true;
    clearInterval(timer);
  });
  box.addEventListener('mouseleave', () => {
    hover = false;
    start();
  });
  box.addEventListener('focusin', (e) => {
    if (e.target !== pauser) state(true);
  });
  pauser.onclick = () => {
    hover = false;
    state(!slidePaused);
  };
  all('[data-dir]', box).forEach(
    (b) =>
      (b.onclick = () => {
        state(true);
        show(carouselIndex + Number(b.dataset.dir), true);
      }),
  );
  all('[data-index]', box).forEach(
    (b) =>
      (b.onclick = () => {
        state(true);
        show(+b.dataset.index, true);
      }),
  );
  let x;
  stage.ontouchstart = (e) => {
    x = e.touches[0].clientX;
    state(true);
  };
  stage.ontouchend = (e) => {
    let dx = e.changedTouches[0].clientX - x;
    if (Math.abs(dx) > 50) show(carouselIndex - Math.sign(dx), true);
  };
}
const agents = [
  ['openai', 'Codex'],
  ['claude', 'Claude Code'],
  ['antigravity', 'Antigravity'],
];
function starterCards() {
  return (
    '<div class="cards">' +
    cards
      .map(
        ([id, ic, title, copy, act]) =>
          `<a href="#/start/${id}" class="card"><span class="tile">${icon(ic, 26)}</span><h3>${title}</h3><p>${copy}</p><div class="textlink">${act} ${icon('arrow-right')}</div></a>`,
      )
      .join('') +
    '</div>'
  );
}
const frame = (title, body, foot = '', cls = '') =>
  `<div class="window ${cls}"><div class="titlebar"><span></span>${title}</div><div class="pane">${body}</div>${foot ? `<div class="tail">${foot}</div>` : ''}</div>`;
const line = (ic, t, cl = '') => `<div class="item ${cl}">${icon(ic, 19)}<span>${t}</span></div>`;
const status = (text, good = true) =>
  `<span class="verdict ${good ? '' : 'fail'}">${icon(good ? 'circle-check' : 'circle-x', 16)}${text}</span>`;
const codeLine = (n, s, cl = '') => `<div class="codeLine ${cl}"><span>${n}</span>${s}</div>`;
function picture(c, i = 0) {
  switch (c.demo) {
    case 'handoff':
      return `<div class="handoff">
 <div class="agents">${agents.map(([src, title], k) => `<div class="${k === i ? 'current' : ''}">${brand(src, 32)}${title}</div>`).join('')}</div>
 <svg viewBox="0 0 300 38" class="paths" aria-hidden="true">${['M47 0 V9Q47 19 57 19H140Q150 19 150 29V38', 'M150 0V38', 'M253 0V9Q253 19 243 19H160Q150 19 150 29V38'].map((d, j) => `<path d="${d}" fill="none" stroke="${i === j ? '#f4511e' : '#acafa2'}" stroke-width="${i === j ? 1.8 : 1}" />`).join('')}</svg>
 ${frame('CURRENT-STATUS.md', line('git-branch', 'bakery / order-form') + line('circle-check', 'Order form saved and tested') + line('arrow-right', 'Next task · Review mobile layout', 'highlight'), `${brand(agents[i][0], 18)} ${agents[i][1]} · reading the same handoff`)}</div>`;
    case 'boundary':
      return frame(
        'Your computer',
        line('folder-lock', 'Personal photos', 'outside') +
          line('lock', 'Private SSH keys', 'outside') +
          `<div class="inside"><b>${icon('box', 17)} Inside the capsule</b>${line('folder', 'Project folder · read + write') + line('terminal', 'IDE, tools and agent') + (i ? line('link', 'Browser link requests enabled', 'highlight') : '')}</div>`,
        icon('globe', 16) + ' Network access available',
      );
    case 'debug':
      return frame(
        'cart.test.js',
        codeLine(1, '<i>function</i> total(price, qty) {') +
          codeLine(2, '  <i>return</i> price <b>' + (i ? '*' : '+') + '</b> qty', i ? 'ok' : 'bad') +
          codeLine(3, '}') +
          codeLine(4, '') +
          codeLine(5, 'assert.equal(total(5, 3), 15)') +
          `<div class="variables">price = 5 &nbsp; qty = 3</div>`,
        status(i ? 'Passed · got 15' : 'Failed · expected 15, got 8', i),
        'editor',
      );
    case 'workflow':
      return frame(
        'Project workflow',
        ['Plan', 'Verify', 'Hand off']
          .map(
            (t, j) =>
              `<div class="milestone ${i === j ? 'here' : ''}"><b>${num(j + 1)}</b><div><strong>${t}</strong><p>${['Add a pickup time to the order form.', 'Submit an order on desktop and mobile.', 'Save the result and the next open task.'][j]}</p></div></div>`,
          )
          .join(''),
        icon('file-text', 15) + [' WORKFLOW.md', ' Browser checks', ' CURRENT-STATUS.md'][i],
      );
    case 'record':
      return `<div class="still"><img src="${media}step-048.png" alt="The recorded app in Chromium"><span>${icon('play', 26)}</span><b class="mono">00:40</b></div>`;
    case 'web':
      return frame(
        '127.0.0.1:8000',
        `<div class="bread"><div><small>STONE MILL &nbsp; ✳</small><strong>${i ? 'Fresh bread.<br>Every day.' : 'Hello,<br>world.'}</strong><span>${i ? 'Open daily · 7 am – 3 pm' : 'Your first page'}</span></div>
 <svg viewBox="0 0 170 180" aria-hidden="true"><g transform="rotate(25 85 90)" stroke="#422010" stroke-width="3.5"><rect x="36" y="12" rx="50" width="98" height="156" fill="#ffb331"/>${[40, 77, 114].map((y) => `<path d="M56 ${y}q26 0 57 21q-47-6-57-21Z" fill="#fff3c9"/>`).join('')}</g></svg></div>`,
        '',
        'bakery',
      );
    case 'wrap':
      return frame(
        'frc-learning /',
        line('folder-open', 'frc-learning', 'bold') +
          `<div class="tree">${line('folder', '.devcapsule', i ? '' : 'highlight') + line('file-text', '.gitmodules') + line('git-fork', 'RobotCode2025Public', i ? 'highlight' : '') + `<div class="tree">${line('folder', 'src') + line('file-code-2', 'build.gradle')}</div>`}</div>`,
        icon('git-branch', 16) + (i ? ' Submodule · upstream project' : ' Wrapper · your own setup'),
      );
    case 'upgrade':
      return frame(
        'project versions',
        `<div class="versionline">${brand('pycharm', 26)} PyCharm <strong>${i ? 'New' : 'Original'}</strong></div><div class="track"><div class="on">Committed</div><div class="${i === 1 ? 'on' : ''}">Trial</div><div class="${i === 2 ? 'on' : ''}">Saved</div></div>`,
        status(['Running the committed set', 'Running a local trial', 'New versions committed'][i]),
      );
  }
}
const controls = {
  handoff: ['Codex', 'Claude Code', 'Antigravity'],
  boundary: ['Default access', 'Allow browser links'],
  debug: ['See failure', 'Fix and rerun'],
  workflow: ['Plan', 'Verify', 'Hand off'],
  web: ['Starter copy', 'Apply the edit'],
  wrap: ['Your setup', 'Upstream code'],
  upgrade: ['Discard trial', 'Try upgrade', 'Commit trial'],
};
function navItems(items, active, path) {
  return `<div class="subnav">${items.map(([key, title, ic]) => `<a class="${key === active ? 'active' : ''}" ${key === active ? 'aria-current="page"' : ''} href="#/${path}/${key}">${icon(ic, 16)}${title}</a>`).join('')}</div>`;
}
function tour(id, film) {
  let c = jump(id),
    idx = chapters.indexOf(c),
    prev = chapters.at(idx - 1),
    next = chapters[(idx + 1) % chapters.length],
    movie = c.id === 'record';
  const short = movie && film === 'starter';
  if (short)
    c = {
      ...c,
      title: 'Catch a bug before your visitors do.',
      intro: guideText.tour1,
      focus: 'A browser check you can reproduce',
      why: guideText.tour2,
      example: guideText.tour3,
    };
  carouselIndex = idx;
  const intro = `<div class="story">${over(c.name)}<h1>${c.title}</h1><p>${c.intro}</p>${movie ? '' : btn('#/start/' + c.guide, 'Try it yourself')}</div>`;
  main.innerHTML =
    wrap(
      `<div class="tourhead"><a href="#/" class="textlink">${icon('arrow-left')} Overview</a><div class="transport"><span class="index mono">Chapter ${num(idx + 1)} / ${num(chapters.length)}</span><a class="circ" href="#/tour/${prev.id}" aria-label="Previous chapter">${icon('arrow-left')}</a><a class="circ" href="#/tour/${next.id}" aria-label="Next chapter">${icon('arrow-right')}</a></div></div>
 ${navItems(
   chapters.map((a) => [a.id, a.name, a.icon]),
   c.id,
   'tour',
 )}
 ${c.demo === 'web' ? lab() : movie ? `<section class="film">${intro}${player(short)}</section>` : `<section class="scene">${intro}<div class="demo"><div class="caption">Interactive example</div><div class="sample" aria-live="polite"></div><div class="switches">${controls[c.demo].map((t, i) => `<button data-mode="${i}">${t}</button>`).join('')}</div></div></section>`}
 <section class="learn"><div><h2>${c.focus}</h2><p>${c.why}</p>${external(doc + c.docs + '/', 'Read the guide', 'textlink')}</div><div>${command(c.example, 'Prompt to try in your agent')}${movie ? btn('#/start/web', 'Start a web project', 'outline') : ''}</div></section>
 <div class="progressbar"><a href="#/tour/${prev.id}">${icon('arrow-left')} ${prev.name}</a><a href="#/tour/${next.id}">Next · ${next.name} ${icon('arrow-right')}</a></div>`,
      'tour',
    ) + ending();
  q('.story p').insertAdjacentHTML('beforeend', whyLink(c, short));
  if (c.demo === 'web') {
    initLab();
    return;
  }
  if (movie) {
    initPlayer(short);
    return;
  }
  function select(i) {
    q('.sample').innerHTML = picture(c, i);
    all('[data-mode]').forEach((el, k) => {
      el.setAttribute('aria-pressed', k === i);
      if (c.demo === 'upgrade') {
        el.disabled = i !== 1 && k !== 1;
        if (!k) el.textContent = i === 2 ? 'Committed' : i === 1 ? 'Discard trial' : 'Original set';
        if (k === 1) el.textContent = i === 2 ? 'Reset example' : 'Try upgrade';
      }
    });
  }
  let committed = false;
  all('[data-mode]').forEach(
    (el, k) =>
      (el.onclick = () => {
        select(committed ? 0 : k);
        committed = c.demo === 'upgrade' && k === 2;
      }),
  );
  select(0);
}
let provider = 0;
const exe = '~/.local/bin/devcapsule',
  run = exe + ' project run';
const step = (n, title, html) =>
  `<section class="step"><span>${num(n)}</span><div><h2>${title}</h2>${html}</div></section>`;
const tip = (html) => `<div class="tip">${icon('info', 19)}<div>${html}</div></div>`;
const linkTo = (slug, label) => external(doc + slug + '/', label, 'textlink');
function pickAgent() {
  return `<div class="pick">${agents.map(([src, title], k) => `<button data-provider="${k}" aria-pressed="${k === provider}">${brand(src, 20)}${title}</button>`).join('')}</div>`;
}
function signIn() {
  return `<p>${guideText.signIn1}</p>${pickAgent()}
 ${command(['codex login --device-auth', 'claude', 'antigravity'][provider], 'IDE terminal')}
 <p>${[guideText.signIn2, guideText.signIn3, guideText.signIn4][provider]}</p>
 <details><summary>My browser didn’t open</summary><p>${guideText.signIn5}</p>${linkTo('working-with-ai/sign-in-and-defaults', 'Sign-in and network help')}</details>`;
}
function start(key) {
  const profile = profiles.find((p) => p[0] === key) || profiles[0];
  const [id, name, ic, title, intro, path] = profile,
    isWeb = id === 'web',
    ai = id === 'agents',
    existing = id === 'existing',
    repo = id === 'wrap';
  const folder = isWeb
    ? 'projects/my-site'
    : ai
      ? 'agent-sample'
      : repo
        ? 'frc-learning'
        : 'hello-devcapsule';
  const init = repo
    ? `mkdir frc-learning && cd frc-learning && git init &&
${exe} project wrap --require java https://github.com/Mechanical-Advantage/RobotCode2025Public`
    : `mkdir -p ~/${folder} && cd ~/${folder} &&
${exe} project init ${isWeb ? '--profile static-web' : '--require node --ide frontend-ide' + (ai ? ' --with ' + ['codex-agent', 'claude-code-agent', 'antigravity-agent'][provider] : '')}`;
  let n = 1;
  let html = step(
    n++,
    'Get the launcher',
    `<p>${guideText.start1}</p>${btn('#/download/' + id, 'Download & verify', 'dark small', 'download')}`,
  );
  if (!existing)
    html += step(
      n++,
      repo ? 'Create the wrapper' : ai ? 'Choose an agent and initialize' : 'Start in an empty folder',
      `${ai ? pickAgent() : ''}${command(init)}<p>${repo ? guideText.start2 : isWeb ? guideText.start3 : guideText.start4 + (ai ? 'Review any vendor download prompts.' : 'Answer <b>no</b> to the optional default agent.') + ' Keep optional permissions at <b>none</b>. Review the pinned base before approving it.'}</p>${isWeb ? tip(guideText.start5) : ''}`,
    );
  html += step(
    n++,
    'Open your workspace',
    `<p>${existing ? guideText.start6 : 'In the same terminal, run the launcher. Keep the terminal open.'}</p>${command(run)}
 <p>${guideText.start7}</p><p>${guideText.start8}</p>${ai ? `<details><summary>Allow browser links for this run</summary><p>${guideText.start9}</p>${command(run + ' --authorize host-browser true')}</details>` : ''}`,
  );
  if (ai) html += step(n++, 'Connect your account', signIn());
  if (isWeb)
    html +=
      step(
        n++,
        'Make one visible change',
        `<p>${guideText.start10}</p><details class="signin"><summary>Sign in to a coding agent</summary>${signIn()}</details>${command(guideText.start11, 'Optional agent prompt')}<a class="textlink" href="#/tour/website">Try the edit in this browser ${icon('arrow-right')}</a>`,
      ) +
      step(
        n++,
        'Check it and see it',
        `<p>${guideText.start12}</p>${command('/opt/playwright/venv/bin/python site/checks/check.py', 'IDE terminal')}<p>${guideText.start13}</p>${command('python3 -m http.server 8000 --bind 127.0.0.1 --directory site', 'IDE terminal')}<p>${guideText.start14}</p>`,
      );
  else if (ai)
    html += step(
      n++,
      'See a first result',
      command(guideText.start15, 'Agent prompt') +
        `<p>${guideText.start16}</p>` +
        command('node hello.js', 'IDE terminal'),
    );
  else if (repo) html += step(n++, 'Find the robot code', `<p>${guideText.start17}</p>`);
  else if (existing)
    html += step(
      n++,
      'Inspect your tool versions',
      `<p>${guideText.start18}</p>` +
        command(exe + ' project versions') +
        linkTo('updates/component-upgrades', 'How to try or roll back an upgrade'),
    );
  else
    html += step(
      n++,
      'Run JavaScript',
      `<p>${guideText.start19}</p>${command('node -e \'console.log("Hello, DevCapsule!")\'', 'IDE terminal')}<p>${guideText.start20}</p>`,
    );
  html += step(
    n++,
    'Stop and come back',
    `<p>${guideText.start21}</p>${command(run)}<details><summary>Launch trouble or cleanup</summary><p>${guideText.start22}</p>${linkTo('getting-started/stop-and-come-back', 'Session guide')}</details>`,
  );
  main.innerHTML =
    wrap(
      `<div class="pagehead">${over('Quickstart')}<h1>${title}</h1><p>${intro}</p></div>${navItems(
        profiles.map((p) => p.slice(0, 3)),
        id,
        'start',
      )}<div class="guidegrid"><div>${html}</div><aside class="rail"><span class="tile">${icon(ic, 26)}</span><h2>${name}</h2><p>${ai ? 'Bring an account for the agent you choose.' : isWeb ? 'No AI account required to edit by hand.' : 'Check your setup before you start.'}</p><p>${guideText.start23}</p>${linkTo(path, 'Full guide')}<a href="#/tour/${isWeb ? 'website' : ai ? 'agents' : repo ? 'wrap' : existing ? 'upgrades' : 'isolation'}" class="textlink">Explore the example ${icon('arrow-right')}</a></aside></div>`,
      'quick',
    ) + ending();
  all('[data-provider]').forEach(
    (b) =>
      (b.onclick = () => {
        provider = +b.dataset.provider;
        const open = q('.signin')?.open;
        start(id);
        if (open) q('.signin').open = true;
        q('[data-provider="' + provider + '"]').focus({ preventScroll: true });
      }),
  );
}
const downloadBase = gh + '/releases/download/v' + v;

const macTag = 'macos-arm64-v' + v;
const macRelease = gh + '/releases/tag/' + macTag;

function macGuide() {
  const installStep = step(
    1,
    'Check Docker and Buildx',
    `<p>${guideText.macGuide1}</p>${command('docker info\ndocker buildx version', 'Mac Terminal')}${tip(guideText.macGuide2 + external(macRelease, 'Mac release') + ' before you install.')}`,
  );
  const verifyStep = step(
    2,
    'Install and check the version',
    `<p>${guideText.macGuide3}</p>${command(macInstall, 'Mac Terminal')}<p>Look for three <b>OK</b> results followed by <b>DevCapsule v${v}</b>. Stop if a checksum fails. The Linux runtimes run inside Docker. You only launch DevCapsule.</p>`,
  );
  const runStep = step(
    3,
    'Open your first project',
    `<p>${guideText.macGuide4}</p>${btn('#/start/hello', 'Start without an AI account')}<p>${guideText.macGuide5}</p>${command(macExports, 'Shell profile')}<p>If the launcher reports a missing requirement, follow its instructions and retry. If something still doesn’t work, ${external(gh + '/issues/new', 'open a GitHub issue')}. Include your macOS and Docker Desktop versions and the error message. Remove secrets and private session URLs.</p>`,
  );
  return `<div class="guidegrid"><div>${installStep + verifyStep + runStep}</div><aside class="rail"><span class="tile">${brand('apple', 26)}</span><h2>DevCapsule ${v}</h2><p>macOS · Apple silicon</p>${linkTo('platforms/macos', 'Mac installation guide')}${external(macRelease, 'Mac release files', 'textlink')}${external(gh + '/issues/new', 'Report a problem', 'textlink')}</aside></div>`;
}

function download(key) {
  let p = profiles.find((p) => p[0] === key) || profiles[0];
  main.innerHTML = wrap(
    `<div class="pagehead">${over('Free and open source · v' + v)}<h1>Download DevCapsule<em>.</em></h1><p>${guideText.download1}</p></div>
 <div class="pick os">${[
   ['linux', 'Linux x86-64'],
   ['windows11', 'Windows · WSL2'],
   ['apple', 'Mac · Apple silicon'],
 ]
   .map(([img, label], k) => `<button data-os="${k}">${brand(img, 22)}${label}</button>`)
   .join('')}</div><div id="osbody"></div>`,
    'quick',
  );
  function choose(i) {
    all('[data-os]').forEach((el, k) => el.setAttribute('aria-pressed', k === i));
    let find = step(
      1,
      'Check your terminal',
      `<p>${i ? guideText.download3 + external(doc + 'platforms/windows-wsl2/', 'WSL2 guide') : guideText.download4}</p>${command('uname -sm\ndocker info\ndocker buildx version\ngit --version')}<p>${guideText.download2}</p>`,
    );
    let verify = step(
      2,
      'Download, verify and install',
      `<p>${guideText.download5}</p>${command(install)}<p>${guideText.download6}</p>`,
    );
    let launch = step(
      3,
      'Check the version',
      command(exe + ' version') +
        `<p>Look for <b>v${v}</b>. Your first project will download its own tools.</p>${btn('#/start/' + p[0], p[1])}`,
    );
    q('#osbody').innerHTML =
      i === 2
        ? macGuide()
        : `<div class="guidegrid"><div>${find + verify + launch}</div><aside class="rail"><span class="tile">${icon('package-open', 27)}</span><h2>DevCapsule ${v}</h2><p>Linux x86-64 · ${i ? 'WSL2' : 'Intel / AMD'}</p>${btn(downloadBase + '/devcapsule.pex', 'Download .pex', 'dark', 'download')}<p>${guideText.download7}</p>${external(downloadBase + '/devcapsule.pex.sha256', 'SHA-256 file', 'textlink')}${external(gh + '/releases/tag/v' + v, 'Release notes', 'textlink')}${linkTo('getting-started/install', 'Installation guide')}</aside></div>`;
  }
  all('[data-os]').forEach((el, k) => (el.onclick = () => choose(k)));
  choose(key === 'mac' ? 2 : 0);
}
function toast(msg) {
  const t = q('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastClock);
  toastClock = setTimeout(() => t.classList.remove('on'), 2600);
}
document.addEventListener('click', async (e) => {
  const el = e.target.closest('.copy');
  if (!el) return;
  const code = q('code', el.closest('.command'));
  try {
    await navigator.clipboard.writeText(code.textContent);
  } catch {
    let range = document.createRange();
    range.selectNodeContents(code);
    getSelection().removeAllRanges();
    getSelection().addRange(range);
    if (!document.execCommand('copy')) return toast('Text selected. Copy with Ctrl+C or ⌘C.');
    getSelection().removeAllRanges();
  }
  el.innerHTML = icon('check', 14) + ' Copied';
  toast('Copied to clipboard');
  setTimeout(() => (el.innerHTML = icon('copy', 14) + ' Copy'), 2200);
});

// Keep the current interactive example mounted while a visitor reads its explanation.
let reading = null,
  currentTour = '';
history.scrollRestoration = 'manual';
function route() {
  if (location.hash === '#main') {
    main.focus();
    return;
  }
  const [path, params] = location.hash.replace(/^#\/?/, '').split('?');
  const [key, id, film] = path.split('/');
  const origin = whyOrigin(new URLSearchParams(params).get('from'));
  if (page === 'tour' && key === 'why' && currentTour === origin.href) {
    reading = { href: currentTour, y: scrollY, nodes: [...main.children] };
    q('video')?.pause();
    reading.nodes.forEach((node) => (node.hidden = true));
  }
  if (page === 'why') q('.why-head').parentElement.remove();
  const destination =
    key === 'tour' ? whyOrigin(film === 'starter' && id === 'record' ? 'starter' : jump(id).id).href : '';
  const returning = reading && destination === reading.href;
  if (!returning && !(reading && key === 'why' && origin.href === reading.href)) {
    stop.splice(0).forEach((f) => f());
    main.replaceChildren();
    reading = null;
  }
  page = ['start', 'tour', 'download', 'why'].includes(key) ? key : '';
  currentTour = destination;
  header();
  footer();

  if (returning) {
    reading.nodes.forEach((node) => (node.hidden = false));
    window.scrollTo(0, reading.y);
    q('.why-link').focus({ preventScroll: true });
    document.title = q('h1').textContent.replace(/\.$/, '') + ' · DevCapsule';
    reading = null;
    return;
  }
  if (page === 'tour') tour(id, film);
  else if (page === 'why') main.insertAdjacentHTML('afterbegin', whyPage(id, origin));
  else if (page === 'start') start(id);
  else if (page === 'download') download(id);
  else home();
  document.title = page ? q('h1').textContent.replace(/\.$/, '') + ' · DevCapsule' : originalTitle;
  const selected = q('.subnav .active');
  if (selected) selected.parentElement.scrollLeft = selected.offsetLeft - 16;
  window.scrollTo(0, 0);
  if (location.hash) main.focus({ preventScroll: true });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && q('nav.open')) {
    q('.menu').click();
    q('.menu').focus();
  }
});
// Keep README anchors and the full no-script landing page usable.
function mountVisit() {
  if (location.hash && !location.hash.startsWith('#/')) {
    window.addEventListener('hashchange', () => location.reload(), { once: true });
    return;
  }
  if (
    typeof ICONS === 'undefined' ||
    typeof headline !== 'function' ||
    typeof lab !== 'function' ||
    typeof player !== 'function'
  )
    return;
  q('#reading-style').disabled = true;
  q('link[href$="tokens-and-base.css"]').disabled = true;
  q('#visit-style').media = 'all';
  q('header').className = '';
  q('footer').className = '';
  q('.skip-link').className = 'skip';
  q('#copy-status').id = 'toast';
  q('.skip').onclick = (e) => {
    e.preventDefault();
    main.focus();
  };
  window.addEventListener('hashchange', () => {
    if (location.hash && !location.hash.startsWith('#/')) location.reload();
    else route();
  });
  route();
}
mountVisit();
