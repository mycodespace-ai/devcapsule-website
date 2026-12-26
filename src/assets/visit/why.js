function headline() {
  return (
    '<h1 class="promises">' +
    reasons
      .map((r, i) => {
        const why = 'Why this matters';
        return `<a href="#/why/${r.id}" title="${why}" aria-label="${r.label.replace(/,$/, '')} — ${why}">${i === 2 ? `<em>${r.label}</em>` : `<span>${r.label}</span>`}${icon('arrow-up-right', 20)}</a>`;
      })
      .join(' ') +
    '</h1>'
  );
}

function whyLink(chapter, short) {
  const source = short ? 'starter' : chapter.id;
  return `<a class="why-link" href="#/why/${tourReasons[chapter.id].id}?from=${source}">Why it matters to us and to you ${icon('arrow-right', 16)}</a>`;
}
function whyOrigin(from) {
  const chapter = chapters.find((c) => c.id === from);
  if (from === 'starter')
    return { href: '#/tour/record/starter', label: 'Web starter recording', source: from };
  if (chapter) return { href: '#/tour/' + chapter.id, label: chapter.name, source: chapter.id };
  return { href: '#/', label: 'Overview', source: '' };
}

function whyPage(id, origin) {
  const series = origin.source ? chapters.map((c) => tourReasons[c.id]) : reasons;
  const r = Object.values(tourReasons).find((x) => x.id === id) || series[0];
  const index = series.indexOf(r);
  const c = jump(r.sample),
    next = series[(index + 1) % series.length];
  const source = origin.source ? '?from=' + origin.source : '';
  const back = `<a class="textlink why-back" href="${origin.href}">${icon('arrow-left')} ${origin.label}</a>`;
  const counter = index < 0 ? 'Why it matters' : `Why it matters · ${num(index + 1)} / ${num(series.length)}`;
  const example = r.sample === 'record' && origin.source === 'starter' ? origin.href : '#/tour/' + r.sample;
  return wrap(
    `<div class="tourhead why-head">${back}<span class="mono">${counter}</span></div>
 <article class="why">
   <div class="scene">
     <div class="story">${over(r.label.replace(/,$/, ''))}<h1>${r.title}</h1><p>${r.lead}</p></div>
     <a class="graphic" href="${example}" aria-label="${r.action}">${picture(c, r.sample === 'website' ? 1 : 0)}</a>
   </div>
   <div class="learn">
     <section><h2>Why we built it</h2><p>${r.reason}</p>${external(doc + c.docs + '/', r.more, 'textlink')}</section>
     <section><h2>What it means for you</h2><p>${r.takeaway}</p>${btn(example, r.action, 'hot small')}</section>
   </div>
 </article>
 <div class="progressbar">${back}<a href="#/why/${next.id}${source}">Next · ${next.label.replace(/,$/, '').replace('for the AI era', 'The AI era')} ${icon('arrow-right')}</a></div>`,
    'tour',
  );
}
