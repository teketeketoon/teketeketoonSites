var CATS = [
    { id: 'box', label: '箱イベ', c: 'var(--c-box)' },
    { id: 'mix', label: '混合イベ', c: 'var(--c-mix)' },
    { id: 'sum', label: '総集編', c: 'var(--c-sum)' },
    { id: 'wl', label: 'WL・WC', c: 'var(--c-wl)' },
    { id: 'etc', label: 'その他', c: 'var(--c-etc)' }
];
var UNITS = [
    { n: 'Leo/need', s: 'Leo/need', c: '#4455dd', m: ['星乃一歌', '天馬咲希', '望月穂波', '日野森志歩'] },
    { n: 'MORE MORE JUMP!', s: 'MORE MORE JUMP!', c: '#88dd44', m: ['花里みのり', '桐谷遥', '桃井愛莉', '日野森雫'] },
    { n: 'Vivid BAD SQUAD', s: 'Vivid BAD SQUAD', c: '#ee1166', m: ['小豆沢こはね', '白石杏', '東雲彰人', '青柳冬弥'] },
    { n: 'ワンダーランズ×ショウタイム', s: 'ワンダーランズ×ショウタイム', c: '#ff9900', m: ['天馬司', '鳳えむ', '草薙寧々', '神代類'] },
    { n: '25時、ナイトコードで。', s: '25時、ナイトコードで。', c: '#884499', m: ['宵崎奏', '朝比奈まふゆ', '東雲絵名', '暁山瑞希'] },
    { n: 'VIRTUAL SINGER', s: 'VIRTUAL SINGER', c: '#33ccbb', m: ['初音ミク', '鏡音リン', '鏡音レン', '巡音ルカ', 'MEIKO', 'KAITO'] },
    { n: 'フィナーレ', s: 'フィナーレ', c: 'var(--sub)', m: [], wl: true }
];
var ORDER = [5, 0, 1, 2, 3, 4, 6];
var KEY = 'sekai-support-list-v2', OLD = 'sekai-support-list-v1';
var items = [], selCat = 'box', selU = -1, selCh = -1, selCy = 0, selPu = [], filter = 'all', lastDeleted = null, timer = null;
function el(t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
function cat(id) { return CATS.filter(function (c) { return c.id === id })[0] }
function save() { try { localStorage.setItem(KEY, JSON.stringify(items)) } catch (e) { } }
function load() {
    try { var v = localStorage.getItem(KEY); if (v) { items = JSON.parse(v); return } } catch (e) { }
    try {
        var o = JSON.parse(localStorage.getItem(OLD) || '[]');
        items = o.map(function (i) {
            var n = i.name || '', u = -1, ch = -1;
            UNITS.forEach(function (x, ui) { if (n === x.n) u = ui; x.m.forEach(function (m, ci) { if (n === m) { u = ui; ch = ci } }) });
            return { id: i.id, cat: i.cat, u: u, ch: ch, memo: u < 0 ? (n + (i.memo ? ' ' + i.memo : '')) : (i.memo || '') };
        });
        save();
    } catch (e) { items = [] }
}
function findUrl(s) { var m = (s || '').match(/https?:\/\/[^\s]+/); return m ? m[0] : null }
function twUser(u) { var m = u.match(/^https?:\/\/(?:www\.|mobile\.)?(?:twitter\.com|x\.com)\/([A-Za-z0-9_]{1,15})(?:[\/?#]|$)/i); if (!m) return null; return /^(i|home|intent|share|search|hashtag|explore|messages|notifications|settings)$/i.test(m[1]) ? null : m[1] }
function memoText(it) { var u = findUrl(it.memo); return u ? it.memo.replace(u, '').trim() : (it.memo || '') }
function sortItems(arr) {
    var ids = CATS.map(function (x) { return x.id });
    return arr.map(function (it, i) { return { it: it, i: i, c: ids.indexOf(it.cat), r: it.cat === 'mix' ? 0 : (it.u < 0 ? 9999 : ORDER.indexOf(it.u) * 100 + it.ch + 1) } })
        .sort(function (x, y) { return x.c - y.c || x.r - y.r || x.i - y.i }).map(function (o) { return o.it });
}
function chip(label, color, on, fn) {
    var b = el('button', 'chip'); b.style.setProperty('--c', color); b.setAttribute('aria-pressed', String(on));
    b.appendChild(el('i')); b.appendChild(document.createTextNode(label)); b.onclick = fn; return b;
}
function renderPu() {
    var box = document.getElementById('pu'); box.innerHTML = '';
    if (selCat !== 'mix') return;
    ORDER.forEach(function (ui) {
        var u = UNITS[ui];
        if (!u.m.length) return;
        box.appendChild(el('p', 'lbl', u.n));
        var row = el('div', 'chips');
        u.m.forEach(function (m) {
            row.appendChild(chip(m, u.c, selPu.indexOf(m) >= 0, function () { var k = selPu.indexOf(m); if (k >= 0) selPu.splice(k, 1); else selPu.push(m); renderForm() }));
        });
        box.appendChild(row);
    });
}
function cycleOn() { return false }
function renderCycle() {
    var w = document.getElementById('cycleWrap'), c = document.getElementById('cycle');
    c.innerHTML = '';
    if (!cycleOn()) { selCy = 0; w.style.display = 'none'; return }
    w.style.display = '';
    [[0, '指定なし'], [7, '7週'], [8, '8週']].forEach(function (p) { c.appendChild(chip(p[1], UNITS[selU].c, selCy === p[0], function () { selCy = p[0]; renderForm() })) });
}
function renderForm() {
    if (selU >= 0 && UNITS[selU].wl && selCat !== 'wl') { selU = -1; selCh = -1 }
    document.getElementById('puWrap').style.display = selCat === 'mix' ? '' : 'none';
    document.getElementById('roundWrap').style.display = selCat !== 'sum' ? '' : 'none';
    renderPu();
    renderCycle();
    var a = document.getElementById('cats'); a.innerHTML = '';
    CATS.forEach(function (c) { a.appendChild(chip(c.label, 'var(--sub)', selCat === c.id, function () { selCat = c.id; renderForm() })) });
    var u = document.getElementById('units'); u.innerHTML = '';
    u.appendChild(chip('指定なし', 'var(--sub)', selU < 0, function () { selU = -1; selCh = -1; renderForm() }));
    ORDER.forEach(function (i) { var x = UNITS[i]; if (x.wl && selCat !== 'wl') return; u.appendChild(chip(x.s, x.c, selU === i, function () { selU = i; selCh = -1; renderForm() })) });
    var w = document.getElementById('charsWrap'), c = document.getElementById('chars');
    c.innerHTML = ''; w.style.display = (selCat === 'sum' || selU < 0 || !UNITS[selU].m.length) ? 'none' : '';
    if (selU >= 0 && selCat !== 'sum') {
        var un = UNITS[selU];
        c.appendChild(chip('ユニット全体', un.c, selCh < 0, function () { selCh = -1; renderForm() }));
        un.m.forEach(function (m, i) { c.appendChild(chip(m, un.c, selCh === i, function () { selCh = i; renderForm() })) });
    }
}
var limits = { box: 0, mix: 0, sum: 0, wl: 0, etc: 0 };
try { var lj = localStorage.getItem('sekai-limits-v3'); if (lj) { var lo = JSON.parse(lj); Object.keys(limits).forEach(function (k) { limits[k] = Math.min(5, parseInt(lo[k], 10) || 0) }) } } catch (e) { }
function lim(c) { return limits[c] || 0 }
function keyOf(it) { return it.cat + '|' + it.u + '|' + it.ch + '|' + (it.cy || 0) }
function counts() { var m = {}; items.forEach(function (it) { if (it.u < 0) return; var k = keyOf(it); (m[k] = m[k] || { n: 0, it: it }).n++ }); return m }
function groupLabel(it) { var un = UNITS[it.u], p = [cat(it.cat).label, un.n]; if (it.ch >= 0) p.push(un.m[it.ch]); if (it.cy) p.push(it.cy + '週'); return p.join('　') }
function renderReached() {
    var box = document.getElementById('reached'); box.innerHTML = '';
    var m = counts(), reps = Object.keys(m).map(function (k) { return m[k] }).filter(function (g) { var l = lim(g.it.cat); return l > 0 && g.n >= l }).map(function (g) { return g.it });
    if (!Object.keys(limits).some(function (k) { return limits[k] > 0 })) return;
    box.appendChild(el('p', 'lbl', '上限に達したイベント（' + reps.length + '件）'));
    if (!reps.length) { box.appendChild(el('div', 'empty', 'まだありません。')); return }
    var ul = el('ul');
    sortItems(reps).forEach(function (it) {
        var li = el('li'), b = el('div', 'body'); li.style.setProperty('--c', UNITS[it.u].c);
        b.appendChild(el('div', 'name', groupLabel(it)));
        b.appendChild(el('div', 'meta', '掛け持ち ' + m[keyOf(it)].n + '/' + lim(it.cat)));
        li.appendChild(b); ul.appendChild(li);
    });
    box.appendChild(ul);
}
function renderTabs() {
    renderReached();
    var box = document.getElementById('tabs'); box.innerHTML = '';
    [{ id: 'all', label: 'すべて' }].concat(CATS).forEach(function (c) {
        var n = c.id === 'all' ? items.length : items.filter(function (i) { return i.cat === c.id }).length;
        var b = el('button', 'tab', c.label); b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(filter === c.id)); b.appendChild(el('b', null, n));
        b.onclick = function () { filter = c.id; renderTabs(); renderList() }; box.appendChild(b);
    });
}
function renderList() {
    var ul = document.getElementById('list'); ul.innerHTML = '';
    var cm = counts();
    var shown = sortItems(items.filter(function (i) { return filter === 'all' || i.cat === filter }));
    if (!shown.length) { ul.appendChild(el('div', 'empty', filter === 'all' ? 'まだ支援先がありません。上のフォームから追加してください。' : 'この種別の支援先はまだありません。')); return }
    shown.forEach(function (it) {
        var c = cat(it.cat), un = it.u >= 0 ? UNITS[it.u] : null, txt = memoText(it);
        var mixNone = it.cat === 'mix' && !(un && it.ch >= 0);
        var title = mixNone ? '指定なし' : un ? (it.ch >= 0 ? un.m[it.ch] : un.n) : (txt || [].concat(it.pu || []).filter(Boolean).join('、') || '名称なし');
        var li = el('li'); li.style.setProperty('--c', un ? un.c : 'var(--sub)');
        var body = el('div', 'body'); var nm = el('div', 'name'); nm.appendChild(el('span', 'ttl', title)); var cyEl = null; if (it.cy) { cyEl = el('span', 'cy', it.cy + '週'); nm.appendChild(cyEl) } if (it.rd) nm.appendChild(el('span', 'cy', '第' + it.rd + '回')); var top = el('div', 'top'); top.appendChild(nm); body.appendChild(top);
        var meta = el('div', 'meta'); meta.appendChild(el('span', 'tag', c.label));
        var g = un ? cm[keyOf(it)] : null, L = lim(it.cat);
        if (g && (L > 0 || g.n >= 2)) meta.appendChild(el('span', L > 0 && g.n >= L ? 'tag' : '', '　掛け持ち ' + g.n + (L > 0 ? '/' + L : '')));
        var pus = [].concat(it.pu || []).filter(Boolean), puNode = null; if (pus.length) { puNode = document.createTextNode('　PU：' + pus.join('、')); meta.appendChild(puNode) }


        body.appendChild(meta); if (un && (it.ch >= 0 || mixNone)) { var ur = el('div', 'meta'), d1 = el('span', 'dot'); d1.style.background = un.c; ur.appendChild(d1); ur.appendChild(document.createTextNode(un.n)); body.appendChild(ur) } if (it.sv) body.appendChild(el('div', 'meta', '鯖：' + it.sv)); if ((un || mixNone) && txt) body.appendChild(el('div', 'meta', 'メモ：' + txt)); li.appendChild(body);
        var url = findUrl(it.tw || '') || findUrl(it.memo); var put = function (n) { nm.appendChild(n) };
        if (url) {
            var a = el('a', 'open', /^https?:\/\/(www\.|mobile\.)?(twitter\.com|x\.com)\//i.test(url) ? 'Twitter' : 'リンク');
            a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
            var user = twUser(url);
            if (user) { var bx = el('div', 'linkbox'); bx.appendChild(a); var p = el('a', 'open', '@' + user); p.href = 'https://x.com/' + user; p.target = '_blank'; p.rel = 'noopener noreferrer'; bx.appendChild(p); put(bx) } else put(a);
        }
        var delName = (mixNone && pus.length) ? 'PU：' + pus.join('、') : title;
        var d = el('button', 'del', '×'); d.setAttribute('aria-label', delName + 'を削除'); d.onclick = function () { remove(it.id, delName) };
        li.appendChild(d); ul.appendChild(li);
    });
}
function add() {
    var m = document.getElementById('memo'), memo = m.value.trim(), err = document.getElementById('err');
    var pu = selCat === 'mix' ? selPu.slice() : [];
    var rd = selCat !== 'sum' ? document.getElementById('round').value.normalize('NFKC').replace(/\D/g, '') : '';
    if (selU < 0 && !memoText({ memo: memo }) && !pu.length) { err.textContent = 'ユニットを選ぶか、メモに名前を入力してください。'; return }
    err.textContent = '';
    items.unshift({ id: Date.now() + '' + Math.floor(Math.random() * 1000), cat: selCat, u: selU, ch: selCat === 'sum' ? -1 : selCh, cy: parseInt(rd, 10) || 0, rd: '', pu: pu, sv: document.getElementById('server').value.trim(), tw: document.getElementById('tw').value.trim(), memo: memo });
    save(); m.value = ''; document.getElementById('tw').value = ''; document.getElementById('server').value = ''; document.getElementById('round').value = ''; selPu = []; renderForm(); renderTabs(); renderList();
}
function remove(id, title) {
    var idx = items.findIndex(function (i) { return i.id === id }); if (idx < 0) return;
    lastDeleted = { item: items[idx], idx: idx }; items.splice(idx, 1); save(); renderTabs(); renderList();
    document.getElementById('toastMsg').textContent = '「' + title + '」を削除しました';
    var t = document.getElementById('toast'); t.classList.add('on');
    clearTimeout(timer); timer = setTimeout(function () { t.classList.remove('on'); lastDeleted = null }, 5000);
}
document.getElementById('undo').onclick = function () {
    if (!lastDeleted) return;
    items.splice(lastDeleted.idx, 0, lastDeleted.item); lastDeleted = null; save(); renderTabs(); renderList();
    document.getElementById('toast').classList.remove('on');
};
function bkMsg(t) { document.getElementById('bkmsg').textContent = t }
function cleanItems(raw) {
    var out = [], seen = {};
    (Array.isArray(raw) ? raw : []).forEach(function (o) {
        if (!o || typeof o !== 'object' || !cat(o.cat)) return;
        var s = function (v) { return (typeof v === 'string' || typeof v === 'number') ? String(v) : '' };
        var u = parseInt(o.u, 10); if (isNaN(u) || u < -1 || u >= UNITS.length) u = -1;
        var ch = parseInt(o.ch, 10); if (isNaN(ch) || u < 0 || o.cat === 'sum' || ch >= UNITS[u].m.length) ch = -1;
        var cy = parseInt(o.cy, 10); cy = (cy === 7 || cy === 8) ? cy : 0;
        var id = s(o.id) || (Date.now() + '' + Math.floor(Math.random() * 100000));
        if (seen[id]) id = id + '-' + out.length; seen[id] = 1;
        out.push({ id: id, cat: o.cat, u: u, ch: ch, cy: cy, rd: s(o.rd).replace(/[^0-9]/g, ''), pu: [].concat(o.pu || []).filter(function (x) { return typeof x === 'string' && x }), sv: s(o.sv), tw: s(o.tw), memo: s(o.memo) });
    });
    return out;
}
var repArmed = false, repTimer = null;
function doImport(mode) {
    var txt = document.getElementById('bk').value.trim();
    if (!txt) { bkMsg('読み込むデータを貼り付けるか、ファイルを選んでください。'); return }
    var d; try { d = JSON.parse(txt) } catch (e) { bkMsg('データの形式が正しくありません。'); return }
    var list = cleanItems(d && d.items !== undefined ? d.items : d);
    if (!list.length && !(d && d.limits)) { bkMsg('読み込める支援先が見つかりませんでした。'); return }
    if (mode === 'replace' && !repArmed) {
        repArmed = true; clearTimeout(repTimer); repTimer = setTimeout(function () { repArmed = false }, 8000);
        bkMsg('今の登録と掛け持ち上限がすべて置き換わります。よければ、もう一度「置き換えて読み込む」を押してください。'); return;
    }
    repArmed = false;
    var added = 0;
    if (mode === 'replace') {
        items = list; added = list.length;
        if (d && d.limits && typeof d.limits === 'object') {
            Object.keys(limits).forEach(function (k) { limits[k] = Math.min(5, Math.max(0, parseInt(d.limits[k], 10) || 0)); if (limSel[k]) limSel[k].value = String(limits[k]) });
            try { localStorage.setItem('sekai-limits-v3', JSON.stringify(limits)) } catch (e) { }
        }
    } else {
        var have = {}; items.forEach(function (i) { have[i.id] = 1 });
        list.forEach(function (i) { if (!have[i.id]) { have[i.id] = 1; items.push(i); added++ } });
    }
    save(); renderTabs(); renderList();
    bkMsg(mode === 'replace' ? '置き換えて読み込みました（' + added + '件）。' : '追加して読み込みました（' + added + '件を追加。すでにある項目はスキップ）。');
}
document.getElementById('exp').onclick = function () {
    var t = JSON.stringify({ app: 'sekai-support-list', v: 1, exported: new Date().toISOString(), items: items, limits: limits }, null, 1);
    document.getElementById('bk').value = t;
    var base = 'エクスポートしました（' + items.length + '件）。ファイルとして保存されない場合は、上の欄のデータをコピーして保存してください。';
    bkMsg(base);
    try {
        var a = document.createElement('a'), dt = new Date();
        a.href = URL.createObjectURL(new Blob([t], { type: 'application/json' }));
        a.download = 'sekai-support-list-' + dt.getFullYear() + ('0' + (dt.getMonth() + 1)).slice(-2) + ('0' + dt.getDate()).slice(-2) + '.json';
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href) }, 1000);
    } catch (e) { }
    try { navigator.clipboard.writeText(t).then(function () { bkMsg(base + 'クリップボードにもコピーしました。') }, function () { }) } catch (e) { }
};
document.getElementById('pick').onclick = function () { document.getElementById('file').click() };
document.getElementById('file').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () { document.getElementById('bk').value = String(r.result); bkMsg('ファイルを読み込みました。下のボタンで反映してください。') };
    r.readAsText(f); e.target.value = '';
});
document.getElementById('impAdd').onclick = function () { doImport('add') };
document.getElementById('impRep').onclick = function () { doImport('replace') };
document.getElementById('add').onclick = add;
var lbox = document.getElementById('limits'), limSel = {};
CATS.forEach(function (c) {
    var row = el('label', 'limrow'); row.appendChild(el('span', null, c.label));
    var inp = el('select');[0, 1, 2, 3, 4, 5].forEach(function (n) { var o = el('option', null, n ? String(n) : 'なし'); o.value = String(n); inp.appendChild(o) }); inp.value = String(limits[c.id] || 0);
    inp.addEventListener('change', function () {
        limits[c.id] = parseInt(inp.value, 10) || 0;
        try { localStorage.setItem('sekai-limits-v3', JSON.stringify(limits)) } catch (e) { }
        renderReached(); renderList();
    });
    limSel[c.id] = inp; row.appendChild(inp); lbox.appendChild(row);
});
document.getElementById('memo').addEventListener('keydown', function (e) { if (e.key === 'Enter') add() });
load(); items.forEach(function (i) { if (i.cat === 'sum') i.ch = -1; if (i.rd && !i.cy) i.cy = parseInt(i.rd, 10) || 0; i.rd = '' }); save(); renderForm(); renderTabs(); renderList();
