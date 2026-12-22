'use strict';

const rail = document.querySelector('#customer-rail');

if (rail) {
  const originals = [...rail.children];
  // Start the newest cohort when the visitor first reaches the rail.
  let onScreen = false;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }).observe(rail);
  let manualHoldUntil = 0;
  let fraction = 0;
  let lastFrame;

  const clones = originals.map((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    const btn = clone.querySelector('button');
    if (btn) btn.tabIndex = -1;
    rail.appendChild(clone);
    return clone;
  });

  document.querySelectorAll('[data-rail-step]').forEach((btn) => {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      const dir = Number(btn.dataset.railStep);
      const cycle = originals.length && clones.length ? clones[0].offsetLeft - originals[0].offsetLeft : 0;
      manualHoldUntil = performance.now() + 5000;
      if (dir < 0 && cycle > 0 && rail.scrollLeft < 24) {
        rail.scrollLeft = cycle;
      }
      rail.scrollBy({ left: dir * Math.max(220, rail.clientWidth * 0.6), behavior: 'smooth' });
    });
  });

  let keyboard = false;
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') keyboard = true;
  }, true);
  document.addEventListener('pointerdown', () => { keyboard = false; }, true);
  // Keep the visitor's place when Bootstrap restores focus after a rail dialog.
  let railDialogPosition = null;
  document.addEventListener('show.bs.modal', (event) => {
    if (event.relatedTarget?.closest('#customer-rail')) {
      railDialogPosition = { modal: event.target, x: scrollX, y: scrollY, width: innerWidth, height: innerHeight };
    }
  });
  document.addEventListener('hidden.bs.modal', (event) => {
    manualHoldUntil = 0;
    if (railDialogPosition?.modal !== event.target) return;
    const position = railDialogPosition;
    railDialogPosition = null;
    if (position.width === innerWidth && position.height === innerHeight &&
        (Math.abs(scrollY - position.y) > 1 || Math.abs(scrollX - position.x) > 1)) {
      window.scrollTo({left: position.x, top: position.y, behavior: 'instant'});
    }
  });
  rail.addEventListener('pointerleave', () => { manualHoldUntil = 0; });
  rail.addEventListener('touchmove', () => { manualHoldUntil = performance.now() + 1500; }, { passive: true });
  rail.addEventListener('wheel', (event) => { if (event.deltaX) manualHoldUntil = performance.now() + 5000; }, { passive: true });

  function tick(now) {
    const dt = lastFrame === undefined ? 0 : Math.min(now - lastFrame, 50);
    lastFrame = now;
    // Bootstrap keeps this class through the backdrop's closing transition.
    const modalOpen = document.body.classList.contains('modal-open');
    const blocked = !onScreen || now < manualHoldUntil || (rail.matches(':hover') && matchMedia('(any-hover: hover)').matches) || (keyboard && rail.matches(':focus-within')) || document.hidden || modalOpen;

    if (!blocked && rail.offsetWidth > 0 && originals.length && clones.length) {
      const cycle = clones[0].offsetLeft - originals[0].offsetLeft;
      if (cycle > 0) {
        fraction += dt * 0.036;
        const step = Math.floor(fraction);
        if (step > 0) {
          fraction -= step;
          rail.scrollLeft += step;
        }
        if (rail.scrollLeft >= cycle) {
          rail.scrollLeft -= cycle;
        }
      }
    }
    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

(() => {
  const emailBtns = document.querySelectorAll('[data-email-copy]');
  if (!emailBtns.length) return;

  const toast = document.createElement('div');
  toast.className = 'copy-toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);

  let toastTimer;
  function showToast(email, copied) {
    toast.innerHTML = '';
    const msg = document.createElement('span');
    msg.textContent = copied ? `Скопирован адрес ${email}` : `Почта ${email}`;
    const mailLink = document.createElement('a');
    mailLink.href = `mailto:${email}`;
    mailLink.textContent = 'Написать письмо';
    toast.append(msg, mailLink);
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4200);
  }

  function syncCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '0';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus({ preventScroll: true });
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  emailBtns.forEach((btn) => {
    const labelEl = btn.querySelector('[data-email-label]') || btn;
    const originalText = labelEl.textContent;
    let btnTimer;

    btn.addEventListener('click', (event) => {
      event.preventDefault();
      const email = btn.dataset.emailCopy;
      if (!email) return;

      let copied = syncCopy(email);
      if (!copied && navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(email).catch(() => {});
        copied = true;
      }

      if (copied) {
        labelEl.textContent = 'Скопировано ✓';
        clearTimeout(btnTimer);
        btnTimer = setTimeout(() => { labelEl.textContent = originalText; }, 2000);
      }
      showToast(email, copied);
    });
  });
})();

(() => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.id = 'topBtn';
  btn.className = 'back-to-top';
  btn.setAttribute('aria-label', 'Наверх страницы');
  btn.innerHTML = '<span aria-hidden="true">↑</span><span>Наверх</span>';
  document.body.appendChild(btn);

  function toggleVisibility() {
    btn.classList.toggle('is-visible', window.scrollY > 420);
  }

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', toggleVisibility, { passive: true });
  toggleVisibility();
})();

const caseControls = document.querySelector('#case-controls');

if (caseControls) {
  const search = document.querySelector('#case-search');
  const role = document.querySelector('#case-role');
  const count = document.querySelector('#case-count');
  const empty = document.querySelector('#empty-results');
  const resetBtns = document.querySelectorAll('[data-reset-filters]');

  const synonyms = new Map([
    ['пмбок', 'pmbok'], ['пмбук', 'pmbok'], ['pmбук', 'pmbok'], ['пиэмбок', 'pmbok'], ['pmbok', 'pmbok'],
    ['эджайл', 'agile'], ['аджайл', 'agile'], ['эйджайл', 'agile'], ['агил', 'agile'], ['аджил', 'agile'],
    ['канбан', 'kanban'], ['скрам', 'scrum'], ['скрамбан', 'kanban'],
    ['статик', 'statik'], ['статика', 'statik'], ['сейф', 'safe'],
    ['ютрек', 'youtrack'], ['ютрэк', 'youtrack'],
    ['джира', 'jira'], ['темпо', 'tempo'],
    ['доквижн', 'docsvision'], ['доксвижн', 'docsvision'],
    ['пмо', 'pmo'], ['тпм', 'tpm'], ['рф', 'россия'],
    ['деливери', 'delivery'], ['дискавери', 'discovery'], ['кастдев', 'custdev'],
    ['роадмап', 'roadmap'], ['родмап', 'roadmap'], ['бэклог', 'backlog'],
    ['райс', 'rice'], ['всжф', 'wsjf'], ['окр', 'okr'],
    ['сэд', 'ecm'], ['бпм', 'bpm'], ['кюа', 'qa'], ['куа', 'qa'],
    ['раси', 'raci'], ['вип', 'wip'], ['дод', 'dod'], ['дор', 'dor'],
    ['сла', 'sla'], ['сло', 'slo'], ['итсм', 'itsm'],
    ['лин', 'lean'], ['тос', 'toc'], ['бпмн', 'bpmn'],
    ['ии', 'ai'], ['нейросети', 'llm'], ['скбт', 'совкомбанк'], ['х5', 'x5'], ['икс5', 'x5'],
    ['нлмк', 'nlmk'], ['айко', 'iiko'], ['атол', 'atol'], ['нуксео', 'nuxeo'],
    ['постгис', 'postgis'], ['раг', 'rag'], ['фастапи', 'fastapi'],
    ['сишарп', 'csharp'], ['дотнет', 'net'], ['кьюдрант', 'qdrant'],
    ['амаркон', 'amarcon'], ['брендмейкер', 'brandmaker'],
    ['модуль', 'модульбанк'], ['бгр', 'bgr'], ['бжр', 'bjr'], ['биджиэр', 'bgr'], ['айкьюсофт', 'iqsoft'],
    ['букингборд', 'bookingboard'], ['дрон', 'dron'],
    ['росэлторг', 'росэлторг'], ['дипсик', 'deepseek'], ['джастаи', 'just'],
    ['фса', 'фса'], ['росаккредитация', 'фса'], ['гис', 'gis'],
    ['тцо', 'tco'], ['рои', 'roi'], ['нпв', 'npv'], ['опекс', 'opex'],
    ['отс', 'ots'], ['етс', 'ets'], ['оцр', 'ocr'], ['пдф', 'pdf'],
    ['кодар', 'кодар'], ['империя', 'империя'], ['фрайдей', 'friday'], ['пятница', 'friday'],
    ['финтех', 'fintech'], ['ритейлтех', 'retailtech'], ['мартех', 'martech'],
    ['эдтех', 'adtech'], ['лигалтех', 'legaltech'], ['мобайл', 'mobile'],
    ['прод', 'production'], ['продакшен', 'production'], ['продакшн', 'production'],
    ['кэш', 'cache'], ['апи', 'api'], ['эксплуатация', 'сопровожден']
  ]);

  const concepts = new Map([
    ['мониторинг', ['мониторинг', 'graylog', 'grafana', 'trace', 'наблюдаемост', 'лог', 'инцидент', 'crash']],
    ['наблюдаемост', ['мониторинг', 'graylog', 'grafana', 'trace', 'наблюдаемост', 'лог']],
    ['надежност', ['sla', 'slo', 'itsm', 'ppi', 'crash', 'инцидент', 'сопровожден', 'мониторинг']],
    ['стабильност', ['стабилиз', 'sla', 'slo', 'ppi', 'crash', 'инцидент', 'надежност']],
    ['бюджет', ['бюджет', 'марж', 'opex', 'roi', 'npv', 'tco', 'смет', 'финанс', 'затрат', 'издерж', 'fixed price']],
    ['экономик', ['экономик', 'марж', 'opex', 'roi', 'npv', 'tco', 'юнит', 'бюджет', 'выручк', 'прибыль']],
    ['финанс', ['экономик', 'марж', 'opex', 'roi', 'npv', 'tco', 'бюджет', 'смет', 'финанс']],
    ['марж', ['марж', 'прибыль', 'opex', 'fixed price', 'пресейл', 'экономик']],
    ['пресейл', ['presale', 'пресейл', 'смет', 'договор', 'контракт', 'fixed price', 'оценк']],
    ['переговор', ['переговор', 'договор', 'согласован', 'приемк', 'заказчик', 'стейкхолдер', 'конфликт']],
    ['делегирован', ['делегир', 'передач', 'полномоч', 'тимлид', 'лид', 'самостоятельн']],
    ['наставничеств', ['ментор', 'настав', 'people', 'ипр', 'обуч', 'развити', 'лид', '360']],
    ['менторинг', ['ментор', 'настав', 'people', 'ипр', 'обуч', 'развити', 'лид', '360']],
    ['найм', ['найм', 'техскрининг', 'онбординг', 'расширен', 'штат']],
    ['поставк', ['delivery', 'релиз', 'цикл', 'cycle time', 'lead time', 'throughput', 'поток']],
    ['антикризис', ['кризис', 'срыв', 'недовери', 'стабилиз', 'зависш', 'возврат', 'блокер']],
    ['документооборот', ['ecm', 'bpm', 'docsvision', 'документооборот', 'сэд', 'архив']],
    ['интеграц', ['api', 'xml', 'xsd', 'rest', 'mq', 'sap', 'mdm', 'adfs', 'интеграц']],
    ['безопасност', ['иб', 'безопасност', 'adfs', 'доступ', 'модерац']],
    ['тестирован', ['qa', 'тест', 'регресс', 'uat', 'пми', 'evals', 'качество']],
    ['мобильн', ['ios', 'android', 'app store', 'мобильн', 'тсд']],
    ['автоматизац', ['автоматиз', 'скрипт', 'ocr', 'pdf', 'youtrack', 'llm', 'агент']],
    ['риск', ['риск', 'резерв', 'отказ', 'сбо', 'зависимост', 'блокер']],
    ['архитектур', ['архитектур', 'бд', 'модел', 'api', 'интеграц', 'legacy', 'pim', 'mdm']]
  ]);

  const ruStem = (word) => {
    if (word.length < 5 || !/[а-я]/.test(word)) return word;
    return word.replace(/(ами|ями|иями|остью|ости|ение|ание|ого|его|ому|ему|ыми|ими|ий|ый|ой|ая|яя|ое|ее|ые|ие|ам|ям|ах|ях|ов|ев|ом|ем|ей|ую|юю|ию|ия|а|я|у|ю|е|и|ы|о)$/, '');
  };

  const clean = (text) => text
    .normalize('NFKC')
    .replace(/\u00ad/g, '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/c\s*#/g, 'csharp')
    .replace(/[–—−\-_./\\,;:()«»"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  function normalizePhrases(cleaned) {
    return cleaned
      .replace(/(^|\s)(?:pm|пи\s+эм)\s+б[оу]к(?=\s|$)/g, '$1pmbok')
      .replace(/(^|\s)(?:би\s+дж[еи]\s+эр|б\s+[гж]\s+р)(?=\s|$)/g, '$1bgr')
      .replace(/(^|\s)си\s+шарп(?=\s|$)/g, '$1csharp')
      .replace(/(^|\s)дот\s+нет(?=\s|$)/g, '$1net')
      .replace(/(^|\s)(?:икс|х)\s+5(?=\s|$)/g, '$1x5')
      .replace(/(^|\s)т\s+2(?=\s|$)/g, '$1t2')
      .replace(/(^|\s)а\s+пи(?=\s|$)/g, '$1api')
      .replace(/(^|\s)и\s+и(?=\s|$)/g, '$1ai');
  }

  const compact = (text) => clean(text).replace(/\s+/g, '');

  const index = [...document.querySelectorAll('.stage-case')].map((card) => {
    const raw = `${card.textContent} ${card.dataset.index || ''}`;
    const spaced = normalizePhrases(clean(raw));
    const stemList = spaced.split(' ').filter(Boolean).map(ruStem);
    return {
      card,
      spaced,
      joined: compact(raw),
      stems: ' ' + stemList.join(' ') + ' ',
      families: (card.dataset.families || '').split(' '),
      item: document.querySelector(`[data-case-ref="${card.id}"]`),
    };
  });

  const urlRole = new URLSearchParams(window.location.search).get('role');
  if (urlRole && [...role.options].some((o) => o.value === urlRole)) {
    role.value = urlRole;
  }

  function matchesTerm(item, term) {
    const tCompact = term.replace(/\s+/g, '');
    const mapped = synonyms.get(tCompact) || synonyms.get(term);
    if (item.spaced.includes(term) || item.joined.includes(tCompact)) return true;
    if (mapped) return item.spaced.includes(mapped) || item.joined.includes(mapped);
    const stem = ruStem(term);
    if (stem.length >= 4 && (item.spaced.includes(stem) || item.stems.includes(' ' + stem))) return true;
    if (stem.length >= 4) {
      for (const [key, list] of concepts) {
        if (stem.startsWith(key) || key.startsWith(stem)) {
          if (list.some((w) => item.spaced.includes(w) || item.stems.includes(' ' + w))) return true;
        }
      }
    }
    return false;
  }

  function updateResetButtons() {
    const active = Boolean(search.value.trim() || role.value);
    resetBtns.forEach((b) => {
      if (b.closest('#case-controls')) b.hidden = !active;
    });
  }

  function searchCases() {
    const rawQuery = search.value;
    const phrased = normalizePhrases(clean(rawQuery));
    const wholeCompact = phrased.replace(/\s+/g, '');
    const wholeMapped = synonyms.get(wholeCompact);
    const needles = phrased.split(' ').filter(Boolean);
    let visible = 0;

    for (const entry of index) {
      let queryMatch = true;
      if (needles.length > 0) {
        if (wholeMapped) {
          queryMatch = entry.spaced.includes(wholeMapped) || entry.joined.includes(wholeMapped);
        } else if (entry.joined.includes(wholeCompact)) {
          queryMatch = true;
        } else {
          queryMatch = needles.every((term) => matchesTerm(entry, term));
        }
      }
      const show = (!role.value || entry.families.includes(role.value)) && queryMatch;
      entry.card.hidden = !show;
      if (entry.item) entry.item.hidden = !show;
      if (show) visible += 1;
    }
    count.textContent = `${visible} из ${index.length}`;
    empty.hidden = visible !== 0;
    updateResetButtons();
  }

  resetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      search.value = '';
      role.value = '';
      if (location.protocol !== 'file:') {
        const url = new URL(window.location.href);
        url.searchParams.delete('role');
        window.history.replaceState(null, '', url.href);
      }
      searchCases();
      search.focus();
    });
  });

  caseControls.hidden = false;
  search.addEventListener('input', searchCases);
  role.addEventListener('change', () => {
    if (location.protocol !== 'file:') {
      const url = new URL(window.location.href);
      if (role.value) url.searchParams.set('role', role.value);
      else url.searchParams.delete('role');
      window.history.replaceState(null, '', url.href);
    }
    searchCases();
  });
  searchCases();
}
const zoom = document.querySelector('.cv-zoom');
if (zoom) {
  const pagination = document.querySelector('.pdf-pagination');
  zoom.prepend(pagination);
  const observed = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of pagination.querySelectorAll('a')) {
        if (link.hash === '#' + entry.target.id) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
    }
  }, {rootMargin: '-20% 0px -35% 0px'});
  document.querySelectorAll('.pdf-page').forEach(page => observed.observe(page));

  const pages = zoom.closest('.pdf-pages');
  let scale = 100;
  zoom.hidden = false;
  zoom.addEventListener('click', (event) => {
    const action = event.target.dataset.zoom;
    if (!action) return;
    const top = zoom.getBoundingClientRect().bottom;
    const current = [...pages.querySelectorAll('.cv-sheet')].find(el => el.getBoundingClientRect().bottom > (top + innerHeight) / 2);
    const offset = current && top - current.getBoundingClientRect().top;
    const previous = scale;
    scale = action === 'fit' ? 100 : scale + (action === 'in' ? 25 : -25);
    pages.style.setProperty('--scale', scale + '%');
    zoom.querySelector('output').value = scale + '%';
    zoom.querySelector('[data-zoom="out"]').disabled = scale <= 50;
    zoom.querySelector('[data-zoom="in"]').disabled = scale >= 300;
    if (current) {
      const target = offset > 0 ? offset * scale / previous : offset;
      window.scrollBy({top: current.getBoundingClientRect().top + target - top, behavior: 'instant'});
    }
  });
}

