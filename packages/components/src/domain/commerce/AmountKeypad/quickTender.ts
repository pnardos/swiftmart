/** Quick-tender keys: the next round notes above the balance, as cashiers count them.
 *  Balance KES 1,340 → 2,000 and 5,000 (as in Figma). Input and output in integer cents. */
export function quickTender(balanceCents: number): number[] {
  const sh = Math.ceil(balanceCents / 100);
  const above = (step: number) => (Math.floor(sh / step) + 1) * step * 100; // strictly above the balance
  const keys = [above(1000), above(5000)];
  if (keys[0] === keys[1]) keys[1] = above(10000);
  return keys;
}
