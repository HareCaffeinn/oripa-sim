import { calcPacks } from './calc.js';

const form = document.querySelector('#form');
const errorEl = document.querySelector('#error');
const resultsEl = document.querySelector('#results');
const yen = (v) => `${v.toLocaleString('ja-JP')}円`;

// 入力欄から値を読み取り、検証する。問題があれば Error を投げる
function readInputs() {
  const num = (id) => {
    const raw = form.elements[id].value.trim();
    return raw === '' ? NaN : Number(raw);   // 空欄は NaN にして、下の検証で弾く
  };
  const p = {
    packPrice: num('packPrice'), atariPrice: num('atariPrice'), atariCount: num('atariCount'),
    chuuPrice: num('chuuPrice'), chuuCount: num('chuuCount'), hazurePrice: num('hazurePrice'),
  };
  if (!Object.values(p).every((v) => Number.isFinite(v) && v >= 0)) {
    throw new Error('すべての項目に、0以上の数値を入力してください。');
  }
  if (p.packPrice <= 0) throw new Error('1パックの販売価格は、1円以上にしてください。');
  if (!Number.isInteger(p.atariCount) || !Number.isInteger(p.chuuCount)) {
    throw new Error('当たりの枚数は、整数で入力してください。');
  }

  const targets = form.elements.targets.value
    .split(/[,、，\s]+/).filter(Boolean).map(Number);
  if (targets.length === 0 || !targets.every(Number.isFinite)) {
    throw new Error('利益目標は、数値をカンマ区切りで入力してください。(例:10000, 20000)');
  }
  return { p, targets };
}

function row(label, value) {
  const dt = document.createElement('dt');
  const dd = document.createElement('dd');
  dt.textContent = label;
  dd.textContent = value;
  return [dt, dd];
}

function card(r, p) {
  const el = document.createElement('article');
  el.className = 'card';
  const h = document.createElement('h2');
  h.textContent = `目標利益 ${yen(r.target)}`;
  el.append(h);

  if (!r.reachable) {
    const msg = document.createElement('p');
    msg.className = 'warn';
    msg.textContent = '達成できません。1パックの販売価格が、ハズレの原価以下のため、パックを増やしても利益が増えません。';
    el.append(msg);
    return el;
  }

  const base = p.atariCount + p.chuuCount;
  const dl = document.createElement('dl');
  dl.append(
    ...row('必要パック数', `${r.n}パック(大当たり${p.atariCount} + 中当たり${p.chuuCount} + ハズレ${r.hazure})`),
    ...row('総売上', `${yen(r.sales)}(${r.n} × ${p.packPrice})`),
    ...row('総コスト', `${yen(r.cost)}(大当たり${p.atariPrice}×${p.atariCount} + 中当たり${p.chuuPrice}×${p.chuuCount} + ハズレ${p.hazurePrice}×${r.n - base})`),
    ...row('想定利益', `${yen(r.profit)}(${r.sales} - ${r.cost})`),
    ...row('顧客還元率', `${r.returnRate}%`),
    ...row('店舗利益率', `${r.margin}%`),
  );
  el.append(dl);
  return el;
}

function update() {
  try {
    const { p, targets } = readInputs();
    errorEl.hidden = true;
    resultsEl.replaceChildren(...targets.map((t) => card(calcPacks(p, t), p)));
  } catch (err) {
    errorEl.textContent = err.message;
    errorEl.hidden = false;
    resultsEl.replaceChildren();
  }
}

form.addEventListener('input', update);
form.addEventListener('submit', (e) => e.preventDefault());
update();