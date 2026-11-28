const round2 = (x) => Math.round(x * 100) / 100;

// 目標利益に必要なパック数と収支を返す。達成できない場合は reachable: false
export function calcPacks(p, target) {
  const base = p.atariCount + p.chuuCount;                        // 当たり枚数の合計
  const fixedCost = p.atariPrice * p.atariCount + p.chuuPrice * p.chuuCount;
  const profitAt = (n) => n * p.packPrice - fixedCost - (n - base) * p.hazurePrice;
  const perPack = p.packPrice - p.hazurePrice;                    // ハズレを1パック足すごとの利益増

  let n = base;
  if (profitAt(base) < target) {
    if (perPack <= 0) return { target, reachable: false };        // いくら増やしても届かない
    n = base + Math.ceil((target - profitAt(base)) / perPack);    // while ループの代わりに計算で求める
  }

  const hazure = n - base;
  const sales = n * p.packPrice;
  const cost = fixedCost + hazure * p.hazurePrice;
  const returnRate = round2((cost / sales) * 100);
  return {
    target, reachable: true, n, hazure, sales, cost,
    profit: sales - cost, returnRate, margin: round2(100 - returnRate),
  };
}