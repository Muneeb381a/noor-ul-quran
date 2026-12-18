// Nisab is 87.48 g of gold or 612.36 g of silver; zakat is 2.5% of the net wealth held for a year
export const NISAB_GOLD_G = 87.48;
export const NISAB_SILVER_G = 612.36;
export const RATE = 0.025;

const num = (v) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function zakat(v) {
  const goldValue = num(v.goldGrams) * num(v.goldPrice);
  const silverValue = num(v.silverGrams) * num(v.silverPrice);
  const assets = num(v.cash) + goldValue + silverValue + num(v.business) + num(v.investments) + num(v.receivable);
  const net = Math.max(0, assets - num(v.debts));
  const price = v.basis === 'gold' ? num(v.goldPrice) : num(v.silverPrice);
  const nisab = (v.basis === 'gold' ? NISAB_GOLD_G : NISAB_SILVER_G) * price;
  const known = price > 0;
  const due = known && net >= nisab && net > 0;
  return { assets, net, nisab, known, due, amount: due ? net * RATE : 0 };
}
