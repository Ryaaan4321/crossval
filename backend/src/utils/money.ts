const DECIMALS = 2;
const FACTOR = 10 ** DECIMALS;
export const roundMoney = (value: number): number => {
  if (!Number.isFinite(value)) {
    throw new Error(`roundMoney received a non-finite value: ${value}`);
  }
  return Math.sign(value) * Math.round(Math.abs(value) * FACTOR) / FACTOR;
};
export const sumMoney = (values: number[]): number => {
  return roundMoney(values.reduce((acc, v) => acc + v, 0));
};
export const toMoney = (value: number): number => roundMoney(value);