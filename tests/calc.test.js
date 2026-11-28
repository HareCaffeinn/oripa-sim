import { describe, it, expect } from 'vitest';
import { calcPacks } from '../js/calc.js';

const base = {
  packPrice: 300,
  atariPrice: 10000, atariCount: 10,
  chuuPrice: 120, chuuCount: 20,
  hazurePrice: 150,
};

describe('calcPacks:元のPython版と同じ結果になる', () => {
  it.each([
    // 目標利益, 必要パック数, 総売上, 総コスト, 想定利益, 還元率, 店舗利益率
    [10000, 720, 216000, 205900, 10100, 95.32, 4.68],
    [15000, 753, 225900, 210850, 15050, 93.34, 6.66],
    [20000, 786, 235800, 215800, 20000, 91.52, 8.48],
    [30000, 853, 255900, 225850, 30050, 88.26, 11.74],
  ])('目標 %i円 → %iパック', (target, n, sales, cost, profit, returnRate, margin) => {
    const r = calcPacks(base, target);
    expect(r.reachable).toBe(true);
    expect(r).toMatchObject({ n, sales, cost, profit });
    expect(r.returnRate).toBeCloseTo(returnRate, 2);
    expect(r.margin).toBeCloseTo(margin, 2);
  });
});

describe('calcPacks:境界と性質', () => {
  it('利益がちょうど目標と同じになる場合も、達成として扱う', () => {
    expect(calcPacks(base, 20000).profit).toBe(20000);
  });

  it('必要パック数は最小で、1パック減らすと目標に届かない', () => {
    const perPack = base.packPrice - base.hazurePrice;
    for (const target of [10000, 15000, 20000, 30000]) {
      const r = calcPacks(base, target);
      expect(r.profit).toBeGreaterThanOrEqual(target);
      expect(r.profit - perPack).toBeLessThan(target);
    }
  });

  it('ハズレの枚数は、パック数から当たりの合計を引いた数になる', () => {
    const r = calcPacks(base, 10000);
    expect(r.hazure).toBe(r.n - (base.atariCount + base.chuuCount));
  });

  it('目標が低く、当たりだけで足りるときは、ハズレ0枚になる', () => {
    const r = calcPacks(base, -100000);
    expect(r.n).toBe(30);
    expect(r.hazure).toBe(0);
    expect(r.profit).toBe(-93400);
  });
});

describe('calcPacks:達成できない設定', () => {
  it('販売価格がハズレ原価と同じなら、達成できない', () => {
    expect(calcPacks({ ...base, packPrice: 150 }, 10000).reachable).toBe(false);
  });

  it('販売価格がハズレ原価より低くても、無限ループにならず達成できない', () => {
    expect(calcPacks({ ...base, packPrice: 100 }, 10000).reachable).toBe(false);
  });
});