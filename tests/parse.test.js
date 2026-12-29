import { describe, it, expect } from 'vitest';
import { parseTargets } from '../js/parse.js';

describe('parseTargets', () => {
  it('カンマと空白で区切った複数の目標を読む', () => {
    expect(parseTargets('10000, 15000')).toEqual([10000, 15000]);
  });

  it('桁区切りに見える入力はエラーにする', () => {
    expect(() => parseTargets('10,000')).toThrow('桁区切り');
  });

  // ここから追加
  it('空白がなくても、桁区切りに見えなければ読む', () => {
    expect(parseTargets('10000,15000')).toEqual([10000, 15000]);
  });

  it('100,500 も桁区切りとみなす', () => {
    expect(() => parseTargets('100,500')).toThrow('桁区切り');
  });

  it('目標が0ならエラーにする', () => {
    expect(() => parseTargets('0')).toThrow('1円以上');
  });
});