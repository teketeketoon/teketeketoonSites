(function () {
    var NAMES = ["リーダー", "サブ1", "サブ2", "サブ3", "サブ4"];
    var PRESETS = [60, 80, 100, 110, 120, 130, 140, 150, 160];
    var CAP = 150;
    var BASE_B = [60, 65, 70, 80], BASE_V = [70, 75, 80, 90];
    var slots = [0, 1, 2, 3, 4].map(function () { return { type: "n", val: 100, lv: 4 }; });
    var selected = 0;

    function bindCaretEnd(el, onFocus) {
        var fresh = false;
        function toEnd() { var l = el.value.length; try { el.setSelectionRange(l, l); } catch (e) { } }
        el.addEventListener("focus", function () { fresh = true; if (onFocus) onFocus(); setTimeout(toEnd, 0); });
        el.addEventListener("pointerup", function () { if (fresh) { fresh = false; setTimeout(toEnd, 0); } });
    }
    function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
    function fmt(x) { return String(Math.round(x * 100) / 100); }
    function units() { return parseInt(document.getElementById("units").value, 10); }

    // 他カードから参照されるときの最大値
    function refVal(s) {
        if (s.type === "n") return s.val;
        if (s.type === "b") return Math.min(CAP, BASE_B[s.lv - 1] * 2);
        return Math.min(CAP, BASE_V[s.lv - 1] + 30 * units());
    }
    // その枠の発動値 {min, exp, max}
    function slotVal(i) {
        var s = slots[i];
        if (s.type === "n") return { min: s.val, exp: s.val, max: s.val };
        var cap = CAP;
        if (s.type === "v") { var v = Math.min(cap, BASE_V[s.lv - 1] + 30 * units()); return { min: v, exp: v, max: v }; }
        var base = BASE_B[s.lv - 1], cands = [];
        slots.forEach(function (o, j) { if (j !== i) cands.push(Math.min(cap, base + refVal(o) / 2)); });
        var sum = cands.reduce(function (a, b) { return a + b; }, 0);
        return { min: Math.min.apply(null, cands), exp: sum / cands.length, max: Math.max.apply(null, cands) };
    }

    var slotsEl = document.getElementById("slots");
    var ui = [];
    NAMES.forEach(function (n, i) {
        var li = el("li", "slot" + (i === 0 ? " leader" : ""));
        var name = el("div", "name");
        name.innerHTML = n + "<em>" + (i === 0 ? "そのまま反映" : "1/5だけ反映") + "</em>";
        var field = el("div", "field");
        var inp = el("input"); inp.type = "text"; inp.inputMode = "decimal"; inp.autocomplete = "off";
        inp.value = slots[i].val; inp.setAttribute("aria-label", n + "のスコアUP値");
        bindCaretEnd(inp, function () { selected = i; });
        inp.addEventListener("input", function () { slots[i].val = parseFloat(inp.value) || 0; render(); });
        var pct = document.createTextNode("%");
        field.appendChild(inp); field.appendChild(pct);

        var opts = el("div", "opts");
        var tsel = el("select"); tsel.setAttribute("aria-label", n + "のスキル種類");
        [["n", "通常(値を入力)"], ["b", "ブルフェス特訓前"], ["v", "ブルフェス特訓前(バチャシン)"]].forEach(function (o) {
            var op = el("option"); op.value = o[0]; op.textContent = o[1]; tsel.appendChild(op);
        });
        var lsel = el("select"); lsel.setAttribute("aria-label", n + "のスキルレベル");
        [1, 2, 3, 4].forEach(function (l) { var op = el("option"); op.value = l; lsel.appendChild(op); });
        lsel.value = 4; lsel.hidden = true;
        var calc = el("div", "calc"); calc.hidden = true;
        tsel.addEventListener("change", function () {
            slots[i].type = tsel.value; selected = i; render();
        });
        lsel.addEventListener("change", function () { slots[i].lv = parseInt(lsel.value, 10); render(); });
        opts.appendChild(tsel); opts.appendChild(lsel); opts.appendChild(calc);

        li.appendChild(name); li.appendChild(field); li.appendChild(opts);
        slotsEl.appendChild(li);
        ui.push({ inp: inp, field: field, tsel: tsel, lsel: lsel, calc: calc });
    });

    var chips = document.getElementById("chips");
    PRESETS.forEach(function (p) {
        var b = el("button", "chip"); b.type = "button"; b.textContent = p;
        b.addEventListener("click", function () {
            var s = slots[selected];
            if (s.type !== "n") { s.type = "n"; ui[selected].tsel.value = "n"; }
            s.val = p; ui[selected].inp.value = p; render();
        });
        chips.appendChild(b);
    });
    document.getElementById("units").addEventListener("change", render);

    var target = document.getElementById("target");
    target.addEventListener("input", render);
    bindCaretEnd(target);

    function render() {
        var hasV = false, hasB = false;
        var vs = slots.map(function (s, i) {
            if (s.type === "v") hasV = true;
            if (s.type !== "n") hasB = true;
            return slotVal(i);
        });
        document.getElementById("unitsbox").style.display = hasV ? "flex" : "none";

        slots.forEach(function (s, i) {
            var u = ui[i], bl = s.type !== "n";
            u.field.style.display = bl ? "none" : "flex";
            u.lsel.hidden = !bl; u.calc.hidden = !bl;
            if (bl) {
                var tbl = s.type === "v" ? BASE_V : BASE_B;
                for (var k = 0; k < 4; k++) { u.lsel.options[k].textContent = "Lv" + (k + 1) + (k === 3 ? "(最大)" : "") + " " + tbl[k] + "%"; }
                var v = vs[i];
                u.calc.innerHTML = s.type === "v"
                    ? "発動値 <b>" + fmt(v.exp) + "%</b>"
                    : "期待値 <b>" + fmt(v.exp) + "%</b><br>" + fmt(v.min) + "〜" + fmt(v.max) + "%";
            }
        });

        function agg(k) {
            var sub = vs[1][k] + vs[2][k] + vs[3][k] + vs[4][k];
            return { leader: vs[0][k], sub: sub, eff: vs[0][k] + sub / 5, internal: vs[0][k] + sub };
        }
        var E = agg("exp"), lo = agg("min"), hi = agg("max");
        document.getElementById("eff").textContent = fmt(E.eff);
        document.getElementById("int").textContent = fmt(E.internal);
        document.getElementById("lead").textContent = fmt(E.leader);
        document.getElementById("subs").textContent = fmt(E.sub / 5);
        var range = document.getElementById("range");
        range.hidden = !(hasB && slots.some(function (s) { return s.type === "b"; }));
        document.getElementById("rmin").textContent = fmt(lo.eff);
        document.getElementById("rmax").textContent = fmt(hi.eff);
        document.querySelector(".result .label").textContent = hasB ? "実効値(期待値)" : "実効値";

        var t = parseFloat(target.value);
        var sumEl = document.getElementById("needSum"), avgEl = document.getElementById("needAvg"), msg = document.getElementById("needMsg");
        if (isNaN(t)) { sumEl.textContent = "-"; avgEl.textContent = "-"; msg.textContent = ""; return; }
        var need = (t - E.leader) * 5;
        if (need <= 0) {
            sumEl.textContent = "0%"; avgEl.textContent = "0%";
            msg.textContent = "リーダーだけで目標に届いています。";
        } else {
            sumEl.textContent = fmt(need) + "%"; avgEl.textContent = fmt(need / 4) + "%";
            var diff = need - E.sub;
            msg.textContent = diff > 0
                ? "現在のサブ合計(期待値)より " + fmt(diff) + "% 足りません。"
                : "現在の編成で目標を満たしています。";
        }
    }
    render();
})();
