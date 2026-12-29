export function parseTargets(text) {
  const targets = text.split(/[,、，\s]+/).filter(Boolean).map(Number);
  if (targets.length === 0 || !targets.every(Number.isFinite)) {
  throw new Error('利益目標は、数値をカンマ区切りで入力してください。(例:10000, 20000)');
}
  if(/\d[,，]\d{3}(?!\d)/.test(text)) {
    throw new Error('桁区切りのカンマは使えません。複数の目標は「100, 500」のように空白を入れてください。');
  }
  if (targets.some((t) => t <= 0)) {
    throw new Error('利益目標は、1円以上にしてください。');
  }
  return targets;
}