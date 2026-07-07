export function evaluateExpression(expr: string): number | null {
  try {
    const cleaned = expr
      .replace(/\s+/g, '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/\^/g, '**');
    if (!/^[\d+\-*/^().*]+$/.test(cleaned)) return null;
    const val = new Function(`return (${cleaned})`)();
    return typeof val === 'number' && Number.isFinite(val) ? val : null;
  } catch {
    return null;
  }
}