// Keep the full table of contents usable when scripting is disabled.
const toc = document.querySelector('.portfolio-index');
if (toc) {
  const title = toc.querySelector('h2');
  const list = toc.querySelector('ol');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.textContent = title.textContent;
  list.id = 'case-links';
  toggle.setAttribute('aria-controls', list.id);
  toggle.setAttribute('aria-expanded', 'false');
  title.replaceChildren(toggle);
  toc.classList.add('collapsible');
  toggle.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', String(toc.classList.toggle('expanded')));
  });
}

// Justification can leave oversized gaps on narrow screens. Batch geometry
// reads separately from style writes and only inspect visible paragraphs.
const prose = [...document.querySelectorAll('.reading')];
if (prose.length) {
  const range = document.createRange();
  function widestSpace(block) {
    const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
    let widest = 0;
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      for (const match of node.data.matchAll(/[ \u00a0]/g)) {
        range.setStart(node, match.index);
        range.setEnd(node, match.index + 1);
        widest = Math.max(widest, range.getBoundingClientRect().width);
      }
    }
    return widest / parseFloat(getComputedStyle(block).fontSize);
  }

  // Let the browser choose every line break. Try small tracking adjustments
  // only for loose paragraphs, retaining the best result across all lines.
  function score(block) {
    let penalty = widestSpace(block);
    const node = block.firstChild;
    if (node?.nodeType === Node.TEXT_NODE && !node.nextSibling) {
      const pair = node.data.match(/\S+\s+\S+$/u);
      if (pair) {
        range.setStart(node, pair.index + pair[0].search(/\s/) - 1);
        range.setEnd(node, node.length);
        const rects = range.getClientRects();
        if (rects.length && rects[0].top !== rects[rects.length - 1].top) penalty += 1.25;
      }
    }
    return penalty;
  }

  const cards = prose.filter(p => p.closest('.direction-card, #approach, #hero'));
  const other = prose.filter(p => !cards.includes(p));

  function measureProse() {
    const visible = other.filter(block => block.offsetWidth);
    visible.forEach(block => block.classList.remove('ragged'));
    cards.forEach(p => p.style.removeProperty('--line-tracking'));
    const trials = cards.map(p => ({p, best: score(p), spacing: ''})).filter(t => t.best > 1);
    visible.filter(p => widestSpace(p) > 1.25).forEach(p => p.classList.add('ragged'));
    for (const spacing of ['-.005em', '-.01em', '.005em', '-.015em', '.01em', '-.02em', '.015em', '.02em',
                           '-.0125em', '-.0175em']) {
      const active = trials.filter(t => t.best > 1);
      if (!active.length) break;
      active.forEach(t => t.p.style.setProperty('--line-tracking', spacing));
      for (const t of active) {
        const value = score(t.p);
        if (value < t.best) {
          t.best = value;
          t.spacing = spacing;
        }
      }
    }
    trials.forEach(t => t.p.style.setProperty('--line-tracking', t.spacing));
  }

  let pending;
  function scheduleMeasure() {
    clearTimeout(pending);
    pending = setTimeout(measureProse, 120);
  }
  document.fonts.ready.then(measureProse);
  window.addEventListener('resize', scheduleMeasure);
  if (caseControls) {
    caseControls.addEventListener('input', scheduleMeasure);
    document.querySelectorAll('[data-reset-filters]').forEach(btn => btn.addEventListener('click', scheduleMeasure));
  }
}
