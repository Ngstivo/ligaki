export function quote(
  cost: number,
  shipping: number,
  other: number,
  vat: number,
  fee: number,
  target: number,
  discount = 0,
  fx = 1,
) {
  if (
    ![cost, shipping, other, vat, fee, target, discount, fx].every(
      (x) => Number.isFinite(x) && x >= 0,
    ) ||
    !cost ||
    !fx ||
    discount >= 1
  )
    throw Error("Invalid inputs");
  const fixed = (cost + shipping) * fx + other;
  const rate = (1 - target) / (1 + vat) - fee;
  if (rate <= 0) throw Error("Manual review required");
  const price = Math.ceil(fixed / rate / (1 - discount) - 0.9) + 0.9;
  const gross = price * (1 - discount),
    net = gross / (1 + vat),
    profit = net - fixed - gross * fee;
  return { price, net, profit, margin: profit / net };
}
