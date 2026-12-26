// 最低月付与最低年付的计算。网站（src/lib/providers.ts）与 README（scripts/build-readme.mjs）共用，保证两处一致。
// 口径：未计优惠码；不含限时套餐；年付同时比较周期套餐的年付价与年付小包。

/** @typedef {{ price: string, plan: string, data: string }} Offer */
/** @typedef {{ name: string, data: string, monthly: string, yearly: string | null, limited: boolean }} PlanLike */

/**
 * @param {{ name: string, plans: PlanLike[], yearlySmall: string[] }} p
 * @returns {{ minMonthly: Offer, minYearly: Offer }}
 */
export function lowestOffers(p) {
  const regular = p.plans.filter((x) => !x.limited);
  /** @param {Offer[]} list */
  const cheapest = (list) => {
    const best = [...list].sort((a, b) => Number(a.price) - Number(b.price))[0];
    if (!best) throw new Error(`${p.name} 没有可用的价格`);
    return best;
  };
  const small = p.yearlySmall.map((line) => {
    const m = /^(.+?)：(\d[\d.]* ?(?:GB|TB))\/月，¥([\d.]+)\/年/.exec(line);
    if (!m) throw new Error(`${p.name}：无法识别年付小包「${line}」`);
    return { price: String(m[3]), plan: String(m[1]), data: String(m[2]) };
  });
  return {
    minMonthly: cheapest(regular.map((x) => ({ price: x.monthly, plan: x.name, data: x.data }))),
    minYearly: cheapest([...regular.flatMap((x) => (x.yearly ? [{ price: x.yearly, plan: x.name, data: x.data }] : [])), ...small]),
  };
}
