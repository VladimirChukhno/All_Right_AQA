export function parsePrice(text: string): number {
  const match = text.match(/-?\d+(\.\d+)?/);
  if (!match) {
    throw new Error(`Cannot parse price from "${text}"`);
  }
  return Number(match[0]);
}

export function toSlug(productName: string): string {
  return productName.toLowerCase().replace(/\s+/g, "-");
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
