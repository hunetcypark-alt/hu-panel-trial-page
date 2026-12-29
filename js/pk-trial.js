/* 정보 패널 시안(로컬 비교용 — 커밋하지 않음). dev의 실제 과정 데이터(js/pk-data.json)를 과정 패널에 채우고 현재 / 시안을 바꿔 본다 */
(async () => {
  const root = document.documentElement;
  // dev 데이터 덮어쓰기는 비교 화면(?c=)에서만. 케이스 메뉴(?dn=)·일반 화면은 프로토타입 내용 그대로 두고 모양만 입힘
  const DATA = /[?&]c=(pk|full)-/.test(performance.getEntriesByType('navigation')[0]?.name || location.href);
  const files = { long: 'pk-data', many: 'pk-data-13', empty: 'pk-data-empty', team: 'pk-data-179', mba: 'pk-data-687' };
  const load = async k => { const r = await fetch(`js/${files[k]}.json`); return r.ok ? (await r.json()).payload : null; };
  const CASES = {}; for (const k in files) CASES[k] = await load(k);
  // 원문 정리 규칙: HTML 태그·문자 코드는 걷어내고, 그림문자 머리표는 목록 구분으로 바꿈
  const ta = document.createElement('textarea'), MARK = /(?:[✒✔✅📌📍▶■●★☑]\uFE0F?|\d\uFE0F?\u20E3)\s*/gu;
  const clean = v => { if (typeof v === 'string') { ta.innerHTML = v.replace(/<br\s*\/?>|<\/(p|li|div)>/gi, '\n').replace(/<[^>]*>/g, ''); return ta.value.replace(/\s*&#?\w*$/, ''); }   // 끝에서 잘린 문자 코드도 지움
    if (Array.isArray(v)) return v.map(clean); if (v && typeof v === 'object') for (const k in v) v[k] = clean(v[k]); return v; };
  for (const k in CASES) { const c = CASES[k]; if (!c) continue; clean(c);
    for (const f of ['learningPoints', 'recommendedFor', 'learningFeatures']) if (c.detail?.[f]) c.detail[f] = c.detail[f].map(t => String(t).replace(MARK, '  1. ')); }
  if (CASES.long) { const d = structuredClone(CASES.long), ch = d.detail.curriculum[0].children[0], ls = ch.children || [];
    if (ls[0]) { const c = ls[0].contents || []; ls[0].contents = [];
      ls[0].children = [{ title: '(예시) 항: 시장을 읽는 법', contents: c.slice(0, 2), children: [{ title: '(예시) 목: 고객 유형 나누기', contents: c.slice(2, 4), children: [{ title: '(예시) 세목: 첫 만남에서 확인할 것', contents: c.slice(4) }] }] }]; }
    CASES.deep = d; }
  // 비교용 가상 케이스: dev에 없는 형태는 실제 과정(신임 팀장)을 바꿔 만듦
  if (CASES.team) { const lv = c => [...(c.contents || []), ...(c.children || []).flatMap(lv)];
    const mk = (k, fn) => { const d = structuredClone(CASES.team); fn(d.detail, d.detail.curriculum[0]); CASES[k] = d; };
    mk('cur_2lv', (X, g) => g.children.forEach(ch => { ch.contents = lv(ch).slice(0, 8); ch.children = []; }));
    mk('cur_flat', (X, g) => { g.contents = lv(g).slice(0, 14); g.children = []; });
    mk('cur_task', X => { const ex = X.curriculum.find(g => /시험/.test(g.title)); if (ex) { const c = lv(ex)[0]; ex.contents = [{ ...c, title: '중간 평가' }, { ...c, title: '최종 평가' }]; ex.children = []; }
      X.curriculum.splice(2, 0, { title: '과제', contents: [{ title: '팀 운영 계획서 작성' }, { title: '1:1 면담 기록 제출' }], children: [] }); if (X.curriculumSummary) X.curriculumSummary.hasAssignment = true; });
    mk('sale', X => { X.price = { listPrice: 120000, salePrice: 96000, discountRate: 20, free: false }; }); }
  let D = CASES[localStorage.getItem('pkCase')] || CASES.team || CASES.long, X = D.detail;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const nums = a => (a || []).join('  ').split(/(?:^|\s{2,})[1-9]\.\s*/).map(s => s.trim()).filter(Boolean);
  const hm = m => m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''}` : `${m}분`;
  const min = it => Math.max(1, Math.round((it.durationSeconds || (it.timeLimitMinutes || 0) * 60) / 60));
  const leaves = c => [...(c.contents || []), ...(c.children || []).flatMap(leaves)];
  // 추천·학습 목표: 번호·머리표·줄바꿈 어느 쪽으로 써 있어도 항목으로 나눔
  const items = a => (a || []).join('\n').replace(/(^|\s)\d{1,2}\s*[.)](?=\s|[가-힣A-Za-z'"\[(])/g, '\n').replace(/(^|\n|\s{2,}|[.요다]\s)[-·*•]\s*/g, '$1\n').split(/\n+|\s{3,}/).map(x => x.trim()).filter(x => x.length > 1);
  // 특별한 점: 덩어리로 나눈 뒤 첫 줄을 제목 후보로 봄
  const feats = a => (a || []).join('\n\n').split(/(?:^|\s)[1-9]\s*[.)]\s+|\n\s*\n|(?:^|\n)\s*\*\s*/).map(b => b.split(/\n+|\s{2,}/).map(x => x.replace(/^\s*[-·]\s*/, '').trim()).filter(Boolean)).filter(b => b.length);
  const paras = t => String(t || '').trim().split(/\n+|\s{2,}/).map(x => `<span class="tr-p">${esc(x.trim())}</span>`).join(' ');
  const more = (label, cls) => `<button type="button" class="fb-more tr-txt ${cls}">${label}${I.down}</button>`;   // 더보기 = 제품의 .fb-more 그대로
  // 강사 소개가 '現) … 前) …'로 통째로 붙어 오면 현재 / 이전 목록으로 정리 (줄 중간에서 끊긴 말은 이어 붙임). 표시가 없으면 원문 문단 그대로
  const cut = (total, base = 3) => total > base + 2 ? base : total;   // 숨길 게 1~2개면 접지 않음
  const bioHtml = t => {
    const parts = String(t || '').replace(/\s*\n\s*/g, ' ').split(/(?=[現前]\s*\))|(?=(?:現|前)\s)/).map(x => x.trim()).filter(Boolean);
    const lines = String(t || '').split(/\n+/).map(x => x.replace(/^\s*[-·•]\s*/, '').trim()).filter(Boolean);
    if (parts.filter(x => /^[現前]/.test(x)).length < 3 && lines.length >= 3) return `<div class="tr-car"><ul>${lines.map((x, i) => `<li${i >= cut(lines.length) ? ' class="tr-over"' : ''}>${esc(x)}</li>`).join('')}</ul>${lines.length > cut(lines.length) ? more(`경력 ${lines.length - 3}개 더보기`, 'tr-list') : ''}</div>`;
    if (parts.filter(x => /^[現前]/.test(x)).length < 3) return `<p class="pk-txt pk-tintro tr-clamp">${paras(t)}</p>${more('더보기', 'tr-open')}`;
    const rows = k => parts.filter(x => x.startsWith(k)).map(x => x.replace(/^[現前]\s*\)?\s*/, '').replace(/\s*[-–]\s*$/, '').replace(/\s*\/\s*/g, ' · '));
    let n = 0; const total = parts.filter(x => /^[現前]/.test(x)).length, lim = cut(total);
    const g = (label, list) => list.length ? `<p class="tr-car-h${n >= lim ? ' tr-over' : ''}">${label}</p><ul>${list.map(x => `<li${n++ >= lim ? ' class="tr-over"' : ''}>${esc(x)}</li>`).join('')}</ul>` : '';
    const h = g('현재', rows('現')) + g('이전', rows('前'));
    return `<div class="tr-car">${h}${n > lim ? more(`경력 ${n - 3}개 더보기`, 'tr-list') : ''}</div>`;
  };
  // ── 과정 외 유형의 특이 케이스 (아티클 · 카드뉴스 · 영상 · 시리즈) — dev 실데이터 ──
  const TYPE_CASES = { ar_long: '아티클', ar_bio: '아티클', ar_noauth: '아티클', cn: '카드뉴스', vd_title: '영상', vd_nodesc: '영상', vd_desc: '영상', sr_many: '시리즈', sr_one: '시리즈', sr_sk: '시리즈' };
  let T = null; const tk = localStorage.getItem('pkCase');
  if (TYPE_CASES[tk]) { const r = await fetch(`js/pk-data-${tk}.json`); if (r.ok) { T = (await r.json()).payload; const html = T.detail?.reading?.articleHtml; clean(T); if (html) T.detail.reading.articleHtml = html; T.type = TYPE_CASES[tk]; } }
  // 아티클 원문(HTML 문서 전체)은 허용한 태그만 남김 — 글꼴·스타일·스크립트·속성은 모두 버림
  const safeHtml = h => { const d = new DOMParser().parseFromString(h || '', 'text/html'); d.querySelectorAll('script,style,link,meta,title,iframe,object,embed,form,svg,noscript').forEach(x => x.remove());
    const OK = /^(P|BR|H2|H3|H4|STRONG|B|EM|I|U|UL|OL|LI|BLOCKQUOTE|IMG|SUP|HR|FIGURE|FIGCAPTION)$/;
    [...d.body.querySelectorAll('*')].reverse().forEach(el => { if (!OK.test(el.tagName)) return el.replaceWith(...el.childNodes);
      const src = el.getAttribute('src'), alt = el.getAttribute('alt'); [...el.attributes].forEach(a => el.removeAttribute(a.name));
      if (el.tagName === 'IMG') { if (!/^https:\/\//.test(src || '')) return el.remove(); el.setAttribute('src', src); el.setAttribute('alt', alt || ''); el.setAttribute('loading', 'lazy'); } });
    d.body.querySelectorAll('p,h2,h3,h4').forEach(x => { if (!x.textContent.trim() && !x.querySelector('img')) x.remove(); });
    return d.body.innerHTML.replace(/(\s*<br>\s*){3,}/g, '<br><br>'); };
  // 회차 제목 앞에 반복되는 [[시리즈명]][분류] 머리말은 목록에서 뺌 (전체 제목은 마우스를 올리면 보임)
  const shortTitle = t => { let x = String(t || '').trim(); while (x[0] === '[') { let d = 0, k = 0; for (; k < x.length; k++) { if (x[k] === '[') d++; else if (x[k] === ']' && !--d) break; } if (k >= x.length - 1) break; x = x.slice(k + 1).trim(); } return x || t; };
  document.addEventListener('click', e => { const t = e.target.closest?.('.tr-epmore'); if (!t) return; e.stopPropagation(); const box = t.parentElement, open = !box.classList.contains('tr-open-all'); box.classList.toggle('tr-open-all', open);
    t.firstChild.textContent = open ? '접기' : `${box.querySelectorAll('.tr-over').length}개 더보기`; }, true);
  // 구매 완료 · 멤버십 같은 회원 상태 문구는 앱 값을 그대로 둠 (dev 가격으로 덮지 않음)
  const kept = el => /구매 완료|무료\(멤버십\)/.test(el.textContent);
  const fillType = b => {
    if (!T || !b || b.querySelector('[data-real]')) return;
    const q = s => b.querySelector(s), X = T.detail || T, type = T.type, secOf = sel => q(sel)?.closest('.pk-s');
    const is = type === '아티클' ? q('.ar-body') : type === '카드뉴스' ? q('.cnv') : type === '영상' ? q('.pk-media.vp') : q('.pk-eps:not(.vsr)');
    const title = q('.pk-t'); if (!is || !title) return;
    title.dataset.real = 1; title.textContent = T.title; title.classList.add('tr-2'); title.title = T.title;
    const cat = (T.categories || [])[0], cp = q('.pk-cat'); if (cp) cp.innerHTML = cat ? [cat.parentCategoryName, cat.categoryName].filter(Boolean).map(c => `<button>${esc(c)}</button>`).join('<i>›</i>') : '';
    b.querySelectorAll('.pk-media:not(.pk-ar) .th img, .pk-media.pk-ar .th img').forEach(i => { if (T.thumbnailUrl) i.src = T.thumbnailUrl; });
    const meta = q('.pk-meta'), price = q('.pk-price'), ins = T.instructors || [];
    const sk = X.skills || [], tagsOld = q('.pk-tags');
    if (tagsOld) { const tag = tagsOld.querySelector('.sk-tag');
      if (sk.length && tag) { const ti = tag.querySelector('svg')?.outerHTML || '', st = tag.getAttribute('style') || '', tags = document.createElement('div'); tags.className = 'tr-tags'; tagsOld.replaceWith(tags);
        tags.innerHTML = sk.map((s, i) => `<button class="sk-tag${i >= 6 ? ' tr-hide' : ''}" style="${st}">${ti}<em>${esc(s.nameKor)}</em>${s.point ? `<small>+${s.point}pt</small>` : ''}</button>`).join('') + (sk.length > 6 ? `<button type="button" class="ft-more tr-more-sk">+${sk.length - 6}개 더보기</button>` : ''); }
      else tagsOld.closest('.pk-s').remove(); }
    q('.pk-core')?.closest('.pk-s').remove();   // 과정이 아닌 콘텐츠는 핵심 요약 데이터가 없음
    b.querySelectorAll('.pk-inc,#pkInc').forEach(x => x.remove()); q('.pk-eps.vsr')?.closest('.pk-s').remove();
    b.querySelectorAll('.rv,.cmt-why,.cmt-sod').forEach(x => x.remove()); b.querySelectorAll('.cmt-in').forEach(c => { const s = c.closest('.pk-s'); s?.querySelectorAll('.fb-more,.more').forEach(x => x.remove()); const n = s?.querySelector('.lbl small'); if (n) n.textContent = '0개'; const ta = c.querySelector('textarea'); if (ta) ta.placeholder = type === '시리즈' ? '아직 댓글이 없어요' : '첫 댓글을 남겨보세요'; });
    const person = q('.pk-prof')?.closest('.pk-s');
    if (person) { if (ins.length) { const lab = person.querySelector('.lbl').textContent; person.innerHTML = `<div class="lbl">${lab}</div>` + ins.map(I => `<div class="tr-ins"><div class="prof pk-prof">${I.profileImageUrl ? `<img class="av" src="${esc(I.profileImageUrl)}" alt="">` : `<span class="av">${esc(I.name[0])}</span>`}<div><b class="tr-1">${esc(I.name)} ${esc(I.position || '')}</b><p class="tr-1">${esc(I.affiliation || '')}</p></div></div>${I.bio ? `<div class="tr-bio">${bioHtml(I.bio)}</div>` : ''}</div>`).join(''); } else person.remove(); }
    const intro = q('.pk-txt:not(.pk-tintro)')?.closest('.pk-s'), text = T.description?.trim() || String(T.summary || '').replace(/#\S+/g, '').trim();
    if (intro && (type === '영상' || type === '시리즈')) { if (text) { const el = intro.querySelector('.pk-txt'); el.classList.add('tr-clamp', 'tr-type'); el.innerHTML = paras(text); if (text.length > 160) el.insertAdjacentHTML('afterend', more('더보기', 'tr-open')); } else intro.remove(); }
    if (type === '아티클') { if (meta) meta.innerHTML = [ins[0]?.name && esc(ins[0].name), X.durationMinutes && `약 ${X.durationMinutes}분`, X.viewCount != null && `조회 ${X.viewCount.toLocaleString()}`].filter(Boolean).join('<i></i>');
      const sum = q('.ar-sum'), lines = String(T.summary || '').split(/\n+/).map(x => x.trim()).filter(Boolean); if (sum) { if (lines.length) sum.innerHTML = `<b>요약</b><ul>${lines.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`; else sum.remove(); }
      const lock = is.querySelector('.pk-lock, [data-trial], [data-goms]'), tail = lock && [...is.children].find(c => c === lock || c.contains(lock));
      is.classList.add('tr-art'); is.innerHTML = safeHtml(X.reading?.articleHtml); if (tail && X.membershipOnly) { [...is.children].slice(4).forEach(x => x.remove()); is.append(tail); }
      q('.pk-media.pk-ar')?.remove(); }
    if (type === '카드뉴스') { const urls = X.reading?.cardNewsImageUrls || [], n = X.cardNewsTotalCount || urls.length, v = is.querySelector('.cnv-v'), fs = v.querySelector('.cnv-fs');
      v.querySelectorAll('.cnv-s').forEach(x => x.remove()); urls.forEach((u, i) => fs.insertAdjacentHTML('beforebegin', `<div class="cnv-s${i ? '' : ' on'}"><img src="${esc(u)}" alt="카드 ${i + 1}"></div>`));
      is.dataset.n = is.dataset.free = urls.length; const no = is.querySelector('.cnv-n'); if (no) no.innerHTML = `<b>1</b> / ${n}`; if (meta) meta.textContent = `총 ${n}장`; }
    if (type === '영상') { const m = Math.max(1, Math.round((X.runningTimeSec || (X.durationMinutes || 0) * 60) / 60)); if (meta) meta.textContent = `${m}분`; const t = q('.vp-tag'); if (t && !/미리보기/.test(t.textContent)) t.textContent = `${m}:00`;
      if (price && !kept(price)) price.innerHTML = X.price?.salePrice ? `${X.price.salePrice.toLocaleString('ko-KR')}원` : X.membershipOnly ? '<span class="pk-mo">멤버십 전용</span>' : '무료'; }
    if (type === '시리즈') { const eps = X.episodes || [], N = X.episodeCount || eps.length, min = Math.round((X.totalDurationSeconds || 0) / 60); if (meta) meta.innerHTML = `${N}편<i></i>총 ${hm(min)}`;
      // 커리큘럼과 같은 채운 박스 · 안쪽 스크롤 없이 5개 + 더보기 · 시간 표시
      is.classList.remove('lng'); is.classList.add('tr-eps'); const len = t => t >= 60 ? hm(Math.round(t / 60)) : t ? '1분' : '';
      is.innerHTML = eps.map((e, i) => `<div class="pk-ep-r${i >= cut(eps.length, 5) ? ' tr-over' : ''}"><span class="num">${i + 1}</span><button type="button" class="pk-ep-t" title="${esc(e.title)}">${esc(shortTitle(e.title))}</button><small class="num">${len(e.durationSeconds)}</small></div>`).join('') + (eps.length > cut(eps.length, 5) ? more(`${eps.length - 5}개 더보기`, 'tr-epmore') : '');
      const c = is.closest('.pk-s').querySelector('.lbl small'); if (c) c.textContent = `${N}개`; }
    // 댓글: 실데이터에는 없으므로 예시 댓글 · 개수 · 더보기를 모두 비움
    const cm = b.querySelector('#pkCmt'); if (cm) { cm.querySelectorAll('.rv,.fb-more,.pk-note,.cmt-epd').forEach(x => x.remove()); const h = cm.querySelector('.lbl'); if (h) h.innerHTML = '<span>댓글 <small>0개</small></span>'; if (!cm.querySelector('.tr-empty')) cm.insertAdjacentHTML('beforeend', `<p class="tr-empty">${cm.querySelector('.cmt-in') ? '첫 댓글을 남겨보세요' : '아직 댓글이 없어요'}</p>`); }
  };
  // 데이터가 없어 지운 구역의 탭도 지움 (탭 줄은 앱이 나중에 만들어 따로 처리)
  const dropTabs = () => document.querySelectorAll('[data-pktab-go],[data-dtab-go]').forEach(x => { const t = x.textContent.trim(); if (/^댓글 \d/.test(t) && t !== '댓글 0') x.textContent = '댓글 0'; }) || document.querySelectorAll('[data-pktab-go="inc"],[data-dtab-go="inc"]' + ((T.instructors || []).length ? '' : ',[data-pktab-go="tch"],[data-dtab-go="tch"]')).forEach(x => x.remove());
  // 핵심 요약 세 묶음 (패널 · 크게 보기 · 케이스 모아보기가 같이 씀)
  const coreGroups = (X, ci) => {
    const group = (i, title, items, html, cls = '') => items.length ? `<div><b>${ci[i] || ''}${title}</b><ol class="${cls}">${items.map((t, j) => `<li${j >= cut(items.length) ? ' class="tr-over"' : ''}>${html(t)}</li>`).join('')}</ol>${items.length > cut(items.length) ? more(`${items.length - 3}개 더보기`, 'tr-list') : ''}</div>` : '';
    return group(0, '이런 것들을 배울 수 있어요', items(X.learningPoints), esc) + group(1, '이런 분들에게 추천해요', items(X.recommendedFor), esc)
      + group(2, '이런 점이 특별해요', feats(X.learningFeatures), ([h, ...r]) => r.length && h.length <= 40 ? `<strong>${esc(h)}</strong><span>${esc(r.join(' '))}</span>` : `<span class="tr-plain${[h, ...r].join(' ').length <= 90 ? ' tr-short' : ''}">${esc([h, ...r].join(' '))}</span>`, 'tr-feat');
  };
  // 핵심 요약 모아보기: 케이스별로 이 구역만 늘어놓음
  if (localStorage.getItem('pkCase') === 'core') {
    const L = await (await fetch('js/pk-core-cases.json')).json(), ci = PK_CORE_IC.map(x => x);
    for (const c of L) { clean(c); for (const f of ['learningPoints', 'recommendedFor', 'learningFeatures']) c[f] = (c[f] || []).map(t => String(t).replace(MARK, '  1. ')); }
    const g = document.createElement('div'); g.id = 'coregal';
    g.innerHTML = L.map((c, i) => { const gs = coreGroups(c, ci); return `<section><header><b>${i + 1}. ${esc(c.name)}</b><small>${esc([c.note, c.count ? `dev ${c.count.toLocaleString()}건` : ''].filter(Boolean).join(' · '))}</small><em>${esc(c.title)}</em></header><article class="dtp">${gs ? `<div class="pk-s"><div class="lbl">핵심 요약</div><div class="pk-core">${gs}</div></div>` : '<p class="cg-none">구역을 감춰요</p>'}</article></section>`; }).join('');
    document.body.appendChild(g);
    const force = () => { if (root.dataset.pktrial !== 'new') root.dataset.pktrial = 'new'; if (!('pktl' in root.dataset)) root.dataset.pktl = ''; };
    force(); new MutationObserver(force).observe(root, { attributes: true });
  }
  const fill = () => { if (!DATA) return; if (T) { dropTabs(); fillType(document.querySelector('aside.peek .pk-b')); fillType(document.querySelector('article.dtp')); return; } fillOne(document.querySelector('aside.peek .pk-b')); fillOne(document.querySelector('article.dtp')); };   // 정보 패널 · 크게 보기 같은 내용
  const fillOne = b => {
    if (!b || b.querySelector('[data-real]') || !b.querySelector('.pk-cc') || !b.querySelector('.pk-sum')) return;
    const q = s => b.querySelector(s), secOf = sel => q(sel)?.closest('.pk-s');
    const sIntro = secOf('.pk-txt'), sSk = secOf('.pk-tags'), sCore = secOf('.pk-core'), sCur = secOf('.pk-cc'), sIns = secOf('.pk-prof'), sCert = secOf('.pk-cert'), sRv = secOf('.cmt-in') || secOf('.rv');
    q('.pk-sum').dataset.real = 1;
    if ((D.reviewCount || 0) < 5) b.querySelectorAll('.pk-meta').forEach(m => { if (/리뷰/.test(m.textContent)) m.remove(); });   // 정책: 리뷰 5개 미만이면 평점 감춤
    const img = q('.pk-media img'); if (img && D.thumbnailUrl) img.src = D.thumbnailUrl;
    const cat = (D.categories || [])[0];
    q('.pk-cat').innerHTML = cat ? [cat.parentCategoryName, cat.categoryName].filter(Boolean).map(c => `<button>${esc(c)}</button>`).join('<i>›</i>') : '';
    q('.pk-t').textContent = D.title; q('.pk-t').classList.add('tr-2');
    const sum = q('.pk-sum'), ics = [...sum.querySelectorAll('svg')].map(s => s.outerHTML);
    sum.innerHTML = [['학습 방식', X.deliveryMode === 'ONLINE' ? '온라인' : '', 0], ['수강 기간', X.learningPeriod?.unlimited ? '기간 제한 없음' : X.learningPeriod?.durationDays ? `${X.learningPeriod.durationDays}일` : '', 1], ['학습 분량', X.totalDurationMinutes ? `총 ${hm(X.totalDurationMinutes)}` : '', 2], ['수료', X.certificate?.issuable ? '수강확인서' : '', 4]].filter(r => r[1]).map(([k, v, i]) => `<span data-k="${k}">${ics[i] || ''}${v}</span>`).join('');
    if (!kept(q('.pk-price'))) q('.pk-price').innerHTML = X.price?.discountRate > 0 && X.price.discountRate < 100 ? `<b class="tr-rate">${X.price.discountRate}%</b> <b>${X.price.salePrice.toLocaleString('ko-KR')}원</b> <del>${X.price.listPrice.toLocaleString('ko-KR')}원</del>` : `<b>${(X.price?.salePrice || 0).toLocaleString('ko-KR')}원</b>`;
    b.querySelectorAll('.pills .pill').forEach(x => { if (/^리뷰/.test(x.textContent)) x.textContent = `리뷰 ${D.reviewCount || 0}`; });

    const text = D.description?.trim() || String(D.summary || '').replace(/#\S+/g, '').trim();
    if (text) { const el = sIntro.querySelector('.pk-txt'); el.classList.add('tr-clamp', 'tr-read'); el.innerHTML = paras(text); el.insertAdjacentHTML('afterend', more('더보기', 'tr-open')); } else sIntro.remove();

    const sk = X.skills || [];
    if (sk.length) {
      const old = sSk.querySelector('.pk-tags'), tag = old.querySelector('.sk-tag'), ti = tag.querySelector('svg')?.outerHTML || '', st = tag.getAttribute('style') || '';
      const tags = document.createElement('div'); tags.className = 'tr-tags'; old.replaceWith(tags);   // 앱의 .pk-tags 자동 접기와 겹치지 않게 새 상자로
      tags.innerHTML = sk.map((s, i) => `<button class="sk-tag${i >= 6 ? ' tr-hide' : ''}" style="${st}">${ti}<em>${esc(s.nameKor)}</em><small>+${s.point}pt</small></button>`).join('') + (sk.length > 6 ? `<button type="button" class="ft-more tr-more-sk">+${sk.length - 6}개 더보기</button>` : '');
    } else sSk.remove();

    const core = sCore.querySelector('.pk-core'), ci = [...core.querySelectorAll(':scope>div>b svg')].map(s => s.outerHTML);
    const gs = coreGroups(X, ci);
    if (gs) core.innerHTML = gs; else sCore.remove();

    const cur = X.curriculum || [];
    if (cur.length) {
      const cc = sCur.querySelector('.pk-cc'), down = cc.querySelector('summary svg')?.outerHTML || '', play = cc.querySelector('.pk-ci')?.innerHTML || '', locked = !!cc.querySelector('li em');   // 앱이 '미리보기'를 붙였으면 = 볼 권한 없음
      const row = (it, i) => `<li${i >= 10 ? ' class="tr-over"' : ''}><span class="pk-ci">${play}</span><span class="cc-nm">${esc(it.title)}</span><span class="cur-r"><small>${it.durationSeconds || it.timeLimitMinutes ? `${min(it)}분` : ''}</small></span></li>`;
      // 장 › 절 › 항 … 몇 단계든: 1단계 = 번호, 2단계 = 작은 점(1.1), 3단계부터는 '상위 › 하위' 한 줄 (들여쓰기는 두 단계까지만)
      const chap = (c, n) => { const all = leaves(c); let k = 0;
        const rows = list => list.length ? `<ul>${list.map(it => row(it, k++)).join('')}</ul>` : '';
        const head = (t, lv, no) => `<p class="cc-sec cc-l${lv}${k >= 10 ? ' tr-over' : ''}">${no ? `<em>${no}</em>` : ''}${esc(t)}</p>`;
        const walk = (x, depth, trail, no) => {
          const kids = x.children || [], same = !kids.length && (x.contents || []).length === 1 && x.contents[0].title === x.title;   // 제목이 같은 강의 1개 = 한 줄로
          if (same) { const h = rows(x.contents); return depth === 1 ? h.replace('<span class="cc-nm">', `<span class="cc-nm"><em class="cc-no">${n + 1}.${no}</em>`) : h; }
          const names = depth ? [...trail, x.title] : trail;
          const own = depth === 1 ? head(x.title, 1, `${n + 1}.${no}`) : depth > 1 && (x.contents || []).length ? head(names.slice(1).join(' › '), 2) : '';
          return own + rows(x.contents || []) + kids.map((y, i) => walk(y, depth + 1, names, i + 1)).join('');
        };
        const body = walk(c, 0, [], 0);
        return `<details class="cc-ch${n >= 5 ? ' tr-over' : ''}"${n ? '' : ' open'}><summary><b>${esc(c.title)}</b><small>${all.length}개 · ${hm(all.reduce((a, it) => a + min(it), 0))}</small>${down}</summary><div class="cc-bd">${body}${all.length > 10 ? more(`${all.length - 10}개 더보기`, 'tr-list') : ''}</div></details>`; };
      // 정책 §3-3: 학습유형(학습 · 시험 · 과제 · 설문조사…)마다 CMS 이름 + 개수, CMS 순서 그대로. 묶어서 끝에 모으지 않음
      cc.innerHTML = cur.map(g => { const chs = g.children || [], list = leaves(g);
        const body = chs.length && !/시험|과제|설문/.test(g.title) ? chs.map(chap).join('') + (chs.length > 5 ? more(`챕터 ${chs.length - 5}개 더보기`, 'tr-list tr-chmore') : '')
          : `<div class="cc-ch cc-nt"><ul>${list.map((it, i) => row(it, i)).join('')}</ul>${list.length > 10 ? more(`${list.length - 10}개 더보기`, 'tr-list') : ''}</div>`;
        return `<div class="cc-g"><p class="cc-gl">${esc(g.title)}<small>${list.length}개</small></p>${body}</div>`; }).join('');
      if (locked) cc.querySelectorAll('li').forEach((li, n) => {
        if (n === 0) { li.classList.add('tr-pv'); li.querySelector('.cur-r').insertAdjacentHTML('afterbegin', '<em>미리보기</em>'); return; }
        li.classList.add('tr-lock'); li.setAttribute('aria-disabled', 'true');
        li.querySelector('.pk-ci').innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="잠금"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
      });
      const cs = sCur.querySelector('.pk-cur-sum'); if (cs) cs.innerHTML = [...(cur.length ? cur.map(g => `${esc(g.title)} ${leaves(g).length}개`) : [`${X.curriculumSummary.contentCount}개 콘텐츠`]), hm(X.totalDurationMinutes), X.deliveryMode === 'ONLINE' ? '온라인' : '', X.curriculumSummary.hasExam && !cur.some(g => /시험/.test(g.title)) ? '시험 포함' : '', X.curriculumSummary.hasAssignment && !cur.some(g => /과제/.test(g.title)) ? '과제 포함' : ''].filter(Boolean).join('<i></i>');
    } else sCur.remove();

    const ins = D.instructors || [];
    if (ins.length) {
      const prof = sIns.querySelector('.pk-prof'), av = prof.querySelector('img').src;
      sIns.querySelectorAll('.pk-prof,.pk-tintro').forEach(x => x.remove());
      const nl = sIns.querySelector('.lbl small'); if (nl) { if (ins.length > 1) nl.textContent = `${ins.length}명`; else nl.remove(); }   // 인원 표시는 실제 강사 수
      sIns.insertAdjacentHTML('beforeend', ins.map((I, i) => `<div class="tr-ins${i >= 3 ? ' tr-over' : ''}"><div class="prof pk-prof"><img class="av" src="${esc(I.profileImageUrl || av)}" alt=""><div><b class="tr-1">${esc(I.name)} ${esc(I.position || '')}</b><p class="tr-1">${esc(I.affiliation || '')}</p></div></div>${I.bio ? `<div class="tr-bio">${bioHtml(I.bio)}</div>` : ''}</div>`).join('') + (ins.length > 3 ? more(`<span class="tr-avs">${ins.slice(3, 6).map(I => `<img src="${esc(I.profileImageUrl || av)}" alt="">`).join('')}</span>강사 ${ins.length - 3}명 더 보기`, 'tr-list tr-insmore') : ''));
    } else sIns.remove();

    const rules = X.certificate?.issuable ? (X.certificate.criteria || []) : [];
    const RULE = { PROGRESS: '진도율', EXAM: '시험', FINAL_EXAM: '최종 시험', TOTAL_SCORE: '총점' };
    if (rules.length) { const box = sCert.querySelector('.pk-cert'), icon = box.querySelector('svg')?.outerHTML || ''; box.innerHTML = `${icon}<p><b>발급 조건</b>${rules.map(r => `${RULE[r.targetType] || RULE[r.ruleType] || '평가'} ${r.thresholdValue}${r.thresholdUnit === 'PERCENT' ? '%' : '점'} 이상`).join(' · ')}<small>이 과정을 이수하면 수강확인서를 받을 수 있어요</small></p>`; } else sCert.remove();

    if (sRv) { sRv.querySelectorAll('.rv,.cmt-why,.cmt-sod,.fb-more,.more').forEach(x => x.remove());   // 리뷰 목록을 비웠으니 '더보기 5 / N'도 같이 뺌
    sRv.querySelector('.lbl>span').innerHTML = `리뷰 <small>${D.reviewCount || 0}개</small>`; const ta = sRv.querySelector('[data-cin]');   // 리뷰 0개: 떠 있는 안내 문구 대신 입력칸 안에서 알려줌
      if (ta) ta.placeholder = '10자 이상 남겨 주세요';
      if (!D.reviewCount && !sRv.querySelector('.tr-empty')) sRv.insertAdjacentHTML('beforeend', '<p class="tr-empty">아직 리뷰가 없어요</p>'); }   // 리뷰 정책 §5: 0개면 빈 상태 표시
    const sRec = b.querySelector('[data-recs]'), recs = D.recs || [];
    if (b.matches('article.dtp')) { /* 크게 보기의 추천은 앱의 카드 줄 그대로 */ } else if (sRec && recs.length) {
      sRec.querySelectorAll('.pk-mini,.fb-more').forEach(x => x.remove());
      sRec.insertAdjacentHTML('beforeend', recs.map((r, i) => `<button type="button" class="pk-mini tr-rec${i >= 4 ? ' tr-over' : ''}"><div class="th ok"><img src="${esc(r.thumb)}" alt="">${r.min ? `<em>${hm(r.min)}</em>` : ''}</div><span><b>${esc(r.title)}</b><small>${esc(r.cat || '')}${r.reviews > 0 && r.rating ? ` · ★ ${Number(r.rating).toFixed(1)} (${r.reviews})` : ''}</small>${r.price != null ? `<strong>${r.price ? `${r.price.toLocaleString('ko-KR')}원` : '무료'}</strong>` : ''}</span></button>`).join('') + (recs.length > 4 ? more(`${recs.length - 4}개 더보기`, 'tr-list') : ''));
    }   // dev에 추천 값이 없으면 앱의 추천을 그대로 둠 (정책 §2-6: 채울 것이 있으면 노출)
    // 탈잉형: 머리의 라벨·값 표 + 탭 위 체크 요약 상자 (다른 안에서는 CSS로 숨김)
    const facts = [['콘텐츠 유형', '과정'], ['학습 방식', { ONLINE: '온라인', OFFLINE: '오프라인', HYBRID: '하이브리드' }[X.deliveryMode] || ''], ['수강 기간', X.learningPeriod?.unlimited ? '기간 제한 없음' : X.learningPeriod?.durationDays ? `${X.learningPeriod.durationDays}일` : ''], ['학습 분량', X.totalDurationMinutes ? hm(X.totalDurationMinutes) : ''], ['난이도', { BEGINNER: '입문', ELEMENTARY: '초급', INTERMEDIATE: '중급', ADVANCED: '고급' }[X.difficultyLevel] || ''], ['수료', X.certificate?.issuable ? '수강확인서' : '']].filter(r => r[1]);
    q('.pk-price').insertAdjacentHTML('afterend', `<dl class="tr-facts">${facts.map(([k, v]) => `<div>${ics[{ '학습 방식': 0, '수강 기간': 1, '학습 분량': 2, '난이도': 3, '수료': 4 }[k]] || ''}<dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`);
    const lp = items(X.learningPoints), anchor = b.querySelector(':scope > .pk-tabs, :scope > .dtp-tabs') || b.querySelector(':scope > .pk-s');
    // 과정 요약 박스는 뺌 — 배울 수 있어요는 핵심 요약에서 보여줌
    // 시안 위계: 한 줄 요약 → 배우는 것(주인공) → 나머지는 접기
    const price = X.price?.salePrice || 0;
    const sb = b.matches('article.dtp') && document.querySelector('.dt-sb-t'); if (sb) sb.textContent = D.title;
    if (!kept(q('.pk-price')) && !q('.pk-price .tr-rate')) q('.pk-price').innerHTML = `<b class="tr-old">${price.toLocaleString('ko-KR')}원</b><b class="tr-new">${price ? `${price.toLocaleString('ko-KR')}원` : '무료'}</b>`;
    const sm = String(D.summary || '').split('#')[0].trim();
    const sents = sm ? (sm.match(/[^.!?]+[.!?]+/g) || [sm]).map(x => x.replace(/^[\s*·\-]+/, '').trim()) : [];
    const lead = sents.length ? (sents[1] && (sents[0] + sents[1]).length <= 90 ? sents[0] + ' ' + sents[1] : sents[0]) : '';
    if (sIntro.isConnected) {
      if (lead) sIntro.querySelector('.lbl').insertAdjacentHTML('afterend', `<p class="tr-lead tr-new">${esc(lead)}</p>`);
      const bt = sIntro.querySelector('.tr-open'); if (bt) bt.innerHTML = '과정 소개 전체 보기' + I.down;
    }
    const md = b.querySelector('.pk-media'), im = md?.querySelector('img'); if (im) { md.style.setProperty('--tr-cover', `url("${im.getAttribute('src')}")`); b.style.setProperty('--tr-cover', `url("${im.getAttribute('src')}")`); }   // 제안: 표지 색 번짐 = 썸네일을 흐리게
    requestAnimationFrame(() => b.querySelectorAll('.tr-clamp').forEach(el => { if (!el.classList.contains('tr-read') && el.scrollHeight <= el.clientHeight + 2 && root.dataset.pktrial === 'new') el.nextElementSibling?.classList.add('tr-none'); }));
  };
  document.addEventListener('click', e => {
    const sk = e.target.closest(':is(aside.peek, article.dtp) .tr-more-sk');
    if (sk) { e.stopPropagation(); const box = sk.parentElement, open = sk.getAttribute('aria-expanded') !== 'true';   // 버튼 하나가 더보기 ↔ 접기
      box.querySelectorAll(open ? '.tr-hide' : '.tr-shown').forEach(x => { x.classList.toggle('tr-hide', !open); x.classList.toggle('tr-shown', open); });
      sk.setAttribute('aria-expanded', open); sk.textContent = open ? '접기' : `+${box.querySelectorAll('.tr-hide').length}개 더보기`;
      if (!open) box.closest('.pk-s').scrollIntoView({ block: 'nearest' }); return; }
    const t = e.target.closest(':is(aside.peek, article.dtp) .tr-txt'); if (!t) return;
    e.stopPropagation(); e.preventDefault();
    const box = t.classList.contains('tr-open') ? t.previousElementSibling : t.parentElement, on = box.classList.toggle('tr-all');
    if (on) t.dataset.t = t.innerHTML;
    t.innerHTML = on ? '접기' + I.down : t.dataset.t; t.setAttribute('aria-expanded', on);
  }, true);
  new MutationObserver(fill).observe(document.body, { childList: true, subtree: true });
  // 글이 잘리지 않으면 '더보기'를 숨김 (화면 폭에 따라 다름)
  const trim = () => document.querySelectorAll(':is(aside.peek,article.dtp) .pk-txt.tr-clamp:not(.tr-all)+.fb-more.tr-open').forEach(b => { const t = b.previousElementSibling; if (!t.clientHeight) return; const h = t.scrollHeight <= t.clientHeight + 2; if (b.hidden !== h) { b.hidden = h; b.style.display = h ? 'none' : ''; } });
  if (DATA) setInterval(trim, 500);
  // 맨 위에서는 닫기 줄을 투명하게, 스크롤하면 글래스
  document.addEventListener('scroll', e => { const b = e.target; if (b.classList?.contains('pk-b')) b.closest('aside.peek')?.classList.toggle('tr-scrolled', b.scrollTop > 8); }, true);
  setInterval(() => document.querySelectorAll('aside.peek').forEach(a => { const b = a.querySelector('.pk-b'); if (b) a.classList.toggle('tr-scrolled', b.scrollTop > 8); }), 300);   // 스크롤된 채로 열리는 화면도 흰 바탕
  // 정보 패널 상단 글래스: 표지를 흐리게 깔 수 있게 주소를 넘겨 줌
  setInterval(() => { const m = document.querySelector('aside.peek .pk-b>.pk-media:not(.pk-ar)'), i = m?.querySelector('img'); if (!i?.src) return; const v = `url("${i.src}")`; if (m.style.getPropertyValue('--tr-th') !== v) m.style.setProperty('--tr-th', v); }, 500);
  setInterval(() => { if (DATA && T) return; document.querySelectorAll('aside.peek [data-pktab-go], article.dtp [data-dtab-go]').forEach(t => { if (t.textContent !== '소개' || t.dataset.tr || !t.closest('aside.peek, article.dtp')?.querySelector('.pk-cc')) return; t.textContent = '과정 소개';
    const c = t.cloneNode(); c.textContent = '커리큘럼'; c.dataset.tr = 'cur'; c.classList.remove('on'); c.removeAttribute('data-pktab-go'); c.removeAttribute('data-dtab-go'); c.setAttribute('aria-selected', 'false'); t.after(c); }); }, 300);
  document.addEventListener('click', e => { const c = e.target.closest?.('[data-tr="cur"]'); if (!c) return; e.stopPropagation(); const sec = c.closest('aside.peek, article.dtp')?.querySelector('.pk-cc')?.closest('.pk-s'); if (sec) { sec.style.scrollMarginTop = '96px'; sec.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, true);
  setInterval(() => { const sb = document.querySelector('.dt-sb'); if (!DATA || !sb || T || sb.dataset.tr) return; sb.dataset.tr = 1;
    const img = sb.querySelector('.dt-sb-th img'), price = sb.querySelector('.dt-sb-p'), c = sb.querySelector('.dt-sb-c'), n = X.price?.salePrice || 0;
    if (img && D.thumbnailUrl) { img.src = D.thumbnailUrl; img.alt = D.title; }
    if (price && !/구매 완료|멤버십/.test(price.textContent)) price.textContent = n ? `${n.toLocaleString('ko-KR')}원` : '무료';
    if (c) c.innerHTML = `${c.querySelector('.pk-ty')?.outerHTML || ''}<span>${X.learningPeriod?.unlimited ? '기간 제한 없음' : `${X.learningPeriod?.durationDays || ''}일`}</span><span>총 ${hm(X.totalDurationMinutes || 0)}</span>`; }, 500);
  const bar = document.createElement('div'); bar.className = 'pk-sw';
  bar.innerHTML = '<button type="button" data-v="now">현재</button><button type="button" data-v="tl">시안</button><select aria-label="콘텐츠 유형"><option value="과정">과정</option><option value="영상">영상</option><option value="아티클">아티클</option><option value="카드뉴스">카드뉴스</option><option value="시리즈">시리즈</option></select>';
  const sel = bar.querySelector('select');
  // 유형을 고르면 지금 목록에서 그 유형의 첫 카드를 정보 패널로 엶
  sel.addEventListener('change', () => { const c = document.querySelector(`.sec .card.ty-${sel.value}[data-go]`); if (c) c.click(); });
  document.addEventListener('click', e => { const t = e.target.closest?.('.card[data-go]')?.className.match(/ty-(\S+)/)?.[1]; if (t) sel.value = t; }, true);
  const set = v => { if (v !== 'now') v = 'tl';   // 시안은 하나 (예전에 저장된 값도 여기로)
    root.dataset.pktrial = ['pro', 'mu', 'tl'].includes(v) ? 'new' : v; root.toggleAttribute('data-pkpro', v === 'pro' || v === 'tl'); root.toggleAttribute('data-pktl', v === 'tl'); root.toggleAttribute('data-pkmu', v === 'mu'); bar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); };
  bar.addEventListener('click', e => { e.stopPropagation(); const x = e.target.closest('button'); if (x) set(x.dataset.v); });
  // 표지 글래스: 콘텐츠 유형과 상관없이 썸네일(또는 영상 포스터)을 넘겨줌
  const cover = () => document.querySelectorAll('aside.peek .pk-media').forEach(md => {
    const im = md.querySelector('img'), v = md.querySelector('video'), src = im?.getAttribute('src') || v?.getAttribute('poster') || md.querySelector('[style*="background-image"]')?.style.backgroundImage.match(/url\(["']?(.*?)["']?\)/)?.[1];
    const pb = md.parentElement; if (pb?.classList.contains('pk-b')) md.closest('aside').style.setProperty('--tr-pad', getComputedStyle(pb).paddingLeft);   // 끝까지 넓힐 때 쓰는 패널 좌우 여백
    if (!src) return; const val = `url("${new URL(src, location.href).href}")`;
    if (md.style.getPropertyValue('--tr-cover') !== val) md.style.setProperty('--tr-cover', val);
  });
  // 다른 콘텐츠로 바꿔 열면 맨 위인데도 '스크롤됨' 표시가 남아 상단에 흰 띠가 생겨서 지움
  new MutationObserver(() => document.querySelectorAll('aside.peek.scrolled').forEach(a => { if (!a.querySelector('.pk-b')?.scrollTop) a.classList.remove('scrolled'); })).observe(document.body, { childList: true, subtree: true });
  new MutationObserver(cover).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'poster'] });
  // 정보 패널 맨 위로 버튼 (시안들에서만 · 400px 넘게 내리면 보임 — 목록 버튼과 같은 모양·기준)
  document.addEventListener('scroll', e => {
    const pb = e.target; if (!pb.classList?.contains('pk-b')) return;
    const a = pb.closest('aside.peek'); if (!a) return;
    let t = a.querySelector(':scope > .tr-top');
    if (!t) {
      t = document.createElement('button'); t.type = 'button'; t.className = 'totop tr-top'; t.setAttribute('aria-label', '정보 패널 맨 위로');
      t.innerHTML = document.querySelector('body > .totop')?.innerHTML || '↑';
      t.onclick = ev => { ev.stopPropagation(); a.querySelector('.pk-b').scrollTo({ top: 0, behavior: 'smooth' }); };
      a.appendChild(t);
    }
    const foot = a.querySelector(':scope > .pk-foot');
    t.style.bottom = ((foot?.offsetHeight || 0) + 12) + 'px';
    t.classList.toggle('on', !!root.dataset.pktrial && root.dataset.pktrial !== 'now' && pb.scrollTop > 400 && !document.querySelector('body > .totop.sm.on'));
  }, { capture: true, passive: true });
  // 커리큘럼 강의 줄 = 누르는 항목 (시안 데모: 누르면 선택만 바뀜, 재생 화면은 연결하지 않음)
  const rows = () => document.querySelectorAll(':is(aside.peek, article.dtp) .pk-cc li:not([tabindex]):not(.tr-lock)').forEach(li => { li.tabIndex = 0; li.setAttribute('role', 'button'); });
  new MutationObserver(rows).observe(document.body, { childList: true, subtree: true }); rows();
  const pick = li => { li.closest('.pk-cc').querySelectorAll('li.tr-on').forEach(x => { x.classList.remove('tr-on'); x.removeAttribute('aria-current'); }); li.classList.add('tr-on'); li.setAttribute('aria-current', 'true'); };
  document.addEventListener('click', e => { const li = e.target.closest?.(':is(aside.peek, article.dtp) .pk-cc li:not(.tr-lock)'); if (li && root.dataset.pktrial === 'new') pick(li); });
  document.addEventListener('keydown', e => { const li = e.target.closest?.(':is(aside.peek, article.dtp) .pk-cc li:not(.tr-lock)'); if (li && root.dataset.pktrial === 'new' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(li); } });
  document.body.appendChild(bar); set('tl'); fill();
})();
