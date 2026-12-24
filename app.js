// Сайт с блоками (J-141, docs/WEB.md): показывает готовые ответы шлюза (`/api`), сам ничего не считает.
(() => {
  const { gateway, wallet } = window.CYNIX_BLOCKS;
  const T = {
    ru: { search: 'Номер или хеш блока, перевод, адрес', find: 'Найти', wallet: 'Кошелёк', test: 'Тестовая сеть', height: 'Блоков в цепи', last: 'Последний блок', day: 'Блоков за сутки', daytx: 'Операций за сутки', blocks: 'Последние блоки', ops: n => `${n} ${pl(n, 'операция', 'операции', 'операций')}`, older: 'Раньше →', newer: '← В начало', block: 'Блок', tx: 'Операция', address: 'Адрес', hash: 'Хеш', prev: 'Предыдущий блок', time: 'Время', algo: 'Способ', miner: 'Майнер', reward: 'Награда', size: 'Размер', bytes: 'байт', conf: 'Подтверждений', from: 'От кого', to: 'Кому', amount: 'Сумма', fee: 'Комиссия', memo: 'Записка', balance: 'Баланс', maturing: 'Созревает (награды майнера)', history: 'Операции', none: 'Операций нет', pending: 'ждёт блока', light: 'лёгкий блок', lighth: 'нашёл кошелёк, без майнера', nf: 'Не найдено', nfh: 'Проверьте, что скопировали целиком. Перевод появляется здесь, только когда попал в блок: обычно до нескольких минут.', badaddr: 'В адресе ошибка. Проверьте, что скопировали его целиком.', off: 'Нет связи с сетью', offh: 'Страница попробует снова сама.', many: 'Слишком много запросов. Подождите немного.', reading: (a, b) => `Читаем цепь: ${a} из ${b}`, ago: ['с', 'мин', 'ч', 'дн'], back: 'назад' },
    en: { search: 'Block number or hash, transaction, address', find: 'Search', wallet: 'Wallet', test: 'Test network', height: 'Blocks in chain', last: 'Latest block', day: 'Blocks per day', daytx: 'Operations per day', blocks: 'Latest blocks', ops: n => `${n} operation${n === 1 ? '' : 's'}`, older: 'Older →', newer: '← Latest', block: 'Block', tx: 'Operation', address: 'Address', hash: 'Hash', prev: 'Previous block', time: 'Time', algo: 'Method', miner: 'Miner', reward: 'Reward', size: 'Size', bytes: 'bytes', conf: 'Confirmations', from: 'From', to: 'To', amount: 'Amount', fee: 'Fee', memo: 'Note', balance: 'Balance', maturing: 'Maturing (mining rewards)', history: 'Operations', none: 'No operations', pending: 'waiting for a block', light: 'light block', lighth: 'found by a wallet, no miner', nf: 'Not found', nfh: 'Check that you copied all of it. A transfer appears here only once it is in a block, usually within a few minutes.', badaddr: 'This address has a mistake. Check that you copied all of it.', off: 'No connection to the network', offh: 'The page will retry by itself.', many: 'Too many requests. Please wait a moment.', reading: (a, b) => `Reading the chain: ${a} of ${b}`, ago: ['s', 'min', 'h', 'd'], back: 'ago' },
  };
  const K = {
    ru: { reward: 'Награда майнеру', transfer: 'Перевод', in: 'Получено', out: 'Отправлено', self: 'Себе', node_register: 'Узел с залогом', node_register_free: 'Бесплатный узел', node_exit: 'Узел снят', node_proof: 'Ответ узла на проверку', offer_open: 'Предложение на рынке', offer_cancel: 'Предложение снято', offer_take: 'Предложение принято', deal_done: 'Согласие закрыть сделку', vault_create: 'Создан сейф', vault_add: 'В сейф добавлен человек', vault_remove: 'Из сейфа убран человек', lock_out: 'Монеты заперты', lock_in: 'Для адреса заперли монеты', lock_claim: 'Забрали из замка', lock_taken: 'Замок открыли' },
    en: { reward: 'Mining reward', transfer: 'Transfer', in: 'Received', out: 'Sent', self: 'To self', node_register: 'Node with a bond', node_register_free: 'Free node', node_exit: 'Node removed', node_proof: 'Node storage proof', offer_open: 'Market offer', offer_cancel: 'Offer cancelled', offer_take: 'Offer accepted', deal_done: 'Deal closing vote', vault_create: 'Vault created', vault_add: 'Vault member added', vault_remove: 'Vault member removed', lock_out: 'Coins locked', lock_in: 'Coins locked for this address', lock_claim: 'Claimed from a lock', lock_taken: 'Lock opened' },
  };
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const pl = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 > 20) ? b : c;
  let lang = localStorage.getItem('lang') || (navigator.language.startsWith('ru') ? 'ru' : 'en'), L = T[lang] || (lang = 'en', T.en);

  const when = s => new Date(s * 1000).toLocaleString(lang);
  function ago(s) {
    const d = Math.max(0, Math.floor(Date.now() / 1000) - s), [n, u] = d < 60 ? [d, 0] : d < 3600 ? [Math.floor(d / 60), 1] : d < 172800 ? [Math.floor(d / 3600), 2] : [Math.floor(d / 86400), 3];
    return `${n} ${L.ago[u]} ${L.back}`;
  }
  const kind = k => esc(K[lang][k] || k);
  const link = (to, text, cls = 'mono') => `<a class="${cls}" href="#/${to}">${esc(text)}</a>`;
  const short = s => s.length > 18 ? `${s.slice(0, 8)}…${s.slice(-6)}` : s;
  const addr = (a, full) => a ? link('address/' + a, full ? a : short(a)) : '';
  // «5.00000000» → «5»: лишние нули в конце строки, сама сумма не меняется.
  const nxc = s => `${esc(String(s).replace(/\.?0+$/, '') || '0')} NXC`;
  const has = s => s !== undefined && !/^0(\.0*)?$/.test(s);
  const algo = b => b.algo === 'light' ? `<span title="${L.lighth}">${L.light}</span>` : esc(b.algo);
  const dl = rows => `<dl>${rows.filter(r => r && r[1]).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
  const pager = (path, next, inner) => `<div class="nav">${inner ? link(path, L.newer, '') : '<span></span>'}${next ? link(`${path}?${next}`, L.older, '') : ''}</div>`;

  async function get(path) {
    let r; try { r = await fetch(new URL('api/' + path, new URL(gateway || '.', location.href))); } catch { return { ok: false, error: 'offline' }; }
    if (r.status === 429) return { ok: false, error: 'many' };
    return r.json().catch(() => ({ ok: false, error: 'offline' }));
  }
  const fail = r => r.error === 'not_found' ? card(L.nf, L.nfh) : r.error === 'bad_address' ? card(L.nf, L.badaddr) : r.error === 'many' ? card(L.many, '') : card(L.off, L.offh);
  const card = (h, t) => `<div class="card"><h2>${h}</h2><div class="mu">${t}</div></div>`;

  async function home(before) {
    const r = await get('blocks?before=' + (before || 0)); if (!r.ok) return fail(r);
    const stat = (k, v) => `<div class="card"><span class="mu sm">${k}</span><b>${v}</b></div>`;
    return `<div class="stats">${stat(L.height, r.height.toLocaleString(lang))}${stat(L.last, r.time ? ago(r.time) : '—')}${stat(L.day, r.day_blocks.toLocaleString(lang))}${stat(L.daytx, r.day_txs.toLocaleString(lang))}</div>
     ${r.indexed < r.height ? `<div class="card ac">${L.reading(r.indexed, r.height)}</div>` : ''}
     <div class="card"><h2>${L.blocks}</h2>${r.items.map(b => `<div class="row b"><b>${link('block/' + b.height, b.height, '')}</b><span class="mu" title="${esc(when(b.time))}">${ago(b.time)}</span><span class="sm">${b.miner ? addr(b.miner) : `<span class="tag" title="${L.lighth}">${L.light}</span>`}</span><span class="num mu">${L.ops(b.txs)}</span></div>`).join('')}
     ${pager('', r.next, before)}</div>`;
  }
  const party = t => t.from && t.to ? `${addr(t.from)} → ${addr(t.to)}` : addr(t.to || t.from);
  async function block(id, from) {
    const b = await get(`block/${encodeURIComponent(id)}?from=${from || 0}`); if (!b.ok) return fail(b);
    return `<div class="card"><h1>${L.block} ${b.height}</h1>${dl([
      [L.time, `${esc(when(b.time))} <span class="mu">· ${ago(b.time)}</span>`], [L.conf, b.tip - b.height + 1], [L.algo, algo(b)],
      b.miner && [L.miner, addr(b.miner, true)], b.miner && [L.reward, nxc(b.reward)], [L.size, `${b.size.toLocaleString(lang)} ${L.bytes}`],
      [L.hash, `<span class="mono">${esc(b.hash)}</span>`], [L.prev, b.height > 1 ? link('block/' + b.prev, b.prev) : `<span class="mono">${esc(b.prev)}</span>`]])}
      <div class="nav">${b.height > 1 ? link('block/' + (b.height - 1), '← ' + (b.height - 1), '') : '<span></span>'}${b.height < b.tip ? link('block/' + (b.height + 1), (b.height + 1) + ' →', '') : ''}</div></div>
     <div class="card"><h2>${L.ops(b.txs)}</h2>${b.items.map(t => `<div class="row t">${link('tx/' + t.id, K[lang][t.kind] || t.kind, '')}<span class="sm">${party(t)}</span><span class="num">${has(t.amount) ? nxc(t.amount) : ''}</span></div>`).join('')}
     ${pager('block/' + b.height, b.next, from)}</div>`;
  }
  async function tx(id) {
    const t = await get('tx/' + encodeURIComponent(id)); if (!t.ok) return fail(t);
    return `<div class="card"><h1>${kind(t.kind)}</h1>${has(t.amount) ? `<div class="big">${nxc(t.amount)}</div><br>` : ''}${dl([
      t.from && [L.from, addr(t.from, true)], t.to && [L.to, addr(t.to, true)], t.kind !== 'reward' && [L.fee, nxc(t.fee)], t.memo && [L.memo, esc(t.memo)],
      [L.block, link('block/' + t.height, t.height, '')], [L.conf, `<span class="ok">${t.tip - t.height + 1}</span>`], [L.time, `${esc(when(t.time))} <span class="mu">· ${ago(t.time)}</span>`], [L.size, `${t.size} ${L.bytes}`], [L.hash, `<span class="mono">${esc(t.id)}</span>`]])}</div>`;
  }
  async function address(a, before) {
    const r = await get(`address/${encodeURIComponent(a)}?before=${before || 0}`); if (!r.ok) return fail(r);
    const plus = { in: '+', reward: '+', out: '−' };
    return `<div class="card"><h1>${L.address}</h1><div class="mono">${esc(r.address)}</div><br><div class="mu sm">${L.balance}</div><div class="big">${nxc(r.balance)}</div>${has(r.maturing) ? `<div class="mu sm">${L.maturing}: ${nxc(r.maturing)}</div>` : ''}</div>
     <div class="card"><h2>${L.history}</h2>${r.items.map(t => `<div class="row t"><span>${t.height ? link('tx/' + t.id, K[lang][t.kind] || t.kind, '') : kind(t.kind)}<br><span class="mu sm">${t.height ? esc(when(t.time)) : L.pending}</span></span><span class="sm">${addr(t.peer)}</span><span class="num ${plus[t.kind] === '+' ? 'ok' : ''}">${has(t.amount) ? (plus[t.kind] || '') + nxc(t.amount) : ''}</span></div>`).join('') || `<div class="mu">${L.none}</div>`}
     ${pager('address/' + r.address, r.next, before)}</div>`;
  }

  let turn = 0, timer = 0;
  async function show(quiet) {
    clearTimeout(timer);
    const my = ++turn, [path, q] = location.hash.replace(/^#\/?/, '').split('?'), [what, arg] = path.split('/'), n = Number(q) || 0;
    if (!quiet) { $('page').style.opacity = .5; scrollTo(0, 0); }
    const html = await (what === 'block' ? block(arg, n) : what === 'tx' ? tx(arg) : what === 'address' ? address(arg, n) : home(n));
    if (my !== turn) return; // уже открыли другую страницу
    $('page').innerHTML = html; $('page').style.opacity = '';
    if (!n) timer = setTimeout(() => document.hidden ? document.addEventListener('visibilitychange', () => show(true), { once: true }) : show(true), 10000);
  }
  $('search').onsubmit = async e => {
    e.preventDefault();
    const v = $('q').value.trim().replace(/^#/, ''), num = v.replace(/[\s,.]/g, ''); if (!v) return;
    let to = 'tx/' + encodeURIComponent(v);
    if (/^\d{1,15}$/.test(num)) to = 'block/' + num;
    else if (/^M1/i.test(v)) to = 'address/' + encodeURIComponent(v);
    else if (/^[0-9a-f]{64}$/i.test(v) && (await get('block/' + v)).ok) to = 'block/' + v.toLowerCase();
    if (location.hash === '#/' + to) show(); else location.hash = '#/' + to;
    $('q').blur();
  };
  function texts() {
    document.documentElement.lang = lang; $('q').placeholder = L.search; $('find').textContent = L.find; $('net').textContent = L.test;
    $('lang').textContent = lang === 'ru' ? 'EN' : 'RU';
    if (wallet) { $('wallet').hidden = false; $('wallet').href = wallet; $('wallet').textContent = L.wallet; }
  }
  const light = on => { document.documentElement.classList.toggle('light', on); localStorage.setItem('theme', on ? 'light' : 'dark'); };
  light(localStorage.getItem('theme') === 'light');
  $('theme').onclick = () => light(!document.documentElement.classList.contains('light'));
  $('lang').onclick = () => { lang = lang === 'ru' ? 'en' : 'ru'; L = T[lang]; localStorage.setItem('lang', lang); texts(); show(true); };
  addEventListener('hashchange', () => show());
  texts(); show();
})();
