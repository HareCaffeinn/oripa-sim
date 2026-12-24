import { describe, it, expect } from 'vitest';
import { parseTargets } from '../js/parse.js';

describe('parseTargets', () => {
  it('カンマと空白で区切った複数の目標を読む', () => {
    expect(parseTargets('10000, 15000')).toEqual([10000, 15000]);
  });

  it('桁区切りに見える入力はエラーにする', () => {
    expect(() => parseTargets('10,000')).toThrow('桁区切り');
  });
});